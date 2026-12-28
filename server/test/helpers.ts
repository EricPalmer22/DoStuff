import type { AddressInfo } from 'node:net';
import { after } from 'node:test';
import type { RegisterResponse } from '../../shared/social.ts';
import { createApp } from '../src/app.ts';
import { openDb } from '../src/db/index.ts';

export interface Client {
  call(method: string, path: string, body?: unknown): Promise<{ status: number; body: any }>;
}

/** Starts the app on a random port against a fresh in-memory database. */
export async function startServer() {
  const server = createApp(openDb(':memory:')).listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  after(() => server.close());
  const baseUrl = `http://localhost:${(server.address() as AddressInfo).port}`;

  function client(token?: string): Client {
    return {
      async call(method, path, body) {
        const headers: Record<string, string> = { 'content-type': 'application/json' };
        if (token) headers.authorization = `Bearer ${token}`;
        const response = await fetch(baseUrl + path, {
          method,
          headers,
          body: body === undefined ? undefined : JSON.stringify(body),
        });
        const text = await response.text();
        return { status: response.status, body: text ? JSON.parse(text) : undefined };
      },
    };
  }

  async function register(displayName: string) {
    const { body } = await client().call('POST', '/users', { displayName });
    const account = body as RegisterResponse;
    return { ...account, api: client(account.token) };
  }

  return { baseUrl, client, register };
}

export function today() {
  return new Date().toISOString().slice(0, 10);
}

export function daysAgo(days: number) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}
