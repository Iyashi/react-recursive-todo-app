'use server';

import { redirect } from 'react-router';
import { account, ID } from "~/actions/appwrite";

export type UserModel = Awaited<ReturnType<typeof account.get>>

export function validateEmail(value: unknown): boolean {
  // TODO: add regexp for email validation
  return typeof value === 'string' && value.length > 5;
}

export function validatePassword(value: unknown): boolean {
  // TODO: add requirements like min digits, min upper case, min lower case and min special chars
  return typeof value === 'string' && value.length > 8;
}

export async function register(email: string, password: string): Promise<UserModel> {
  if (!validateEmail(email)) {
    throw new Error('Email invalid');
  } else if (!validatePassword(password)) {
    throw new Error('Password invalid');
  }
  
  return await account.create({ userId: ID.unique(), email, password });
}

export async function login(email: string, password: string): Promise<UserModel> {
  if (!validateEmail(email)) {
    throw new Error('Email invalid');
  } else if (!validatePassword(password)) {
    throw new Error('Password invalid');
  }

  await account.createEmailPasswordSession({ email, password });

  const user = await fetchUser();
  if (!user) {
    throw new Error('Failed to fetch user data');
  }
  return user;
}

export async function fetchUser(): Promise<UserModel | null> {
  try {
    return await account.get();
  } catch (e: any) {
    // TODO: move this to a proper route guard
    if (e.code === 401) {
      console.info('User not authorized, redirecting to signup', e);
      redirect('/signup');
    } else {
      console.error('Error while processing fetchUser:', e);
    }
    return null;
  }
}

export async function logout(): Promise<boolean> {
  try {
    await account.deleteSession({ sessionId: 'current' });
    return true;
  } catch (e: any) {
    console.error('Error while processing logout:', e);
    return false;
  }
}
