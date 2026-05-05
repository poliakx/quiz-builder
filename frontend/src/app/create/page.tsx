'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createQuiz } from '@/services/api';
import type { QuestionPayload } from '@/types/quiz';
import { newQuestion, type QuestionDraft, type OptionDraft } from '@/components/create/types';
import QuestionForm from '@/components/create/QuestionForm';

const inputClass =
  'w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow';

function validate(title: string, questions: QuestionDraft[]): string | null {
  if (!title.trim()) return 'Quiz title is required.';
  if (questions.length === 0) return 'Add at least one question.';
  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    if (!q.text.trim()) return `Question ${i + 1}: question text is required.`;
    if (q.type === 'INPUT' && !q.answerText.trim())
      return `Question ${i + 1}: expected answer is required.`;
    if (q.type === 'CHECKBOX') {
      if (q.options.length < 2) return `Question ${i + 1}: add at least 2 options.`;
      if (!q.options.some((o) => o.isCorrect))
        return `Question ${i + 1}: mark at least 1 correct option.`;
    }
  }
  return null;
}

export default function CreatePage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [questions, setQuestions] = useState<QuestionDraft[]>([newQuestion()]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function updateQuestion(index: number, patch: Partial<QuestionDraft>) {
    setQuestions((prev) => prev.map((q, i) => (i === index ? { ...q, ...patch } : q)));
  }

  function removeQuestion(index: number) {
    setQuestions((prev) => prev.filter((_, i) => i !== index));
  }

  function addOption(qIndex: number) {
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === qIndex ? { ...q, options: [...q.options, { text: '', isCorrect: false }] } : q,
      ),
    );
  }

  function removeOption(qIndex: number, oIndex: number) {
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === qIndex ? { ...q, options: q.options.filter((_, oi) => oi !== oIndex) } : q,
      ),
    );
  }

  function updateOption(qIndex: number, oIndex: number, patch: Partial<OptionDraft>) {
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === qIndex
          ? { ...q, options: q.options.map((o, oi) => (oi === oIndex ? { ...o, ...patch } : o)) }
          : q,
      ),
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const validationError = validate(title, questions);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    setLoading(true);
    try {
      const payload = {
        title: title.trim(),
        questions: questions.map((q): QuestionPayload => {
          if (q.type === 'BOOLEAN') return { text: q.text, type: q.type, correctBoolean: q.correctBoolean };
          if (q.type === 'INPUT') return { text: q.text, type: q.type, answerText: q.answerText };
          return { text: q.text, type: q.type, options: q.options };
        }),
      };
      await createQuiz(payload);
      router.push('/quizzes');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create quiz');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Create Quiz</h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        {/* Title */}
        <div>
          <label htmlFor="quiz-title" className="block text-sm font-medium text-gray-700 mb-1">
            Quiz Title
          </label>
          <input
            id="quiz-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter quiz title..."
            className={inputClass}
          />
        </div>

        {/* Questions */}
        <div className="flex flex-col gap-4">
          {questions.map((q, qi) => (
            <QuestionForm
              key={q._id}
              index={qi}
              question={q}
              isOnly={questions.length === 1}
              onChange={(patch) => updateQuestion(qi, patch)}
              onRemove={() => removeQuestion(qi)}
              onAddOption={() => addOption(qi)}
              onRemoveOption={(oi) => removeOption(qi, oi)}
              onUpdateOption={(oi, patch) => updateOption(qi, oi, patch)}
            />
          ))}
        </div>

        {/* Add question */}
        <button
          type="button"
          onClick={() => setQuestions((prev) => [...prev, newQuestion()])}
          className="py-3 border-2 border-dashed border-gray-300 rounded-xl text-sm font-medium text-gray-500 hover:border-blue-400 hover:text-blue-500 transition-colors"
        >
          + Add Question
        </button>

        {/* Validation / API error */}
        {error && (
          <div role="alert" className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Creating...' : 'Create Quiz'}
        </button>
      </form>
    </div>
  );
}
