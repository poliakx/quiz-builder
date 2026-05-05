import prisma from '../prisma/client';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import { createError } from '../utils/createError';
import { validateCreateQuiz, CreateQuizInput } from '../utils/validateQuiz';

export async function createQuiz(body: unknown) {
  const data: CreateQuizInput = validateCreateQuiz(body);

  const quiz = await prisma.quiz.create({
    data: {
      title: data.title,
      questions: {
        create: data.questions.map((q) => ({
          text: q.text,
          type: q.type,
          answerText: q.answerText ?? null,
          correctBoolean: q.correctBoolean ?? null,
          options: q.options
            ? {
                create: q.options.map((o) => ({
                  text: o.text,
                  isCorrect: o.isCorrect ?? false,
                })),
              }
            : undefined,
        })),
      },
    },
    include: {
      questions: {
        include: { options: true },
      },
    },
  });

  return quiz;
}

export async function getAllQuizzes() {
  const quizzes = await prisma.quiz.findMany({
    include: {
      _count: { select: { questions: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  return quizzes.map((quiz) => ({
    id: quiz.id,
    title: quiz.title,
    numberOfQuestions: quiz._count.questions,
    createdAt: quiz.createdAt,
  }));
}

export async function getQuizById(id: string) {
  const quiz = await prisma.quiz.findUnique({
    where: { id },
    include: {
      questions: {
        include: { options: true },
      },
    },
  });

  if (!quiz) {
    throw createError(`Quiz with id "${id}" not found`, 404);
  }

  return quiz;
}

export async function deleteQuizById(id: string): Promise<void> {
  try {
    await prisma.quiz.delete({ where: { id } });
  } catch (err) {
    if (err instanceof PrismaClientKnownRequestError && err.code === 'P2025') {
      throw createError(`Quiz with id "${id}" not found`, 404);
    }
    throw err;
  }
}
