import { QuestionType } from '../types/enums';
import { createError } from './createError';

interface OptionInput {
  text: string;
  isCorrect?: boolean;
}

interface QuestionInput {
  text: string;
  type: QuestionType;
  answerText?: string;
  correctBoolean?: boolean;
  options?: OptionInput[];
}

export interface CreateQuizInput {
  title: string;
  questions: QuestionInput[];
}

export function validateCreateQuiz(body: unknown): CreateQuizInput {
  if (!body || typeof body !== 'object') {
    throw createError('Request body is required', 400);
  }

  const data = body as Record<string, unknown>;

  if (!data.title || typeof data.title !== 'string' || !data.title.trim()) {
    throw createError('Quiz title is required', 400);
  }

  if (!Array.isArray(data.questions) || data.questions.length === 0) {
    throw createError('Quiz must have at least one question', 400);
  }

  const questions: QuestionInput[] = data.questions.map((q: unknown, i: number) => {
    if (!q || typeof q !== 'object') {
      throw createError(`Question at index ${i} is invalid`, 400);
    }

    const question = q as Record<string, unknown>;

    if (!question.text || typeof question.text !== 'string' || !question.text.trim()) {
      throw createError(`Question at index ${i} must have text`, 400);
    }

    if (!question.type || typeof question.type !== 'string') {
      throw createError(`Question at index ${i} must have a type`, 400);
    }

    const type = question.type as QuestionType;

    if (!Object.values(QuestionType).includes(type as QuestionType)) {
      throw createError(
        `Question at index ${i} has invalid type "${type}". Must be one of: ${Object.values(QuestionType).join(', ')}`,
        400,
      );
    }

    if (type === QuestionType.BOOLEAN) {
      if (
        question.correctBoolean === undefined ||
        question.correctBoolean === null ||
        typeof question.correctBoolean !== 'boolean'
      ) {
        throw createError(`Question at index ${i} (BOOLEAN) must have a correctBoolean boolean`, 400);
      }
    }

    if (type === QuestionType.INPUT) {
      if (!question.answerText || typeof question.answerText !== 'string' || !question.answerText.trim()) {
        throw createError(`Question at index ${i} (INPUT) must have answerText`, 400);
      }
    }

    if (type === QuestionType.CHECKBOX) {
      if (!Array.isArray(question.options) || question.options.length < 2) {
        throw createError(`Question at index ${i} (CHECKBOX) must have at least 2 options`, 400);
      }

      const parsedOptions: OptionInput[] = (question.options as unknown[]).map((opt: unknown, oi: number) => {
        if (!opt || typeof opt !== 'object') {
          throw createError(`Option at index ${oi} of question ${i} is invalid`, 400);
        }
        const o = opt as Record<string, unknown>;
        if (!o.text || typeof o.text !== 'string' || !o.text.trim()) {
          throw createError(`Option at index ${oi} of question ${i} must have text`, 400);
        }
        return {
          text: o.text as string,
          isCorrect: typeof o.isCorrect === 'boolean' ? o.isCorrect : false,
        };
      });

      if (!parsedOptions.some((o) => o.isCorrect)) {
        throw createError(`Question at index ${i} (CHECKBOX) must have at least 1 correct option`, 400);
      }

      return {
        text: question.text as string,
        type,
        options: parsedOptions,
      };
    }

    return {
      text: question.text as string,
      type,
      answerText: type === QuestionType.INPUT ? (question.answerText as string) : undefined,
      correctBoolean: type === QuestionType.BOOLEAN ? (question.correctBoolean as boolean) : undefined,
    };
  });

  return {
    title: (data.title as string).trim(),
    questions,
  };
}
