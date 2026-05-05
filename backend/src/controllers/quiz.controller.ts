import { Request, Response, NextFunction } from 'express';
import * as quizService from '../services/quiz.service';

export async function createQuiz(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const quiz = await quizService.createQuiz(req.body);
    res.status(201).json({ success: true, data: quiz });
  } catch (err) {
    next(err);
  }
}

export async function getAllQuizzes(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const quizzes = await quizService.getAllQuizzes();
    res.status(200).json({ success: true, data: quizzes });
  } catch (err) {
    next(err);
  }
}

export async function getQuizById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const quiz = await quizService.getQuizById(req.params.id);
    res.status(200).json({ success: true, data: quiz });
  } catch (err) {
    next(err);
  }
}

export async function deleteQuizById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await quizService.deleteQuizById(req.params.id);
    res.status(200).json({ success: true, message: 'Quiz deleted successfully' });
  } catch (err) {
    next(err);
  }
}
