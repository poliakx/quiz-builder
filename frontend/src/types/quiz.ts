export type QuestionType = 'BOOLEAN' | 'INPUT' | 'CHECKBOX';

export interface Option {
  id: string;
  questionId: string;
  text: string;
  isCorrect: boolean;
}

export interface Question {
  id: string;
  quizId: string;
  text: string;
  type: QuestionType;
  answerText: string | null;
  correctBoolean: boolean | null;
  options: Option[];
}

export interface Quiz {
  id: string;
  title: string;
  createdAt: string;
  questions: Question[];
}

export interface QuizSummary {
  id: string;
  title: string;
  numberOfQuestions: number;
  createdAt: string;
}

export interface OptionPayload {
  text: string;
  isCorrect: boolean;
}

export interface QuestionPayload {
  text: string;
  type: QuestionType;
  answerText?: string;
  correctBoolean?: boolean;
  options?: OptionPayload[];
}

export interface CreateQuizPayload {
  title: string;
  questions: QuestionPayload[];
}
