import { useState } from 'react';

export interface ShareState {
  isPublic: boolean;
  showName: boolean;
  name: string;
}

export const useShareChoice = (isPublic = false) =>
  useState<ShareState>({ isPublic, showName: false, name: '' });

/** Public / Private choice, plus an optional name for public things. */
export function ShareChoice({
  id,
  value,
  onChange,
  withName = true,
}: {
  id: string;
  value: ShareState;
  onChange: (v: ShareState) => void;
  withName?: boolean;
}) {
  const opt = (pub: boolean, label: string, hint: string) => (
    <label
      className={`flex-1 min-w-0 cursor-pointer rounded-2xl border-2 px-3 py-2 transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-terra-500 has-[:focus-visible]:outline-offset-2 ${
        value.isPublic === pub ? 'border-ink-800 bg-cream-50' : 'border-ink-800/10 hover:bg-cream-200'
      }`}
    >
      <input
        type="radio"
        name={`${id}-vis`}
        className="sr-only"
        checked={value.isPublic === pub}
        onChange={() => onChange({ ...value, isPublic: pub })}
      />
      <span className="block font-bold text-sm text-ink-900">{label}</span>
      <span className="block text-xs text-ink-500 leading-snug">{hint}</span>
    </label>
  );
  return (
    <fieldset className="mt-3">
      <legend className="font-doodle text-lg text-ink-600">who can see it?</legend>
      <div className="mt-1 flex gap-2">
        {opt(true, 'Public', 'Anyone can discover it in Wonderloop.')}
        {opt(false, 'Private', 'Only you can see it, in this browser.')}
      </div>
      {withName && value.isPublic && (
        <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-ink-700">
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={value.showName}
              onChange={(e) => onChange({ ...value, showName: e.target.checked })}
              className="accent-terra-500 w-4 h-4"
            />
            show my name
          </label>
          {value.showName && (
            <input
              value={value.name}
              maxLength={40}
              onChange={(e) => onChange({ ...value, name: e.target.value })}
              placeholder="your name"
              aria-label={`Name to show (${id})`}
              className="min-w-0 flex-1 rounded-full border-2 border-ink-800/15 bg-cream-50 px-3 py-1.5 outline-hidden focus:border-terra-400"
            />
          )}
          {!value.showName && <span className="text-ink-500">— you'll appear as Anonymous</span>}
        </div>
      )}
    </fieldset>
  );
}
