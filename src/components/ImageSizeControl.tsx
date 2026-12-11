import { RotateCcw } from 'lucide-react';

export interface SizePresetOption {
  label: string;
  value: number;
}

interface ImageSizeControlProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: 'px' | '%';
  presets?: ReadonlyArray<SizePresetOption>;
  defaultValue?: number;
  resetLabel?: string;
  onChange: (value: number) => void;
  compact?: boolean;
  testId?: string;
}

export function ImageSizeControl({
  id,
  label,
  value,
  min,
  max,
  step = 1,
  unit = 'px',
  presets,
  defaultValue,
  resetLabel,
  onChange,
  compact = false,
  testId,
}: ImageSizeControlProps) {
  const isModified = defaultValue !== undefined && value !== defaultValue;

  return (
    <div className={compact ? 'space-y-1.5' : 'space-y-2'} data-testid={testId}>
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="text-[11.5px] font-medium text-slate-600 truncate"
        >
          {label}
        </label>
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[11.5px] font-mono-tabular font-semibold text-slate-800">
            {value}
            {unit}
          </span>
          {isModified && resetLabel && (
            <button
              type="button"
              onClick={() => onChange(defaultValue)}
              aria-label={`${resetLabel} ${label}`}
              title={resetLabel}
              className="p-0.5 text-slate-400 hover:text-slate-900 rounded transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label={label}
          className="flex-1 min-w-0 h-5 accent-slate-900 cursor-pointer"
        />

        {presets && presets.length > 0 && (
          <div
            role="group"
            aria-label={`${label} presets`}
            className="inline-flex items-center p-0.5 bg-slate-200/75 rounded-md shrink-0"
          >
            {presets.map((preset) => {
              const active = Math.abs(value - preset.value) <= (step > 1 ? step / 2 : 1);
              return (
                <button
                  key={`${preset.label}-${preset.value}`}
                  type="button"
                  onClick={() => onChange(preset.value)}
                  aria-pressed={active}
                  aria-label={`${label}: ${preset.label} (${preset.value}${unit})`}
                  className={`px-2 py-0.5 text-[11px] font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
