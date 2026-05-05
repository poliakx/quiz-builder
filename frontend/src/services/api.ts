import type { Quiz, QuizSummary, CreateQuizPayload } from '@/types/quiz';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error((json as { message?: string }).message ?? 'Request failed');
  }
  return (json as { data: T }).data;
}

export async function getQuizzes(): Promise<QuizSummary[]> {
  return apiFetch<QuizSummary[]>('/quizzes');
}

export async function getQuiz(id: string): Promise<Quiz> {
  return apiFetch<Quiz>(`/quizzes/${id}`);
}

export async function createQuiz(payload: CreateQuizPayload): Promise<Quiz> {
  return apiFetch<Quiz>('/quizzes', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function deleteQuiz(id: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/quizzes/${id}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
  });
  if (!res.ok) {
    const json = await res.json().catch(() => ({}));
    throw new Error((json as { message?: string }).message ?? 'Failed to delete quiz');
  }
}
