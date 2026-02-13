/**
 * Internship Service
 * Handles all internship-related operations using Secure Firebase
 */

import { secureDb } from '@/lib/firebase/config-secure';
import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  Timestamp,
} from 'firebase/firestore';

// Types
export interface InternLog {
  id: string;
  studentId: string;
  studentName: string;
  date: Date;
  checkIn?: Date;
  checkOut?: Date;
  logContent: string;
  activities: string[];
  status: 'pending' | 'approved' | 'revision';
  supervisorNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateLogInput {
  studentId: string;
  studentName: string;
  date: Date;
  logContent: string;
  activities: string[];
}

export interface UpdateLogInput {
  logContent?: string;
  activities?: string[];
  status?: 'pending' | 'approved' | 'revision';
  supervisorNotes?: string;
}

export interface InternProfile {
  id: string;
  userId: string;
  name: string;
  email: string;
  university: string;
  major: string;
  startDate: Date;
  endDate: Date;
  supervisorId: string;
  department: string;
  status: 'active' | 'completed' | 'terminated';
  createdAt: Date;
}

// Collection references
const INTERN_LOGS_COLLECTION = 'intern_logs';
const INTERN_PROFILES_COLLECTION = 'intern_profiles';

/**
 * Get all logs for a student
 */
export async function getStudentLogs(studentId: string): Promise<InternLog[]> {
  try {
    const logsRef = collection(secureDb, INTERN_LOGS_COLLECTION);
    const q = query(
      logsRef,
      where('studentId', '==', studentId),
      orderBy('date', 'desc')
    );
    
    const snapshot = await getDocs(q);
    
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      date: doc.data().date?.toDate() || new Date(),
      checkIn: doc.data().checkIn?.toDate(),
      checkOut: doc.data().checkOut?.toDate(),
      createdAt: doc.data().createdAt?.toDate() || new Date(),
      updatedAt: doc.data().updatedAt?.toDate() || new Date(),
    })) as InternLog[];
  } catch (error) {
    console.error('Error fetching student logs:', error);
    return [];
  }
}

/**
 * Get all logs (for supervisor)
 */
export async function getAllLogs(): Promise<InternLog[]> {
  try {
    const logsRef = collection(secureDb, INTERN_LOGS_COLLECTION);
    const q = query(logsRef, orderBy('date', 'desc'));
    
    const snapshot = await getDocs(q);
    
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      date: doc.data().date?.toDate() || new Date(),
      checkIn: doc.data().checkIn?.toDate(),
      checkOut: doc.data().checkOut?.toDate(),
      createdAt: doc.data().createdAt?.toDate() || new Date(),
      updatedAt: doc.data().updatedAt?.toDate() || new Date(),
    })) as InternLog[];
  } catch (error) {
    console.error('Error fetching all logs:', error);
    return [];
  }
}

/**
 * Get today's log for check-in/out
 */
export async function getTodayLog(studentId: string): Promise<InternLog | null> {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const logsRef = collection(secureDb, INTERN_LOGS_COLLECTION);
    const q = query(
      logsRef,
      where('studentId', '==', studentId),
      where('date', '>=', Timestamp.fromDate(today)),
      where('date', '<', Timestamp.fromDate(tomorrow))
    );
    
    const snapshot = await getDocs(q);
    
    if (snapshot.empty) {
      return null;
    }
    
    const doc = snapshot.docs[0];
    const data = doc.data();
    
    return {
      id: doc.id,
      ...data,
      date: data.date?.toDate() || new Date(),
      checkIn: data.checkIn?.toDate(),
      checkOut: data.checkOut?.toDate(),
      createdAt: data.createdAt?.toDate() || new Date(),
      updatedAt: data.updatedAt?.toDate() || new Date(),
    } as InternLog;
  } catch (error) {
    console.error('Error fetching today log:', error);
    return null;
  }
}

/**
 * Create a new log entry
 */
export async function createLog(input: CreateLogInput): Promise<InternLog | null> {
  try {
    const now = new Date();
    
    const logsRef = collection(secureDb, INTERN_LOGS_COLLECTION);
    const docRef = await addDoc(logsRef, {
      studentId: input.studentId,
      studentName: input.studentName,
      date: Timestamp.fromDate(input.date),
      logContent: input.logContent,
      activities: input.activities,
      status: 'pending',
      createdAt: Timestamp.fromDate(now),
      updatedAt: Timestamp.fromDate(now),
    });
    
    return {
      id: docRef.id,
      studentId: input.studentId,
      studentName: input.studentName,
      date: input.date,
      logContent: input.logContent,
      activities: input.activities,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    };
  } catch (error) {
    console.error('Error creating log:', error);
    return null;
  }
}

/**
 * Check in
 */
export async function checkIn(studentId: string, studentName: string): Promise<InternLog | null> {
  try {
    const existingLog = await getTodayLog(studentId);
    
    if (existingLog) {
      // Update existing log with check-in time
      const logRef = doc(secureDb, INTERN_LOGS_COLLECTION, existingLog.id);
      await updateDoc(logRef, {
        checkIn: Timestamp.fromDate(new Date()),
        updatedAt: Timestamp.fromDate(new Date()),
      });
      return { ...existingLog, checkIn: new Date() };
    }
    
    // Create new log with check-in
    const now = new Date();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const logsRef = collection(secureDb, INTERN_LOGS_COLLECTION);
    const docRef = await addDoc(logsRef, {
      studentId,
      studentName,
      date: Timestamp.fromDate(today),
      checkIn: Timestamp.fromDate(now),
      logContent: '',
      activities: [],
      status: 'pending',
      createdAt: Timestamp.fromDate(now),
      updatedAt: Timestamp.fromDate(now),
    });
    
    return {
      id: docRef.id,
      studentId,
      studentName,
      date: today,
      checkIn: now,
      logContent: '',
      activities: [],
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    };
  } catch (error) {
    console.error('Error checking in:', error);
    return null;
  }
}

/**
 * Check out
 */
export async function checkOut(studentId: string): Promise<boolean> {
  try {
    const todayLog = await getTodayLog(studentId);
    
    if (!todayLog) {
      console.error('No check-in found for today');
      return false;
    }
    
    const logRef = doc(secureDb, INTERN_LOGS_COLLECTION, todayLog.id);
    await updateDoc(logRef, {
      checkOut: Timestamp.fromDate(new Date()),
      updatedAt: Timestamp.fromDate(new Date()),
    });
    
    return true;
  } catch (error) {
    console.error('Error checking out:', error);
    return false;
  }
}

/**
 * Update log
 */
export async function updateLog(
  logId: string,
  input: UpdateLogInput
): Promise<boolean> {
  try {
    const logRef = doc(secureDb, INTERN_LOGS_COLLECTION, logId);
    
    const updateData: Record<string, unknown> = {
      updatedAt: Timestamp.fromDate(new Date()),
    };
    
    if (input.logContent !== undefined) updateData.logContent = input.logContent;
    if (input.activities !== undefined) updateData.activities = input.activities;
    if (input.status !== undefined) updateData.status = input.status;
    if (input.supervisorNotes !== undefined) updateData.supervisorNotes = input.supervisorNotes;
    
    await updateDoc(logRef, updateData);
    return true;
  } catch (error) {
    console.error('Error updating log:', error);
    return false;
  }
}

/**
 * Delete log
 */
export async function deleteLog(logId: string): Promise<boolean> {
  try {
    const logRef = doc(secureDb, INTERN_LOGS_COLLECTION, logId);
    await deleteDoc(logRef);
    return true;
  } catch (error) {
    console.error('Error deleting log:', error);
    return false;
  }
}

/**
 * Get intern profile
 */
export async function getInternProfile(userId: string): Promise<InternProfile | null> {
  try {
    const profilesRef = collection(secureDb, INTERN_PROFILES_COLLECTION);
    const q = query(profilesRef, where('userId', '==', userId));
    const snapshot = await getDocs(q);
    
    if (snapshot.empty) {
      return null;
    }
    
    const doc = snapshot.docs[0];
    const data = doc.data();
    
    return {
      id: doc.id,
      ...data,
      startDate: data.startDate?.toDate() || new Date(),
      endDate: data.endDate?.toDate() || new Date(),
      createdAt: data.createdAt?.toDate() || new Date(),
    } as InternProfile;
  } catch (error) {
    console.error('Error fetching intern profile:', error);
    return null;
  }
}

/**
 * Get all active interns
 */
export async function getActiveInterns(): Promise<InternProfile[]> {
  try {
    const profilesRef = collection(secureDb, INTERN_PROFILES_COLLECTION);
    const q = query(profilesRef, where('status', '==', 'active'));
    
    const snapshot = await getDocs(q);
    
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      startDate: doc.data().startDate?.toDate() || new Date(),
      endDate: doc.data().endDate?.toDate() || new Date(),
      createdAt: doc.data().createdAt?.toDate() || new Date(),
    })) as InternProfile[];
  } catch (error) {
    console.error('Error fetching active interns:', error);
    return [];
  }
}
