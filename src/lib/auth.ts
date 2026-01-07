// src/lib/auth.ts
'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma';

const SESSION_COOKIE_NAME = 'quickmart_session';

export type SessionUser = {
  id: number;
  staff_id: string;
  fullName: string;
  email: string;
};

export async function login(prevState: unknown, formData: FormData) {
  'use server';

  const staff_id = formData.get('staff_id') as string;
  const password = formData.get('password') as string;

  if (!staff_id || !password) {
    return { error: 'Missing staff_id or password' };
  }

  const user = await prisma.staff.findUnique({
    where: { staff_id },
  });

  if (!user) {
    return { error: 'Invalid credentials' };
  }

  const passwordMatch = await bcrypt.compare(password, user.password);

  if (!passwordMatch) {
    return { error: 'Invalid credentials' };
  }

  // Success → create session cookie
  const sessionData = {
    id: user.id,
    staff_id: user.staff_id,
    fullName: user.fullName,
    email: user.email,
    expires: Date.now() + 1000 * 60 * 60 * 24,
  };

  const token = Buffer.from(JSON.stringify(sessionData)).toString('base64');

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24,
  });

  // Redirect on success
  redirect('/dashboard');
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies(); // ← await here
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!token) return null;

  try {
    const decoded = Buffer.from(token, 'base64').toString('utf-8');
    const session = JSON.parse(decoded) as SessionUser & { expires: number };

    if (session.expires < Date.now()) {
      const store = await cookies(); // await again for delete
      store.delete(SESSION_COOKIE_NAME);
      return null;
    }

    return {
      id: session.id,
      staff_id: session.staff_id,
      fullName: session.fullName,
      email: session.email,
    };
  } catch {
    const store = await cookies();
    store.delete(SESSION_COOKIE_NAME);
    return null;
  }
}

export async function logout() {
  'use server';
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
  redirect('/login');
}