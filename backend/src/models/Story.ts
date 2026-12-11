import mongoose, { Schema, type Document, type Types } from 'mongoose';

export const STORY_PURPOSES = [
  'request_help',
  'awareness',
  'inspiration',
  'sharing',
  'advice',
  'other',
] as const;

export const STORY_STATUSES = ['pending', 'approved', 'rejected', 'removed'] as const;

export type StoryPurpose = (typeof STORY_PURPOSES)[number];
export type StoryStatus = (typeof STORY_STATUSES)[number];

export interface IStory extends Document {
  content: string;
  purpose: StoryPurpose;
  language: 'am' | 'om' | 'en';
  status: StoryStatus;
  authorId?: Types.ObjectId;
  moderationNote?: string;
  removalTokenHash: string;
  createdAt: Date;
  updatedAt: Date;
}

const storySchema = new Schema<IStory>(
  {
    content: { type: String, required: true, trim: true, maxlength: 5000 },
    purpose: {
      type: String,
      enum: STORY_PURPOSES,
      required: true,
      default: 'sharing',
    },
    language: {
      type: String,
      enum: ['am', 'om', 'en'],
      required: true,
      default: 'am',
    },
    status: {
      type: String,
      enum: STORY_STATUSES,
      default: 'pending',
    },
    authorId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    moderationNote: { type: String, trim: true, maxlength: 500 },
    removalTokenHash: { type: String, required: true, select: false },
  },
  {
    timestamps: true,
  },
);

storySchema.index({ status: 1, createdAt: -1 });
storySchema.index({ language: 1, status: 1 });

export const Story = mongoose.model<IStory>('Story', storySchema);
