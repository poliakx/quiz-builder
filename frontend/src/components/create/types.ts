import type { QuestionType } from '@/types/quiz';

export interface OptionDraft {
  text: string;
  isCorrect: boolean;
}

export interface QuestionDraft {
  _id: string;
  text: string;
  type: QuestionType;
  answerText: string;
  correctBoolean: boolean;
  options: OptionDraft[];
}

export function newQuestion(): QuestionDraft {
  return {
    _id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    text: '',
    type: 'BOOLEAN',
    answerText: '',
    correctBoolean: true,
    options: [
      { text: '', isCorrect: false },
      { text: '', isCorrect: false },
    ],
  };
}
