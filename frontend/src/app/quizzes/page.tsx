'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getQuizzes, deleteQuiz } from '@/services/api';
import type { QuizSummary } from '@/types/quiz';
import QuizCard from '@/components/QuizCard';

export default function QuizzesPage() {
  const [quizzes, setQuizzes] = useState<QuizSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getQuizzes()
      .then(setQuizzes)
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : 'Failed to load quizzes'),
      )
      .finally(() => setLoading(false));
  }, []);

  async function handleDelete(id: string) {
    try {
      await deleteQuiz(id);
      setQuizzes((prev) => prev.filter((q) => q.id !== id));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to delete quiz');
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Quizzes</h1>
        <Link
          href="/create"
          className="bg-blue-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          + Create Quiz
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-4">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-16 text-gray-400">Loading...</div>
      ) : quizzes.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-gray-500 mb-4">No quizzes yet.</p>
          <Link href="/create" className="text-blue-600 font-medium hover:underline">
            Create your first quiz
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {quizzes.map((quiz) => (
            <QuizCard key={quiz.id} quiz={quiz} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  );
}
