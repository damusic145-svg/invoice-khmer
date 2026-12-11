import { useEffect, useState } from 'react';
import { BookmarkCheck, BookmarkPlus, RotateCcw } from 'lucide-react';
import type { CurrencyCode, InvoiceData } from '../types/invoice';
import {
  ALL_CURRENCIES,
  CURRENCY_SYMBOLS,
  formatExchangeRateFormula,
  formatExchangeRateNumber,
  getDefaultRateForPair,
  getPresetsForPair,
  getRatePairKey,
  getRateUnitLabels,
  getStandardRateForPair,
  isValidExchangeRate,
  parseExchangeRateInput,
  resolveSecondaryCurrency,
  type CustomExchangeRatesMap,
} from '../utils/exchangeRate';
import type { UiCopy } from '../utils/i18n';

interface ExchangeRateControlProps {
  invoice: InvoiceData;
  customRates: CustomExchangeRatesMap;
  onChange: (updater: (prev: InvoiceData) => InvoiceData) => void;
  onSaveDefaultRate: (primary: CurrencyCode, secondary: CurrencyCode, rate: number) => void;
  error?: string;
  copy: UiCopy;
}

export function ExchangeRateControl({
  invoice,
  customRates,
  onChange,
  onSaveDefaultRate,
  error,
  copy,
}: ExchangeRateControlProps) {
  const secondaryCurrency = resolveSecondaryCurrency(invoice.currency, invoice.secondaryCurrency);
  const { baseCode, quoteSymbol } = getRateUnitLabels(invoice.currency, secondaryCurrency);
  const presets = getPresetsForPair(invoice.currency, secondaryCurrency);
  const standardRate = getStandardRateForPair(invoice.currency, secondaryCurrency);
  const pairKey = getRatePairKey(invoice.currency, secondaryCurrency);
  const savedDefaultForPair = customRates[pairKey];

  const [draftRate, setDraftRate] = useState<string>(() =>
    isValidExchangeRate(invoice.exchangeRateKhr) ? String(invoice.exchangeRateKhr) : ''
  );
  const [justSavedDefault, setJustSavedDefault] = useState(false);

  // Sync draft string when invoice changes externally (e.g. switching currency, opening saved invoice, or clicking preset)
  useEffect(() => {
    const parsedDraft = parseExchangeRateInput(draftRate);
    if (isValidExchangeRate(invoice.exchangeRateKhr)) {
      if (parsedDraft !== invoice.exchangeRateKhr) {
        setDraftRate(String(invoice.exchangeRateKhr));
      }
    } else if (draftRate !== '' && parsedDraft !== null) {
      setDraftRate('');
    }
  }, [invoice.id, invoice.currency, secondaryCurrency, invoice.exchangeRateKhr]);

  const handleRateInputChange = (raw: string) => {
    // Allow digits, optional single decimal point, and commas while typing
    if (!/^[\d,]*\.?\d*$/.test(raw)) {
      return;
    }
    setDraftRate(raw);
    setJustSavedDefault(false);
    const parsed = parseExchangeRateInput(raw);
    onChange((prev) => ({
      ...prev,
      exchangeRateKhr: parsed ?? 0,
    }));
  };

  const handleSelectPreset = (rate: number) => {
    setDraftRate(String(rate));
    setJustSavedDefault(false);
    onChange((prev) => ({
      ...prev,
      exchangeRateKhr: rate,
    }));
  };

  const handleSecondaryCurrencyChange = (nextSecondary: CurrencyCode) => {
    const nextRate = getDefaultRateForPair(invoice.currency, nextSecondary, customRates);
    setDraftRate(String(nextRate));
    setJustSavedDefault(false);
    onChange((prev) => ({
      ...prev,
      secondaryCurrency: nextSecondary,
      exchangeRateKhr: nextRate,
    }));
  };

  const handleSaveDefaultClick = () => {
    if (!isValidExchangeRate(invoice.exchangeRateKhr)) return;
    onSaveDefaultRate(invoice.currency, secondaryCurrency, invoice.exchangeRateKhr);
    setJustSavedDefault(true);
    window.setTimeout(() => setJustSavedDefault(false), 2200);
  };

  const handleResetToStandard = () => {
    setDraftRate(String(standardRate));
    setJustSavedDefault(false);
    onChange((prev) => ({
      ...prev,
      exchangeRateKhr: standardRate,
    }));
  };

  const isRateValid = isValidExchangeRate(invoice.exchangeRateKhr);
  const isAlreadySavedDefault =
    isRateValid && savedDefaultForPair === invoice.exchangeRateKhr;
  const differsFromStandard = isRateValid && invoice.exchangeRateKhr !== standardRate;
  const secondaryOptions = ALL_CURRENCIES.filter((c) => c !== invoice.currency);

  return (
    <div
      data-testid="custom-exchange-rate-panel"
      className="pt-2 space-y-3 rounded-lg border border-slate-200 bg-slate-50/70 p-3.5"
    >
      {/* Toggle & Target Currency Row */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <label className="inline-flex items-center gap-2 text-[12.5px] font-medium text-slate-800 cursor-pointer">
          <input
            type="checkbox"
            checked={invoice.showDualKhr}
            onChange={(e) =>
              onChange((prev) => ({
                ...prev,
                showDualKhr: e.target.checked,
                secondaryCurrency: resolveSecondaryCurrency(prev.currency, prev.secondaryCurrency),
              }))
            }
            className="w-4 h-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900 cursor-pointer"
          />
          <span>{copy.dualKhrToggle}</span>
        </label>

        {invoice.showDualKhr && (
          <div className="flex items-center gap-1.5">
            <label
              htmlFor="secondary-currency-select"
              className="text-[11.5px] text-slate-500 whitespace-nowrap"
            >
              {copy.secondaryCurrencyLabel}:
            </label>
            <select
              id="secondary-currency-select"
              aria-label={copy.secondaryCurrencyLabel}
              value={secondaryCurrency}
              onChange={(e) => handleSecondaryCurrencyChange(e.target.value as CurrencyCode)}
              className="px-2 py-1 text-[12px] font-semibold text-slate-800 bg-white border border-slate-300 rounded-md focus:outline-none focus:border-slate-900 cursor-pointer"
            >
              {secondaryOptions.map((code) => (
                <option key={code} value={code}>
                  {code} ({CURRENCY_SYMBOLS[code]})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Custom Exchange Rate Editor */}
      {invoice.showDualKhr && (
        <div className="space-y-2.5 pt-2.5 border-t border-slate-200/80">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="custom-exchange-rate"
              className="text-[12px] font-semibold text-slate-800"
            >
              {copy.customExchangeRateTitle}
            </label>
            {isRateValid && (
              <span
                data-testid="exchange-rate-formula-preview"
                className="text-[11.5px] font-mono-tabular text-slate-500"
              >
                {formatExchangeRateFormula(
                  invoice.currency,
                  secondaryCurrency,
                  invoice.exchangeRateKhr
                )}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              className={`flex items-center flex-1 min-w-[180px] bg-white border rounded-md overflow-hidden transition-colors ${
                error
                  ? 'border-red-500 focus-within:border-red-600 focus-within:ring-1 focus-within:ring-red-500'
                  : 'border-slate-300 focus-within:border-slate-900 focus-within:ring-1 focus-within:ring-slate-900'
              }`}
            >
              <span className="px-2.5 py-1.5 text-[12px] font-mono-tabular font-medium text-slate-500 bg-slate-50 border-r border-slate-200 whitespace-nowrap select-none">
                1 {baseCode} =
              </span>
              <input
                id="custom-exchange-rate"
                data-testid="custom-exchange-rate-input"
                type="text"
                inputMode="decimal"
                value={draftRate}
                placeholder={copy.customRatePlaceholder}
                onChange={(e) => handleRateInputChange(e.target.value)}
                className="w-full min-w-0 px-2.5 py-1.5 text-[13px] font-mono-tabular font-semibold text-slate-900 text-right focus:outline-none placeholder:text-slate-400 placeholder:font-normal"
              />
              <span className="px-2.5 py-1.5 text-[12.5px] font-semibold text-slate-600 bg-slate-50 border-l border-slate-200 whitespace-nowrap select-none">
                {quoteSymbol}
              </span>
            </div>

            <button
              type="button"
              onClick={handleSaveDefaultClick}
              disabled={!isRateValid}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[12px] font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                justSavedDefault || isAlreadySavedDefault
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100 hover:text-slate-950'
              }`}
            >
              {justSavedDefault || isAlreadySavedDefault ? (
                <BookmarkCheck className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
              ) : (
                <BookmarkPlus className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>
                {justSavedDefault ? copy.savedDefaultRate : copy.saveDefaultRate}
              </span>
            </button>

            {differsFromStandard && (
              <button
                type="button"
                onClick={handleResetToStandard}
                title={`${copy.resetDefaultRate} (${formatExchangeRateNumber(standardRate)} ${quoteSymbol})`}
                aria-label={`${copy.resetDefaultRate} ${formatExchangeRateNumber(standardRate)}`}
                className="inline-flex items-center gap-1 px-2 py-1.5 text-[12px] font-medium text-slate-600 hover:text-slate-950 bg-white border border-slate-200 hover:border-slate-300 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copy.resetDefaultRate}</span>
              </button>
            )}
          </div>

          {error && (
            <p role="alert" className="text-[11.5px] text-red-600">
              {error}
            </p>
          )}

          {/* Quick Rate Presets */}
          {presets.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <span className="text-[11px] text-slate-500 mr-1 whitespace-nowrap">
                {copy.quickRatesLabel}:
              </span>
              {presets.map((preset) => {
                const active = invoice.exchangeRateKhr === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSelectPreset(preset)}
                    className={`px-2 py-1 text-[11.5px] font-mono-tabular font-medium rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400 hover:text-slate-950'
                    }`}
                  >
                    {formatExchangeRateNumber(preset)} {quoteSymbol}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
