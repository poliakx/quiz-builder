'use client';

import type { OptionDraft } from './types';

interface Props {
  questionId: string;
  options: OptionDraft[];
  onUpdateOption: (index: number, patch: Partial<OptionDraft>) => void;
  onAddOption: () => void;
  onRemoveOption: (index: number) => void;
}

const optionInputClass =
  'flex-1 px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent';

export default function CheckboxOptionsEditor({
  questionId,
  options,
  onUpdateOption,
  onAddOption,
  onRemoveOption,
}: Props) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-500 mb-2">
        Options{' '}
        <span className="text-gray-400 font-normal">(check the correct ones)</span>
      </label>

      <div className="flex flex-col gap-2">
        {options.map((o, oi) => (
          <div key={oi} className="flex items-center gap-2">
            <input
              id={`q-opt-check-${questionId}-${oi}`}
              type="checkbox"
              checked={o.isCorrect}
              onChange={(e) => onUpdateOption(oi, { isCorrect: e.target.checked })}
              aria-label={`Mark option ${oi + 1} as correct`}
              className="w-4 h-4 rounded text-blue-600 cursor-pointer"
            />
            <input
              id={`q-opt-text-${questionId}-${oi}`}
              type="text"
              value={o.text}
              onChange={(e) => onUpdateOption(oi, { text: e.target.value })}
              placeholder={`Option ${oi + 1}`}
              aria-label={`Option ${oi + 1} text`}
              className={optionInputClass}
              required
            />
            <button
              type="button"
              onClick={() => onRemoveOption(oi)}
              disabled={options.length <= 2}
              className="text-gray-300 hover:text-red-500 transition-colors disabled:opacity-30 disabled:cursor-not-allowed text-sm leading-none"
              title="Remove option"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={onAddOption}
        className="mt-2.5 text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors"
      >
        + Add Option
      </button>
    </div>
  );
}
