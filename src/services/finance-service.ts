/**
 * Finance Service
 * Handles all finance-related operations using Secure Firebase
 */

import { secureDb, secureStorage } from '@/lib/firebase/config-secure';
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
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';

// Types
export type RecordType = 'income' | 'expense' | 'transfer';

export interface FinancialRecord {
  id: string;
  title: string;
  description: string;
  amount: number;
  type: RecordType;
  category: string;
  proofUrl?: string;
  date: Date;
  createdBy: string;
  approvedBy?: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateFinancialRecordInput {
  title: string;
  description: string;
  amount: number;
  type: RecordType;
  category: string;
  proof?: File;
  date: Date;
  createdBy: string;
}

export interface UpdateFinancialRecordInput {
  title?: string;
  description?: string;
  amount?: number;
  type?: RecordType;
  category?: string;
  proof?: File;
  date?: Date;
  status?: 'pending' | 'approved' | 'rejected';
  approvedBy?: string;
}

// Collection reference
const FINANCIAL_RECORDS_COLLECTION = 'financial_records';

// Categories for financial records
export const INCOME_CATEGORIES = [
  'Dana BOS',
  'SPP',
  'Donasi',
  'Hibah',
  'Lainnya',
];

export const EXPENSE_CATEGORIES = [
  'Gaji',
  'Operasional',
  'Pemeliharaan',
  'Pengadaan',
  'Kegiatan',
  'Lainnya',
];

/**
 * Get all financial records
 */
export async function getAllFinancialRecords(): Promise<FinancialRecord[]> {
  try {
    const recordsRef = collection(secureDb, FINANCIAL_RECORDS_COLLECTION);
    const q = query(recordsRef, orderBy('date', 'desc'));
    
    const snapshot = await getDocs(q);
    
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      date: doc.data().date?.toDate() || new Date(),
      createdAt: doc.data().createdAt?.toDate() || new Date(),
      updatedAt: doc.data().updatedAt?.toDate() || new Date(),
    })) as FinancialRecord[];
  } catch (error) {
    console.error('Error fetching financial records:', error);
    return [];
  }
}

/**
 * Get financial records by type
 */
export async function getRecordsByType(type: RecordType): Promise<FinancialRecord[]> {
  try {
    const recordsRef = collection(secureDb, FINANCIAL_RECORDS_COLLECTION);
    const q = query(
      recordsRef,
      where('type', '==', type),
      orderBy('date', 'desc')
    );
    
    const snapshot = await getDocs(q);
    
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      date: doc.data().date?.toDate() || new Date(),
      createdAt: doc.data().createdAt?.toDate() || new Date(),
      updatedAt: doc.data().updatedAt?.toDate() || new Date(),
    })) as FinancialRecord[];
  } catch (error) {
    console.error('Error fetching records by type:', error);
    return [];
  }
}

/**
 * Get financial record by ID
 */
export async function getFinancialRecordById(recordId: string): Promise<FinancialRecord | null> {
  try {
    const recordRef = doc(secureDb, FINANCIAL_RECORDS_COLLECTION, recordId);
    const snapshot = await getDoc(recordRef);
    
    if (!snapshot.exists()) {
      return null;
    }
    
    const data = snapshot.data();
    return {
      id: snapshot.id,
      ...data,
      date: data.date?.toDate() || new Date(),
      createdAt: data.createdAt?.toDate() || new Date(),
      updatedAt: data.updatedAt?.toDate() || new Date(),
    } as FinancialRecord;
  } catch (error) {
    console.error('Error fetching financial record:', error);
    return null;
  }
}

/**
 * Upload proof document
 */
async function uploadProof(file: File, recordId: string): Promise<string> {
  const fileExtension = file.name.split('.').pop();
  const fileName = `financial_proofs/${recordId}/proof.${fileExtension}`;
  const storageRef = ref(secureStorage, fileName);
  
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}

/**
 * Create financial record
 */
export async function createFinancialRecord(
  input: CreateFinancialRecordInput
): Promise<FinancialRecord | null> {
  try {
    const now = new Date();
    
    const recordsRef = collection(secureDb, FINANCIAL_RECORDS_COLLECTION);
    const docRef = await addDoc(recordsRef, {
      title: input.title,
      description: input.description,
      amount: input.amount,
      type: input.type,
      category: input.category,
      proofUrl: '',
      date: Timestamp.fromDate(input.date),
      createdBy: input.createdBy,
      status: 'pending',
      createdAt: Timestamp.fromDate(now),
      updatedAt: Timestamp.fromDate(now),
    });
    
    let proofUrl = '';
    if (input.proof) {
      proofUrl = await uploadProof(input.proof, docRef.id);
      await updateDoc(docRef, { proofUrl });
    }
    
    return {
      id: docRef.id,
      title: input.title,
      description: input.description,
      amount: input.amount,
      type: input.type,
      category: input.category,
      proofUrl: proofUrl || undefined,
      date: input.date,
      createdBy: input.createdBy,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    };
  } catch (error) {
    console.error('Error creating financial record:', error);
    return null;
  }
}

/**
 * Update financial record
 */
export async function updateFinancialRecord(
  recordId: string,
  input: UpdateFinancialRecordInput
): Promise<boolean> {
  try {
    const recordRef = doc(secureDb, FINANCIAL_RECORDS_COLLECTION, recordId);
    
    const updateData: Record<string, unknown> = {
      updatedAt: Timestamp.fromDate(new Date()),
    };
    
    if (input.title !== undefined) updateData.title = input.title;
    if (input.description !== undefined) updateData.description = input.description;
    if (input.amount !== undefined) updateData.amount = input.amount;
    if (input.type !== undefined) updateData.type = input.type;
    if (input.category !== undefined) updateData.category = input.category;
    if (input.date !== undefined) updateData.date = Timestamp.fromDate(input.date);
    if (input.status !== undefined) updateData.status = input.status;
    if (input.approvedBy !== undefined) updateData.approvedBy = input.approvedBy;
    
    if (input.proof) {
      const proofUrl = await uploadProof(input.proof, recordId);
      updateData.proofUrl = proofUrl;
    }
    
    await updateDoc(recordRef, updateData);
    return true;
  } catch (error) {
    console.error('Error updating financial record:', error);
    return false;
  }
}

/**
 * Delete financial record
 */
export async function deleteFinancialRecord(recordId: string): Promise<boolean> {
  try {
    const recordRef = doc(secureDb, FINANCIAL_RECORDS_COLLECTION, recordId);
    
    try {
      const proofRef = ref(secureStorage, `financial_proofs/${recordId}`);
      await deleteObject(proofRef);
    } catch {
      // Proof might not exist
    }
    
    await deleteDoc(recordRef);
    return true;
  } catch (error) {
    console.error('Error deleting financial record:', error);
    return false;
  }
}

/**
 * Get financial summary
 */
export async function getFinancialSummary(): Promise<{
  totalIncome: number;
  totalExpense: number;
  balance: number;
  pendingCount: number;
}> {
  try {
    const records = await getAllFinancialRecords();
    
    const approvedRecords = records.filter((r) => r.status === 'approved');
    
    const totalIncome = approvedRecords
      .filter((r) => r.type === 'income')
      .reduce((sum, r) => sum + r.amount, 0);
    
    const totalExpense = approvedRecords
      .filter((r) => r.type === 'expense')
      .reduce((sum, r) => sum + r.amount, 0);
    
    const pendingCount = records.filter((r) => r.status === 'pending').length;
    
    return {
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense,
      pendingCount,
    };
  } catch (error) {
    console.error('Error calculating financial summary:', error);
    return {
      totalIncome: 0,
      totalExpense: 0,
      balance: 0,
      pendingCount: 0,
    };
  }
}
