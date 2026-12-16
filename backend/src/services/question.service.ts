import { Types } from 'mongoose';
import { AppError } from '../middleware/errorHandler.js';
import { Question } from '../models/Question.js';
import { generateReferenceCode, hashSensitiveToken } from '../utils/crypto.js';

export async function createQuestion(input: { text: string; language: 'am' | 'om' | 'en' }) {
  const plainReferenceCode = generateReferenceCode();
  const question = await Question.create({
    text: input.text,
    language: input.language,
    referenceCodeHash: hashSensitiveToken(plainReferenceCode, true),
    status: 'pending',
    isGeneralInfoLabel: true,
  });

  return {
    id: question._id.toString(),
    referenceCode: plainReferenceCode,
    status: question.status,
    createdAt: question.createdAt,
  };
}

export async function listAnsweredQuestions(filter: { language?: 'am' | 'om' | 'en' }) {
  const query: Record<string, unknown> = { status: 'answered' };
  if (filter.language) query.language = filter.language;

  return Question.find(query)
    .select('text language answer isGeneralInfoLabel createdAt updatedAt')
    .sort({ updatedAt: -1 })
    .limit(50)
    .lean();
}

export async function getQuestionByReferenceCode(plainCode: string) {
  const codeHash = hashSensitiveToken(plainCode, true);
  const question = await Question.findOne({ referenceCodeHash: codeHash })
    .select('language status answer isGeneralInfoLabel createdAt updatedAt')
    .lean();

  if (!question) {
    throw new AppError(404, 'QUESTION_NOT_FOUND', 'No question matches that reference code');
  }

  return {
    status: question.status,
    language: question.language,
    answer: question.status === 'answered' ? question.answer : undefined,
    isGeneralInfoLabel: question.isGeneralInfoLabel,
    createdAt: question.createdAt,
    updatedAt: question.updatedAt,
  };
}

export async function answerQuestion(
  id: string,
  answer: string,
  actorId: string,
  isGeneralInfoLabel = true,
) {
  if (!Types.ObjectId.isValid(id)) {
    throw new AppError(400, 'INVALID_ID', 'Invalid question identifier');
  }

  const updated = await Question.findByIdAndUpdate(
    id,
    {
      answer,
      status: 'answered',
      answeredBy: new Types.ObjectId(actorId),
      isGeneralInfoLabel,
    },
    { new: true },
  ).lean();

  if (!updated) {
    throw new AppError(404, 'QUESTION_NOT_FOUND', 'Question not found');
  }

  return updated;
}
