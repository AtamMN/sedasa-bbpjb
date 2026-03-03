/**
 * Account Service
 * Handles user account data in Firebase Realtime Database
 * Structure: accounts > userId > { createdAt, email, name, role }
 */

import {
  ref,
  set,
  get,
  update,
  remove,
  query,
  orderByChild,
  equalTo,
  onValue,
  off,
} from 'firebase/database';
import { sedasaRTDB, sedasaAuth } from '@/lib/firebase';
import { createUserWithEmailAndPassword, AuthError } from 'firebase/auth';

export interface AccountInfo {
  createdAt: number;
  email: string;
  name: string;
  role: 'user' | 'admin' | 'supervisor' | 'staff';
  status?: 'active' | 'deleted';
}

export interface Account extends AccountInfo {
  userId: string;
}

/**
 * Create a new account in Realtime Database
 * Called after user signs up with Firebase Auth
 */
export async function createAccount(
  userId: string,
  accountData: Omit<AccountInfo, 'createdAt'>
): Promise<void> {
  try {
    const accountRef = ref(sedasaRTDB, `accounts/${userId}`);
    const accountInfo: AccountInfo = {
      ...accountData,
      createdAt: Date.now(),
    };

    await set(accountRef, accountInfo);
    console.log(`Account created for user: ${userId}`);
  } catch (error) {
    console.error('Error creating account:', error);
    throw new Error('Gagal membuat akun. Silakan coba lagi.');
  }
}

/**
 * Get account info by userId
 */
export async function getAccount(userId: string): Promise<Account | null> {
  try {
    const accountRef = ref(sedasaRTDB, `accounts/${userId}`);
    const snapshot = await get(accountRef);

    if (snapshot.exists()) {
      return {
        userId,
        ...snapshot.val(),
      };
    }

    return null;
  } catch (error) {
    console.error('Error getting account:', error);
    throw new Error('Gagal mengambil data akun.');
  }
}

/**
 * Update account info
 */
export async function updateAccount(
  userId: string,
  updates: Partial<Omit<AccountInfo, 'createdAt'>>
): Promise<Account> {
  try {
    const accountRef = ref(sedasaRTDB, `accounts/${userId}`);
    await update(accountRef, updates);
    console.log(`Account updated for user: ${userId}`);
    
    const updatedAccount = await getAccount(userId);
    if (!updatedAccount) {
      throw new Error('Akun tidak ditemukan.');
    }
    return updatedAccount;
  } catch (error) {
    console.error('Error updating account:', error);
    throw new Error('Gagal memperbarui akun.');
  }
}

/**
 * Soft delete account (mark as deleted without removing from database)
 */
export async function softDeleteAccount(userId: string): Promise<void> {
  try {
    const accountRef = ref(sedasaRTDB, `accounts/${userId}`);
    await update(accountRef, { status: 'deleted' });
    console.log(`Account marked as deleted for user: ${userId}`);
  } catch (error) {
    console.error('Error deleting account:', error);
    throw new Error('Gagal menghapus akun.');
  }
}

/**
 * Delete account
 */
export async function deleteAccount(userId: string): Promise<void> {
  try {
    const accountRef = ref(sedasaRTDB, `accounts/${userId}`);
    await remove(accountRef);
    console.log(`Account deleted for user: ${userId}`);
  } catch (error) {
    console.error('Error deleting account:', error);
    throw new Error('Gagal menghapus akun.');
  }
}

/**
 * Listen to account changes in real-time
 */
/**
 * Subscribe to a single account by userId
 */
export function onAccountChange(
  userId: string,
  callback: (account: Account | null) => void
): (() => void) {
  const accountRef = ref(sedasaRTDB, `accounts/${userId}`);

  const listener = onValue(accountRef, (snapshot) => {
    if (snapshot.exists()) {
      callback({
        userId,
        ...snapshot.val(),
      });
    } else {
      callback(null);
    }
  });

  // Return unsubscribe function
  return () => off(accountRef);
}

/**
 * Subscribe to all accounts in real-time (excluding deleted accounts)
 */
export function subscribeToAllAccounts(
  callback: (accounts: Account[]) => void
): (() => void) {
  const accountsRef = ref(sedasaRTDB, 'accounts');

  const listener = onValue(accountsRef, (snapshot) => {
    if (snapshot.exists()) {
      const accountsData = snapshot.val();
      const accountsArray = Object.entries(accountsData)
        .map(([userId, data]) => ({
          userId,
          ...(data as AccountInfo),
        }))
        .filter((account) => account.status !== 'deleted');
      callback(accountsArray);
    } else {
      callback([]);
    }
  });

  // Return unsubscribe function
  return () => off(accountsRef);
}

/**
 * Get account by email
 */
export async function getAccountByEmail(email: string): Promise<Account | null> {
  try {
    const accountsRef = ref(sedasaRTDB, 'accounts');
    const accountQuery = query(
      accountsRef,
      orderByChild('email'),
      equalTo(email)
    );

    const snapshot = await get(accountQuery);

    if (snapshot.exists()) {
      const accounts = snapshot.val();
      // Get the first account (should be unique if email is unique)
      const userId = Object.keys(accounts)[0];
      return {
        userId,
        ...accounts[userId],
      };
    }

    return null;
  } catch (error) {
    console.error('Error getting account by email:', error);
    throw new Error('Gagal mencari akun berdasarkan email.');
  }
}

/**
 * Update user role
 */
export async function updateUserRole(
  userId: string,
  role: AccountInfo['role']
): Promise<void> {
  try {
    const roleRef = ref(sedasaRTDB, `accounts/${userId}/role`);
    await set(roleRef, role);
    console.log(`Role updated for user: ${userId} to ${role}`);
  } catch (error) {
    console.error('Error updating user role:', error);
    throw new Error('Gagal memperbarui role pengguna.');
  }
}

/**
 * Create a new account with Firebase Authentication and Realtime Database
 * This handles both user creation and account info storage
 */
export async function createAccountWithAuth(
  email: string,
  password: string,
  name: string,
  role: AccountInfo['role'] = 'user'
): Promise<Account> {
  try {
    // Step 1: Create user in Firebase Authentication
    const userCredential = await createUserWithEmailAndPassword(
      sedasaAuth,
      email,
      password
    );
    const userId = userCredential.user.uid;

    // Step 2: Save account info to Realtime Database
    const accountInfo: AccountInfo = {
      createdAt: Date.now(),
      email,
      name,
      role,
    };

    const accountRef = ref(sedasaRTDB, `accounts/${userId}`);
    await set(accountRef, accountInfo);

    console.log(`Account created successfully for user: ${userId}`);

    return {
      userId,
      ...accountInfo,
    };
  } catch (error) {
    const authError = error as AuthError;
    let errorMessage = 'Gagal membuat akun. Silakan coba lagi.';

    if (authError.code === 'auth/email-already-in-use') {
      errorMessage = 'Email sudah terdaftar.';
    } else if (authError.code === 'auth/weak-password') {
      errorMessage = 'Password terlalu lemah. Minimal 6 karakter.';
    } else if (authError.code === 'auth/invalid-email') {
      errorMessage = 'Format email tidak valid.';
    }

    console.error('Error creating account:', authError);
    throw new Error(errorMessage);
  }
}

