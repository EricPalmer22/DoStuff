import { eq } from 'drizzle-orm';
import { Router, type Request } from 'express';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import type { Member, RecoverResponse, RegisterResponse } from '../../../shared/social.ts';
import {
  hashSecret,
  newRecoveryCode,
  newToken,
  normalizeRecoveryCode,
  requireAuth,
} from '../auth.ts';
import type { Db } from '../db/index.ts';
import { users } from '../db/schema.ts';
import { HttpError, notFound } from '../errors.ts';
import { getMember, sharesGroup } from '../members.ts';
import { displayName } from '../validation.ts';

export function usersRouter(db: Db) {
  const router = Router();

  router.post('/users', (req, res) => {
    const body = z.object({ displayName }).parse(req.body);
    const token = newToken();
    const recoveryCode = newRecoveryCode();
    const user = {
      id: randomUUID(),
      displayName: body.displayName,
      tokenHash: hashSecret(token),
      recoveryHash: hashSecret(normalizeRecoveryCode(recoveryCode)),
      createdAt: new Date().toISOString(),
    };
    db.insert(users).values(user).run();
    const response: RegisterResponse = { userId: user.id, token, recoveryCode };
    res.status(201).json(response);
  });

  router.post('/users/recover', (req, res) => {
    const body = z.object({ recoveryCode: z.string() }).parse(req.body);
    const recoveryHash = hashSecret(normalizeRecoveryCode(body.recoveryCode));
    const user = db.select().from(users).where(eq(users.recoveryHash, recoveryHash)).get();
    if (!user) throw new HttpError(404, 'Recovery code not found');
    const token = newToken();
    db.update(users)
      .set({ tokenHash: hashSecret(token) })
      .where(eq(users.id, user.id))
      .run();
    const response: RecoverResponse = { userId: user.id, token, displayName: user.displayName };
    res.json(response);
  });

  router.get('/users/:id', requireAuth(db), (req: Request<{ id: string }>, res) => {
    const me = res.locals.user;
    const { id } = req.params;
    const member = id === me.id || sharesGroup(db, me.id, id) ? getMember(db, id) : undefined;
    if (!member) throw notFound();
    res.json(member satisfies Member);
  });

  return router;
}
