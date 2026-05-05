'use client';

import Link from 'next/link';
import type { QuizSummary } from '@/types/quiz';

interface Props {
  quiz: QuizSummary;
  onDelete: (id: string) => void;
}

export default function QuizCard({ quiz, onDelete }: Props) {
  const date = new Date(quiz.createdAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  function handleDelete() {
    if (window.confirm(`Delete "${quiz.title}"?`)) {
      onDelete(quiz.id);
    }
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 flex items-center justify-between gap-4 hover:border-gray-300 transition-colors">
      <div className="min-w-0">
        <h2 className="font-semibold text-gray-900 truncate">{quiz.title}</h2>
        <p className="text-sm text-gray-500 mt-0.5">
          {quiz.numberOfQuestions} question{quiz.numberOfQuestions !== 1 ? 's' : ''} &middot; {date}
        </p>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <Link
          href={`/quizzes/${quiz.id}`}
          className="text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
        >
          View
        </Link>
        <button
          onClick={handleDelete}
          className="text-sm font-medium text-red-500 hover:text-red-600 transition-colors"
        >
          Delete
        </button>
      </div>
    </div>
  );
}
