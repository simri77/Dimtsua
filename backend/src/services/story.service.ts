import { Types } from 'mongoose';
import { AppError } from '../middleware/errorHandler.js';
import { AuditLog } from '../models/AuditLog.js';
import { Story, type StoryPurpose, type StoryStatus } from '../models/Story.js';
import { generateRemovalToken, hashSensitiveToken } from '../utils/crypto.js';

export async function createStory(input: {
  content: string;
  purpose: StoryPurpose;
  language: 'am' | 'om' | 'en';
  userId?: string;
}) {
  const removalToken = generateRemovalToken();
  const removalTokenHash = hashSensitiveToken(removalToken);

  const story = await Story.create({
    content: input.content,
    purpose: input.purpose,
    language: input.language,
    status: 'pending',
    removalTokenHash,
    authorId: input.userId ? new Types.ObjectId(input.userId) : undefined,
  });

  return {
    id: story._id.toString(),
    status: story.status,
    removalToken,
    createdAt: story.createdAt,
  };
}

export async function listApprovedStories(filter: {
  language?: 'am' | 'om' | 'en';
  purpose?: StoryPurpose;
}) {
  const query: Record<string, unknown> = { status: 'approved' };
  if (filter.language) query.language = filter.language;
  if (filter.purpose) query.purpose = filter.purpose;

  return Story.find(query)
    .select('content purpose language createdAt')
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
}

export async function listOwnStories(userId: string) {
  return Story.find({ authorId: new Types.ObjectId(userId) })
    .select('content purpose language status moderationNote createdAt updatedAt')
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
}

export async function moderateStory(
  id: string,
  status: Extract<StoryStatus, 'approved' | 'rejected' | 'removed'>,
  moderationNote: string | undefined,
  actorId: string,
) {
  if (!Types.ObjectId.isValid(id)) {
    throw new AppError(400, 'INVALID_ID', 'Invalid story identifier');
  }

  const story = await Story.findByIdAndUpdate(id, { status, moderationNote }, { new: true })
    .select('-removalTokenHash')
    .lean();

  if (!story) {
    throw new AppError(404, 'STORY_NOT_FOUND', 'Story not found');
  }

  await AuditLog.create({
    actorId: new Types.ObjectId(actorId),
    action: `STORY_${status.toUpperCase()}`,
    entity: 'Story',
    entityId: id,
  });

  return story;
}

export async function removeStoryByToken(id: string, removalToken: string) {
  if (!Types.ObjectId.isValid(id)) {
    throw new AppError(400, 'INVALID_ID', 'Invalid story identifier');
  }

  const tokenHash = hashSensitiveToken(removalToken);
  const story = await Story.findOne({ _id: id, removalTokenHash: tokenHash });
  if (!story) {
    throw new AppError(404, 'STORY_NOT_FOUND', 'Story not found or invalid removal token');
  }

  story.status = 'removed';
  await story.save();
  return { id: story._id.toString(), status: story.status };
}
