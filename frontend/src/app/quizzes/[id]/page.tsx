'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { getQuiz, deleteQuiz } from '@/services/api';
import type { Quiz } from '@/types/quiz';

const TYPE_LABEL: Record<string, string> = {
  BOOLEAN: 'True / False',
  INPUT: 'Short Answer',
  CHECKBOX: 'Multiple Choice',
};

const TYPE_COLOR: Record<string, string> = {
  BOOLEAN: 'bg-purple-100 text-purple-700',
  INPUT: 'bg-amber-100 text-amber-700',
  CHECKBOX: 'bg-blue-100 text-blue-700',
};

export default function QuizDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getQuiz(id)
      .then(setQuiz)
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : 'Failed to load quiz'),
      )
      .finally(() => setLoading(false));
  }, [id]);

  async function handleDelete() {
    if (!quiz) return;
    if (!window.confirm(`Delete "${quiz.title}"?`)) return;
    try {
      await deleteQuiz(id);
      router.push('/quizzes');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to delete quiz');
    }
  }

  if (loading) {
    return <div className="text-center py-16 text-gray-400">Loading...</div>;
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
        {error}
      </div>
    );
  }

  if (!quiz) return null;

  const date = new Date(quiz.createdAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div>
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-8">
        <div>
          <Link
            href="/quizzes"
            className="text-sm text-gray-400 hover:text-gray-600 transition-colors mb-2 flex items-center gap-1"
          >
            ← Back
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">{quiz.title}</h1>
          <p className="text-sm text-gray-500 mt-1">
            {quiz.questions.length} question{quiz.questions.length !== 1 ? 's' : ''} &middot; {date}
          </p>
        </div>
        <button
          onClick={handleDelete}
          className="shrink-0 text-sm font-medium text-red-500 border border-red-200 px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors"
        >
          Delete Quiz
        </button>
      </div>

      {/* Questions */}
      <div className="flex flex-col gap-4">
        {quiz.questions.map((question, i) => (
          <div
            key={question.id}
            className="bg-white border border-gray-200 rounded-xl p-5"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
                Q{i + 1}
              </span>
              <span
                className={`text-xs font-medium px-2 py-0.5 rounded-full ${TYPE_COLOR[question.type] ?? 'bg-gray-100 text-gray-600'}`}
              >
                {TYPE_LABEL[question.type] ?? question.type}
              </span>
            </div>

            <p className="font-medium text-gray-900 mb-4">{question.text}</p>

            {/* BOOLEAN answer */}
            {question.type === 'BOOLEAN' && (
              <div className="flex gap-2">
                {([true, false] as const).map((val) => (
                  <span
                    key={String(val)}
                    className={`px-4 py-1.5 rounded-lg text-sm font-medium ${
                      question.correctBoolean === val
                        ? 'bg-green-100 text-green-700 ring-1 ring-green-300'
                        : 'bg-gray-100 text-gray-400'
                    }`}
                  >
                    {val ? 'True' : 'False'}
                  </span>
                ))}
              </div>
            )}

            {/* INPUT answer */}
            {question.type === 'INPUT' && (
              <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-2 text-sm">
                <span className="text-gray-500">Answer: </span>
                <span className="font-medium text-green-700">{question.answerText}</span>
              </div>
            )}

            {/* CHECKBOX options */}
            {question.type === 'CHECKBOX' && (
              <ul className="flex flex-col gap-1.5">
                {question.options.map((opt) => (
                  <li
                    key={opt.id}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm ${
                      opt.isCorrect
                        ? 'bg-green-50 text-green-700 font-medium'
                        : 'bg-gray-50 text-gray-600'
                    }`}
                  >
                    <span className="text-xs">{opt.isCorrect ? '✓' : '○'}</span>
                    {opt.text}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
