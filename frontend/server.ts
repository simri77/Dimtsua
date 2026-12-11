import express, { type Request, type Response, type NextFunction } from 'express';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { INITIAL_DEMO_REQUESTS } from './src/data/trackingDemo.ts';
import type { RequestStatus, SupportCategory, SupportRequestRecord } from './src/types/index.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours
const SESSION_SECRET =
  process.env.AUTH_SESSION_SECRET && process.env.AUTH_SESSION_SECRET.length >= 16
    ? process.env.AUTH_SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

interface StoredUser {
  usernameKey: string;
  usernameDisplay: string;
  salt: string;
  passwordHash: string;
  createdAt: string;
}

interface TokenPayload {
  sub: string;
  username: string;
  jti: string;
  exp: number;
}

interface AuthenticatedRequest extends Request {
  authUser?: TokenPayload;
  authTokenRaw?: string;
}

const usersStore = new Map<string, StoredUser>();
const revokedTokens = new Set<string>();
const supportRequestsStore: SupportRequestRecord[] = INITIAL_DEMO_REQUESTS.map((r) => ({
  ...r,
  timeline: [...r.timeline],
  responses: [...r.responses],
  additionalNotes: [...r.additionalNotes],
}));

function hashPassword(password: string, saltHex: string): string {
  return crypto.scryptSync(password, saltHex, 64).toString('hex');
}

function verifyPassword(password: string, saltHex: string, expectedHashHex: string): boolean {
  const derived = crypto.scryptSync(password, saltHex, 64);
  const expected = Buffer.from(expectedHashHex, 'hex');
  if (derived.length !== expected.length) {
    return false;
  }
  return crypto.timingSafeEqual(derived, expected);
}

function signSessionToken(usernameKey: string, usernameDisplay: string): string {
  const payload: TokenPayload = {
    sub: usernameKey,
    username: usernameDisplay,
    jti: crypto.randomBytes(16).toString('hex'),
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

function verifySessionToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) {
    return null;
  }
  const [encodedPayload, providedSig] = parts;
  if (!encodedPayload || !providedSig) {
    return null;
  }

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');

  const sigBuf = Buffer.from(providedSig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8'),
    ) as TokenPayload;

    if (!payload.sub || !payload.jti || typeof payload.exp !== 'number') {
      return null;
    }
    if (Date.now() > payload.exp) {
      return null;
    }
    if (revokedTokens.has(payload.jti)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required to access Follow Up.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  const payload = verifySessionToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Invalid or expired session. Please log in again.' });
    return;
  }

  req.authUser = payload;
  req.authTokenRaw = token;
  next();
}

function validateUsername(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (trimmed.length < 3 || trimmed.length > 32) return null;
  if (!/^[a-zA-Z0-9._-]+$/.test(trimmed)) return null;
  return trimmed;
}

function validatePassword(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  if (raw.length < 8 || raw.length > 128) return null;
  return raw;
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  // Public Auth Routes
  app.post('/api/auth/register', (req: Request, res: Response) => {
    const username = validateUsername(req.body?.username);
    const password = validatePassword(req.body?.password);

    if (!username) {
      res.status(400).json({
        error:
          'Username must be 3–32 characters using only letters, numbers, dots, hyphens, or underscores.',
      });
      return;
    }
    if (!password) {
      res.status(400).json({
        error: 'Password must be at least 8 characters long.',
      });
      return;
    }

    const key = username.toLowerCase();
    if (usersStore.has(key)) {
      res.status(409).json({
        error: 'An account with this username already exists. Please log in instead.',
      });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const passwordHash = hashPassword(password, salt);

    usersStore.set(key, {
      usernameKey: key,
      usernameDisplay: username,
      salt,
      passwordHash,
      createdAt: new Date().toISOString(),
    });

    const token = signSessionToken(key, username);
    res.status(201).json({
      token,
      user: { username },
    });
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const username = validateUsername(req.body?.username);
    const password = validatePassword(req.body?.password);

    if (!username || !password) {
      res.status(400).json({
        error: 'Please enter a valid username and password (minimum 8 characters).',
      });
      return;
    }

    const key = username.toLowerCase();
    const user = usersStore.get(key);
    if (!user || !verifyPassword(password, user.salt, user.passwordHash)) {
      res.status(401).json({
        error: 'Invalid username or password.',
      });
      return;
    }

    const token = signSessionToken(user.usernameKey, user.usernameDisplay);
    res.json({
      token,
      user: { username: user.usernameDisplay },
    });
  });

  app.post('/api/auth/logout', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    if (req.authUser?.jti) {
      revokedTokens.add(req.authUser.jti);
    }
    res.json({ ok: true });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    res.json({
      user: { username: req.authUser?.username },
    });
  });

  const VALID_SUPPORT_CATEGORIES: readonly SupportCategory[] = [
    'Counseling',
    'Legal help',
    'Healthcare',
    'Safety support',
    'Information only',
  ];

  const VALID_REQUEST_STATUSES: readonly RequestStatus[] = [
    'Submitted',
    'Awaiting consent',
    'Referred',
    'Under review',
    'Responded',
    'Closed',
    'Withdrawn',
  ];

  // Anonymous Public Support Request Submission (no login required per SRS)
  app.post('/api/requests', (req: Request, res: Response) => {
    const record = req.body as Partial<SupportRequestRecord>;
    if (
      !record ||
      typeof record.referenceCode !== 'string' ||
      typeof record.uniqueUserId !== 'string' ||
      typeof record.supportType !== 'string' ||
      typeof record.selectedOrganizationName !== 'string'
    ) {
      res.status(400).json({ error: 'Invalid support request payload.' });
      return;
    }

    const supportType: SupportCategory = VALID_SUPPORT_CATEGORIES.includes(
      record.supportType as SupportCategory,
    )
      ? (record.supportType as SupportCategory)
      : 'Counseling';

    const consentGiven = Boolean(record.consentGiven);
    const defaultStatus: RequestStatus = consentGiven ? 'Submitted' : 'Awaiting consent';
    const status: RequestStatus = VALID_REQUEST_STATUSES.includes(record.status as RequestStatus)
      ? (record.status as RequestStatus)
      : defaultStatus;

    const cleanRef = record.referenceCode.trim().toUpperCase().slice(0, 32);
    const cleanUid = record.uniqueUserId.trim().toUpperCase().slice(0, 32);
    const today = new Date().toISOString().slice(0, 10);
    const exists = supportRequestsStore.some(
      (r) =>
        r.referenceCode.toUpperCase() === cleanRef && r.uniqueUserId.toUpperCase() === cleanUid,
    );

    if (!exists) {
      const createdRecord: SupportRequestRecord = {
        referenceCode: cleanRef,
        uniqueUserId: cleanUid,
        userName: typeof record.userName === 'string' ? record.userName.slice(0, 80) : 'Anonymous',
        supportType,
        selectedOrganizationId:
          typeof record.selectedOrganizationId === 'string'
            ? record.selectedOrganizationId.slice(0, 64)
            : null,
        selectedOrganizationName: record.selectedOrganizationName.slice(0, 120),
        situationMessage:
          typeof record.situationMessage === 'string' ? record.situationMessage.slice(0, 2000) : '',
        hasAudioNote: Boolean(record.hasAudioNote),
        audioDurationSec:
          typeof record.audioDurationSec === 'number' ? record.audioDurationSec : undefined,
        contactPhone:
          typeof record.contactPhone === 'string' ? record.contactPhone.slice(0, 40) : '',
        preferredContactMethod:
          typeof record.preferredContactMethod === 'string'
            ? record.preferredContactMethod.slice(0, 120)
            : 'No direct contact (Follow up with code)',
        safeContactTimes:
          typeof record.safeContactTimes === 'string' ? record.safeContactTimes.slice(0, 120) : '',
        consentGiven,
        consentTimestamp:
          typeof record.consentTimestamp === 'string'
            ? record.consentTimestamp.slice(0, 40)
            : new Date().toISOString(),
        status,
        createdAt: typeof record.createdAt === 'string' ? record.createdAt.slice(0, 20) : today,
        updatedAt: typeof record.updatedAt === 'string' ? record.updatedAt.slice(0, 20) : today,
        timeline: Array.isArray(record.timeline) ? record.timeline.slice(0, 20) : [],
        responses: Array.isArray(record.responses) ? record.responses.slice(0, 20) : [],
        additionalNotes: Array.isArray(record.additionalNotes)
          ? record.additionalNotes.slice(0, 20)
          : [],
        isDemoData: true,
      };
      supportRequestsStore.unshift(createdRecord);
    }

    res.status(201).json({ ok: true });
  });

  // Protected Follow Up Endpoints (Require valid authentication AND matching Reference Code + Unique User ID)
  app.post('/api/follow-up/lookup', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const ref =
      typeof req.body?.referenceCode === 'string'
        ? req.body.referenceCode.trim().toUpperCase()
        : '';
    const uid =
      typeof req.body?.uniqueUserId === 'string' ? req.body.uniqueUserId.trim().toUpperCase() : '';

    if (!ref || !uid) {
      res.status(400).json({
        error: 'Both Reference Code and Unique User ID are required.',
      });
      return;
    }

    const match = supportRequestsStore.find(
      (r) => r.referenceCode.toUpperCase() === ref && r.uniqueUserId.toUpperCase() === uid,
    );

    if (!match) {
      res.status(404).json({ error: 'No matching request found.' });
      return;
    }

    res.json({ record: match });
  });

  app.post('/api/follow-up/note', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const ref =
      typeof req.body?.referenceCode === 'string'
        ? req.body.referenceCode.trim().toUpperCase()
        : '';
    const uid =
      typeof req.body?.uniqueUserId === 'string' ? req.body.uniqueUserId.trim().toUpperCase() : '';
    const noteText =
      typeof req.body?.noteText === 'string' ? req.body.noteText.trim().slice(0, 1000) : '';

    if (!ref || !uid || !noteText) {
      res
        .status(400)
        .json({ error: 'Reference code, Unique User ID, and note text are required.' });
      return;
    }

    const match = supportRequestsStore.find(
      (r) => r.referenceCode.toUpperCase() === ref && r.uniqueUserId.toUpperCase() === uid,
    );

    if (!match) {
      res.status(404).json({ error: 'No matching request found.' });
      return;
    }

    const today = new Date().toISOString().slice(0, 10);
    match.updatedAt = today;
    match.additionalNotes.push({
      id: `note-${Date.now()}`,
      date: today,
      text: noteText,
    });

    res.json({ record: match });
  });

  app.post('/api/follow-up/withdraw', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const ref =
      typeof req.body?.referenceCode === 'string'
        ? req.body.referenceCode.trim().toUpperCase()
        : '';
    const uid =
      typeof req.body?.uniqueUserId === 'string' ? req.body.uniqueUserId.trim().toUpperCase() : '';

    if (!ref || !uid) {
      res.status(400).json({ error: 'Reference code and Unique User ID are required.' });
      return;
    }

    const match = supportRequestsStore.find(
      (r) => r.referenceCode.toUpperCase() === ref && r.uniqueUserId.toUpperCase() === uid,
    );

    if (!match) {
      res.status(404).json({ error: 'No matching request found.' });
      return;
    }

    const today = new Date().toISOString().slice(0, 10);
    match.status = 'Withdrawn';
    match.updatedAt = today;
    match.timeline.push({
      status: 'Withdrawn',
      date: today,
      note: 'Request withdrawn by the authenticated user.',
    });

    res.json({ record: match });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Her Voice server listening on http://0.0.0.0:${PORT}`);
  });
}

createApp();
