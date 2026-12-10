import { useEffect, useState } from 'react';
import { Shuffle, Save } from 'lucide-react';
import { readLocal, writeLocal } from '@/lib/local-store';
import { StudioButton, SavedNote } from './StudioButton';

export const WRITING_PROMPTS = [
  'What would your bedroom look like on the moon?',
  'Write a letter to yourself five years from now.',
  'What would you tell a cloud if it could answer?',
  'Describe a place that only exists in your dreams.',
  'If your favorite object could talk, what would it say?',
  'What does the smell of rain remind you of?',
  'Invent a tiny holiday. How do people celebrate it?',
];

const KEY = 'wonderloop:studio-writing';
const MAX = 600;

interface SavedWriting { prompt: string; text: string }

const randomOther = (current: string) => {
  const pool = WRITING_PROMPTS.filter((p) => p !== current);
  return pool[Math.floor(Math.random() * pool.length)] ?? WRITING_PROMPTS[0] ?? '';
};

export function TinyWriting({ reduced, onSuccess }: { reduced: boolean; onSuccess: () => void }) {
  const [prompt, setPrompt] = useState(WRITING_PROMPTS[0] ?? '');
  const [text, setText] = useState('');
  const [saved, setSaved] = useState(false);
  const [turn, setTurn] = useState(0);

  useEffect(() => {
    const prev = readLocal<SavedWriting>(KEY);
    if (prev?.prompt) {
      setPrompt(prev.prompt);
      setText(prev.text ?? '');
    } else {
      setPrompt(randomOther(''));
    }
  }, []);

  const newPrompt = () => {
    setPrompt((p) => randomOther(p));
    setTurn((n) => n + 1);
    setSaved(false);
  };

  const save = () => {
    if (writeLocal(KEY, { prompt, text })) {
      setSaved(true);
      onSuccess();
    }
  };

  return (
    <div className="relative bg-cream-50 border-2 border-ink-800/15 rounded-[2rem] p-5 sm:p-6 shadow-chunk h-full flex flex-col">
      <h3 className="font-doodle font-bold text-3xl text-ink-900">Write Something Tiny</h3>
      <p
        key={turn}
        data-testid="writing-prompt"
        className={`mt-2 font-display italic text-xl text-ink-800 leading-snug ${reduced || turn === 0 ? '' : 'anim-pop-in'}`}
      >
        {prompt}
      </p>
      <label htmlFor="tiny-writing" className="sr-only">Your answer</label>
      <textarea
        id="tiny-writing"
        value={text}
        maxLength={MAX}
        onChange={(e) => { setText(e.target.value); setSaved(false); }}
        placeholder="start anywhere. a sentence counts."
        rows={6}
        className="mt-4 w-full flex-1 resize-none rounded-2xl border-2 border-ink-800/15 bg-[repeating-linear-gradient(transparent,transparent_31px,var(--color-sky-200)_32px)] px-4 py-1 font-doodle text-2xl leading-8 text-ink-800 placeholder:text-ink-400 focus:border-terra-400 outline-hidden"
      />
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <StudioButton onClick={newPrompt}>
          <Shuffle className="w-4 h-4" /> New Prompt
        </StudioButton>
        <StudioButton tone="soft" onClick={save} disabled={!text.trim()}>
          <Save className="w-4 h-4" /> Save
        </StudioButton>
        <span className="ml-auto text-xs text-ink-500">{text.length}/{MAX}</span>
      </div>
      <div className="mt-2 min-h-7">
        <SavedNote show={saved} reduced={reduced}>tucked into the notebook ✓</SavedNote>
      </div>
    </div>
  );
}
