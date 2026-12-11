export type DisplayProfile = 'mobile' | 'ipad-portrait' | 'ipad-landscape' | 'windows';

export type DeviceDisplayMode = 'auto' | 'mobile' | 'ipad' | 'windows';

export type WorkspaceLayoutMode = 'split' | 'edit' | 'preview';

export type PreviewFitMode = 'fit-page' | 'fit-width';

export const A4_WIDTH_PX = 794;
export const A4_HEIGHT_PX = 1123;

export const BREAKPOINTS = {
  mobileMax: 767,
  ipadPortraitMax: 1023,
  ipadLandscapeMax: 1199,
} as const;

export const DEVICE_FRAME_WIDTHS = {
  mobile: 390,
  ipad: 820,
} as const;

export function classifyDisplayProfile(
  viewportWidth: number,
  viewportHeight: number
): DisplayProfile {
  const safeW = Number.isFinite(viewportWidth) ? Math.max(0, viewportWidth) : 1440;
  const safeH = Number.isFinite(viewportHeight) ? Math.max(0, viewportHeight) : 900;

  if (safeW <= BREAKPOINTS.mobileMax) {
    return 'mobile';
  }
  if (safeW <= BREAKPOINTS.ipadPortraitMax) {
    return 'ipad-portrait';
  }
  if (safeW <= BREAKPOINTS.ipadLandscapeMax) {
    return safeW >= safeH ? 'ipad-landscape' : 'ipad-portrait';
  }
  return 'windows';
}

export function resolveActiveDisplayProfile(
  mode: DeviceDisplayMode,
  viewportWidth: number,
  viewportHeight: number
): DisplayProfile {
  if (mode === 'mobile') return 'mobile';
  if (mode === 'ipad') return 'ipad-portrait';
  if (mode === 'windows') {
    return viewportWidth <= BREAKPOINTS.mobileMax ? 'mobile' : 'windows';
  }
  return classifyDisplayProfile(viewportWidth, viewportHeight);
}

export interface SimulatedViewportResult {
  width: number;
  height: number;
  isFramed: boolean;
}

export function resolveSimulatedViewport(
  mode: DeviceDisplayMode,
  actualWidth: number,
  actualHeight: number
): SimulatedViewportResult {
  if (mode === 'mobile' && actualWidth > 460) {
    return {
      width: DEVICE_FRAME_WIDTHS.mobile,
      height: Math.min(844, Math.max(580, actualHeight - 88)),
      isFramed: true,
    };
  }
  if (mode === 'ipad' && actualWidth > 880) {
    return {
      width: DEVICE_FRAME_WIDTHS.ipad,
      height: Math.min(1100, Math.max(640, actualHeight - 88)),
      isFramed: true,
    };
  }
  return {
    width: actualWidth,
    height: actualHeight,
    isFramed: false,
  };
}

export function getDefaultWorkspaceLayout(profile: DisplayProfile): WorkspaceLayoutMode {
  if (profile === 'mobile' || profile === 'ipad-portrait') {
    return 'edit';
  }
  return 'split';
}

export function supportsSplitLayout(viewportWidth: number): boolean {
  return viewportWidth >= 768;
}

export function resolveEffectiveWorkspaceLayout(
  requested: WorkspaceLayoutMode | 'auto',
  profile: DisplayProfile,
  viewportWidth: number
): WorkspaceLayoutMode {
  if (requested === 'auto') {
    return getDefaultWorkspaceLayout(profile);
  }
  if (requested === 'split' && (!supportsSplitLayout(viewportWidth) || profile === 'mobile')) {
    return 'edit';
  }
  return requested;
}

export interface PreviewScaleInput {
  containerWidth: number;
  viewportWidth: number;
  viewportHeight: number;
  fitMode: PreviewFitMode;
  isSplitView: boolean;
  profileOverride?: DisplayProfile;
}

export function calculatePreviewScale({
  containerWidth,
  viewportWidth,
  viewportHeight,
  fitMode,
  isSplitView,
  profileOverride,
}: PreviewScaleInput): number {
  const profile = profileOverride ?? classifyDisplayProfile(viewportWidth, viewportHeight);

  // Tighter horizontal padding on mobile maximizes readable A4 paper size
  const horizontalPadding = profile === 'mobile' ? 24 : profile === 'ipad-portrait' ? 36 : 48;
  const minUsableWidth = profile === 'mobile' ? 240 : 280;
  const availableWidth = Math.max(minUsableWidth, containerWidth - horizontalPadding);
  const widthFit = availableWidth / A4_WIDTH_PX;

  if (fitMode === 'fit-width' || profile === 'mobile') {
    const clamped = Math.min(1.1, Math.max(0.32, widthFit));
    return Number(clamped.toFixed(3));
  }

  // Fit-page mode keeps the full A4 sheet comfortably framed on iPad & Windows screens
  const chromeHeight = isSplitView ? 154 : 184;
  const availableHeight = Math.max(420, viewportHeight - chromeHeight);
  const heightFit = availableHeight / A4_HEIGHT_PX;
  const minReadableFloor = profile === 'windows' ? 0.56 : 0.48;
  const boundedHeightFit = Math.max(minReadableFloor, heightFit);

  const nextFit = Math.min(1, widthFit, boundedHeightFit);
  return Number(Math.max(0.32, nextFit).toFixed(3));
}
