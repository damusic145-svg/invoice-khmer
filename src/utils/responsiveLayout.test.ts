import test from 'node:test';
import assert from 'node:assert/strict';
import {
  A4_WIDTH_PX,
  calculatePreviewScale,
  classifyDisplayProfile,
  getDefaultWorkspaceLayout,
  resolveActiveDisplayProfile,
  resolveEffectiveWorkspaceLayout,
  resolveSimulatedViewport,
  supportsSplitLayout,
} from './responsiveLayout';

test('classifies mobile, iPad portrait, iPad landscape, and Windows desktop viewports accurately', () => {
  // Mobile phones (iPhone SE, iPhone 14, Pixel)
  assert.equal(classifyDisplayProfile(360, 800), 'mobile');
  assert.equal(classifyDisplayProfile(390, 844), 'mobile');
  assert.equal(classifyDisplayProfile(430, 932), 'mobile');
  assert.equal(classifyDisplayProfile(767, 1024), 'mobile');

  // iPad Portrait (iPad Mini, iPad 10th gen, iPad Air, iPad Pro 11")
  assert.equal(classifyDisplayProfile(768, 1024), 'ipad-portrait');
  assert.equal(classifyDisplayProfile(820, 1180), 'ipad-portrait');
  assert.equal(classifyDisplayProfile(834, 1194), 'ipad-portrait');
  assert.equal(classifyDisplayProfile(1024, 1366), 'ipad-portrait');

  // iPad Landscape (iPad 1024x768, iPad Air 1180x820)
  assert.equal(classifyDisplayProfile(1024, 768), 'ipad-landscape');
  assert.equal(classifyDisplayProfile(1180, 820), 'ipad-landscape');

  // Windows laptops & desktop monitors (1280x720, 1366x768, 1440x900, 1920x1080)
  assert.equal(classifyDisplayProfile(1280, 720), 'windows');
  assert.equal(classifyDisplayProfile(1366, 768), 'windows');
  assert.equal(classifyDisplayProfile(1440, 900), 'windows');
  assert.equal(classifyDisplayProfile(1920, 1080), 'windows');
});

test('resolves interactive Mobile, iPad, and Windows preview display modes cleanly', () => {
  assert.equal(resolveActiveDisplayProfile('auto', 1440, 900), 'windows');
  assert.equal(resolveActiveDisplayProfile('mobile', 1440, 900), 'mobile');
  assert.equal(resolveActiveDisplayProfile('ipad', 1440, 900), 'ipad-portrait');
  assert.equal(resolveActiveDisplayProfile('windows', 1440, 900), 'windows');

  const mobileSim = resolveSimulatedViewport('mobile', 1440, 900);
  assert.equal(mobileSim.width, 390);
  assert.equal(mobileSim.isFramed, true);

  const ipadSim = resolveSimulatedViewport('ipad', 1440, 900);
  assert.equal(ipadSim.width, 820);
  assert.equal(ipadSim.isFramed, true);

  const winSim = resolveSimulatedViewport('windows', 1440, 900);
  assert.equal(winSim.width, 1440);
  assert.equal(winSim.isFramed, false);

  // On an actual phone, mobile mode uses full screen without outer frame
  const realPhone = resolveSimulatedViewport('mobile', 390, 844);
  assert.equal(realPhone.isFramed, false);
});

test('resolves default and explicit workspace layout modes per display profile', () => {
  assert.equal(getDefaultWorkspaceLayout('mobile'), 'edit');
  assert.equal(getDefaultWorkspaceLayout('ipad-portrait'), 'edit');
  assert.equal(getDefaultWorkspaceLayout('ipad-landscape'), 'split');
  assert.equal(getDefaultWorkspaceLayout('windows'), 'split');

  // Mobile cannot enter split mode and falls back safely to edit
  assert.equal(supportsSplitLayout(390), false);
  assert.equal(resolveEffectiveWorkspaceLayout('split', 'mobile', 390), 'edit');
  assert.equal(resolveEffectiveWorkspaceLayout('split', 'mobile', 1440), 'edit');
  assert.equal(resolveEffectiveWorkspaceLayout('preview', 'mobile', 390), 'preview');

  // iPad portrait defaults to edit in auto mode, but allows explicit split view
  assert.equal(supportsSplitLayout(820), true);
  assert.equal(resolveEffectiveWorkspaceLayout('auto', 'ipad-portrait', 820), 'edit');
  assert.equal(resolveEffectiveWorkspaceLayout('split', 'ipad-portrait', 820), 'split');

  // Windows defaults to split, and allows focused edit or full-page preview
  assert.equal(resolveEffectiveWorkspaceLayout('auto', 'windows', 1440), 'split');
  assert.equal(resolveEffectiveWorkspaceLayout('preview', 'windows', 1440), 'preview');
  assert.equal(resolveEffectiveWorkspaceLayout('edit', 'windows', 1366), 'edit');
});

test('calculates crisp readable A4 preview scales for mobile, iPad, and Windows displays', () => {
  // Mobile 390px wide uses tighter padding (24px -> 366px usable -> ~0.461 scale)
  const mobileScale = calculatePreviewScale({
    containerWidth: 390,
    viewportWidth: 390,
    viewportHeight: 844,
    fitMode: 'fit-page',
    isSplitView: false,
  });
  assert.ok(mobileScale > 0.45 && mobileScale < 0.48, `Expected ~0.461, got ${mobileScale}`);
  assert.ok(mobileScale * A4_WIDTH_PX <= 390);

  // iPad Portrait (820x1180) full-width preview fits cleanly near 0.89–0.99
  const ipadPortraitScale = calculatePreviewScale({
    containerWidth: 820,
    viewportWidth: 820,
    viewportHeight: 1180,
    fitMode: 'fit-page',
    isSplitView: false,
  });
  assert.ok(
    ipadPortraitScale >= 0.85 && ipadPortraitScale <= 1,
    `Expected 0.85..1.0 on iPad portrait, got ${ipadPortraitScale}`
  );

  // iPad Landscape (1024x768) split view fits cleanly inside ~597px right pane
  const ipadLandscapeSplit = calculatePreviewScale({
    containerWidth: 597,
    viewportWidth: 1024,
    viewportHeight: 768,
    fitMode: 'fit-page',
    isSplitView: true,
  });
  assert.ok(
    ipadLandscapeSplit >= 0.5 && ipadLandscapeSplit <= 0.72,
    `Expected 0.5..0.72 on iPad landscape split, got ${ipadLandscapeSplit}`
  );

  // Windows 1440x900 split view (right pane ~840px)
  const windowsFitPage = calculatePreviewScale({
    containerWidth: 840,
    viewportWidth: 1440,
    viewportHeight: 900,
    fitMode: 'fit-page',
    isSplitView: true,
  });
  const windowsFitWidth = calculatePreviewScale({
    containerWidth: 840,
    viewportWidth: 1440,
    viewportHeight: 900,
    fitMode: 'fit-width',
    isSplitView: true,
  });
  assert.ok(windowsFitPage >= 0.65 && windowsFitPage <= 0.75);
  assert.ok(windowsFitWidth > windowsFitPage && windowsFitWidth <= 1.0);
});
