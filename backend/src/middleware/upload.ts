import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import { AppError } from './errorHandler.js';

const AUDIO_UPLOAD_DIR = path.resolve(process.cwd(), 'uploads', 'audio');

fs.mkdirSync(AUDIO_UPLOAD_DIR, { recursive: true, mode: 0o700 });

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => callback(null, AUDIO_UPLOAD_DIR),
  filename: (_req, file, callback) => {
    const extension = file.originalname.toLowerCase().endsWith('.ogg')
      ? '.ogg'
      : file.originalname.toLowerCase().endsWith('.mp4')
        ? '.mp4'
        : '.webm';
    callback(null, `${crypto.randomBytes(24).toString('hex')}${extension}`);
  },
});

export const audioUpload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (!['audio/webm', 'audio/ogg', 'audio/mp4', 'audio/mpeg'].includes(file.mimetype)) {
      callback(
        new AppError(400, 'INVALID_AUDIO_TYPE', 'Only WebM, OGG, MP4, or MP3 audio is accepted.'),
      );
      return;
    }
    callback(null, true);
  },
});
