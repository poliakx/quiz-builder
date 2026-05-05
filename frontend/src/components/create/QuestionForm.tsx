'use client';

import type { QuestionType } from '@/types/quiz';
import type { QuestionDraft, OptionDraft } from './types';
import CheckboxOptionsEditor from './CheckboxOptionsEditor';

const TYPE_LABELS: Record<QuestionType, string> = {
  BOOLEAN: 'True / False',
  INPUT: 'Short Answer',
  CHECKBOX: 'Multiple Choice',
};

const inputClass =
  'w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow';

interface Props {
  index: number;
  question: QuestionDraft;
  isOnly: boolean;
  onChange: (patch: Partial<QuestionDraft>) => void;
  onRemove: () => void;
  onAddOption: () => void;
  onRemoveOption: (oIndex: number) => void;
  onUpdateOption: (oIndex: number, patch: Partial<OptionDraft>) => void;
}

export default function QuestionForm({
  index,
  question: q,
  isOnly,
  onChange,
  onRemove,
  onAddOption,
  onRemoveOption,
  onUpdateOption,
}: Props) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
          Question {index + 1}
        </span>
        <button
          type="button"
          onClick={onRemove}
          disabled={isOnly}
          className="text-gray-300 hover:text-red-500 transition-colors disabled:opacity-30 disabled:cursor-not-allowed leading-none"
          title="Remove question"
        >
          ✕
        </button>
      </div>

      {/* Question text */}
      <div className="mb-4">
        <label
          htmlFor={`q-text-${q._id}`}
          className="block text-xs font-medium text-gray-500 mb-1"
        >
          Question Text
        </label>
        <input
          id={`q-text-${q._id}`}
          type="text"
          value={q.text}
          onChange={(e) => onChange({ text: e.target.value })}
          placeholder="Enter question text..."
          className={inputClass}
          required
        />
      </div>

      {/* Type selector */}
      <div className="mb-4">
        <label
          htmlFor={`q-type-${q._id}`}
          className="block text-xs font-medium text-gray-500 mb-1"
        >
          Question Type
        </label>
        <select
          id={`q-type-${q._id}`}
          value={q.type}
          onChange={(e) => onChange({ type: e.target.value as QuestionType })}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          {(Object.keys(TYPE_LABELS) as QuestionType[]).map((t) => (
            <option key={t} value={t}>
              {TYPE_LABELS[t]}
            </option>
          ))}
        </select>
      </div>

      {/* BOOLEAN */}
      {q.type === 'BOOLEAN' && (
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-2">
            Correct Answer
          </label>
          <div className="flex gap-2">
            {([true, false] as const).map((val) => (
              <button
                key={String(val)}
                type="button"
                onClick={() => onChange({ correctBoolean: val })}
                className={`px-5 py-2 rounded-lg text-sm font-medium transition-colors ${
                  q.correctBoolean === val
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {val ? 'True' : 'False'}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* INPUT */}
      {q.type === 'INPUT' && (
        <div>
          <label
            htmlFor={`q-answer-${q._id}`}
            className="block text-xs font-medium text-gray-500 mb-1"
          >
            Expected Answer
          </label>
          <input
            id={`q-answer-${q._id}`}
            type="text"
            value={q.answerText}
            onChange={(e) => onChange({ answerText: e.target.value })}
            placeholder="Enter the expected answer..."
            className={inputClass}
            required
          />
        </div>
      )}

      {/* CHECKBOX */}
      {q.type === 'CHECKBOX' && (
        <CheckboxOptionsEditor
          questionId={q._id}
          options={q.options}
          onUpdateOption={onUpdateOption}
          onAddOption={onAddOption}
          onRemoveOption={onRemoveOption}
        />
      )}
    </div>
  );
}
