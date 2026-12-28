import { eq } from 'drizzle-orm';
import type { RequestHandler } from 'express';
import { createHash, randomBytes, randomInt } from 'node:crypto';
import type { Db } from './db/index.ts';
import { users } from './db/schema.ts';
import { HttpError } from './errors.ts';

declare global {
  namespace Express {
    interface Locals {
      user: typeof users.$inferSelect;
    }
  }
}

/** No 0/O, 1/I/L, so codes are easy to read aloud and type. */
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export function randomCode(length: number) {
  let code = '';
  for (let i = 0; i < length; i++) code += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
  return code;
}

export function hashSecret(secret: string) {
  return createHash('sha256').update(secret).digest('hex');
}

export function newToken() {
  return randomBytes(32).toString('base64url');
}

export function newRecoveryCode() {
  return randomCode(16).match(/.{4}/g)!.join('-');
}

/** Ignores case, spaces and dashes so a hand-typed code still matches. */
export function normalizeRecoveryCode(code: string) {
  return code.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export function requireAuth(db: Db): RequestHandler {
  return (req, res, next) => {
    const token = req.get('authorization')?.match(/^Bearer (.+)$/)?.[1];
    if (!token) throw new HttpError(401, 'Missing token');
    const user = db
      .select()
      .from(users)
      .where(eq(users.tokenHash, hashSecret(token)))
      .get();
    if (!user) throw new HttpError(401, 'Invalid token');
    res.locals.user = user;
    next();
  };
}
