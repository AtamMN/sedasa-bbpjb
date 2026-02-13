/**
 * Event Service
 * Handles all event-related operations using Public Firebase
 */

import { publicDb, publicStorage } from '@/lib/firebase/config-public';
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
export interface Event {
  id: string;
  title: string;
  description: string;
  date: Date;
  location: string;
  thumbnailUrl: string;
  isActive: boolean;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateEventInput {
  title: string;
  description: string;
  date: Date;
  location: string;
  thumbnail: File;
  createdBy: string;
}

export interface UpdateEventInput {
  title?: string;
  description?: string;
  date?: Date;
  location?: string;
  thumbnail?: File;
  isActive?: boolean;
}

// Collection reference
const EVENTS_COLLECTION = 'events';

/**
 * Get all active events for public display
 */
export async function getActiveEvents(): Promise<Event[]> {
  try {
    const eventsRef = collection(publicDb, EVENTS_COLLECTION);
    const q = query(
      eventsRef,
      where('isActive', '==', true),
      orderBy('date', 'desc')
    );
    
    const snapshot = await getDocs(q);
    
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      date: doc.data().date?.toDate() || new Date(),
      createdAt: doc.data().createdAt?.toDate() || new Date(),
      updatedAt: doc.data().updatedAt?.toDate() || new Date(),
    })) as Event[];
  } catch (error) {
    console.error('Error fetching active events:', error);
    return [];
  }
}

/**
 * Get all events (for admin dashboard)
 */
export async function getAllEvents(): Promise<Event[]> {
  try {
    const eventsRef = collection(publicDb, EVENTS_COLLECTION);
    const q = query(eventsRef, orderBy('createdAt', 'desc'));
    
    const snapshot = await getDocs(q);
    
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      date: doc.data().date?.toDate() || new Date(),
      createdAt: doc.data().createdAt?.toDate() || new Date(),
      updatedAt: doc.data().updatedAt?.toDate() || new Date(),
    })) as Event[];
  } catch (error) {
    console.error('Error fetching all events:', error);
    return [];
  }
}

/**
 * Get single event by ID
 */
export async function getEventById(eventId: string): Promise<Event | null> {
  try {
    const eventRef = doc(publicDb, EVENTS_COLLECTION, eventId);
    const snapshot = await getDoc(eventRef);
    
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
    } as Event;
  } catch (error) {
    console.error('Error fetching event:', error);
    return null;
  }
}

/**
 * Upload thumbnail to Firebase Storage
 */
async function uploadThumbnail(file: File, eventId: string): Promise<string> {
  const fileExtension = file.name.split('.').pop();
  const fileName = `events/${eventId}/thumbnail.${fileExtension}`;
  const storageRef = ref(publicStorage, fileName);
  
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}

/**
 * Create a new event
 */
export async function createEvent(input: CreateEventInput): Promise<Event | null> {
  try {
    const now = new Date();
    
    // Create document first to get ID
    const eventsRef = collection(publicDb, EVENTS_COLLECTION);
    const docRef = await addDoc(eventsRef, {
      title: input.title,
      description: input.description,
      date: Timestamp.fromDate(input.date),
      location: input.location,
      thumbnailUrl: '', // Will update after upload
      isActive: true,
      createdBy: input.createdBy,
      createdAt: Timestamp.fromDate(now),
      updatedAt: Timestamp.fromDate(now),
    });
    
    // Upload thumbnail with event ID
    const thumbnailUrl = await uploadThumbnail(input.thumbnail, docRef.id);
    
    // Update document with thumbnail URL
    await updateDoc(docRef, { thumbnailUrl });
    
    return {
      id: docRef.id,
      title: input.title,
      description: input.description,
      date: input.date,
      location: input.location,
      thumbnailUrl,
      isActive: true,
      createdBy: input.createdBy,
      createdAt: now,
      updatedAt: now,
    };
  } catch (error) {
    console.error('Error creating event:', error);
    return null;
  }
}

/**
 * Update an existing event
 */
export async function updateEvent(
  eventId: string,
  input: UpdateEventInput
): Promise<boolean> {
  try {
    const eventRef = doc(publicDb, EVENTS_COLLECTION, eventId);
    
    const updateData: Record<string, unknown> = {
      updatedAt: Timestamp.fromDate(new Date()),
    };
    
    if (input.title !== undefined) updateData.title = input.title;
    if (input.description !== undefined) updateData.description = input.description;
    if (input.date !== undefined) updateData.date = Timestamp.fromDate(input.date);
    if (input.location !== undefined) updateData.location = input.location;
    if (input.isActive !== undefined) updateData.isActive = input.isActive;
    
    // Handle thumbnail update
    if (input.thumbnail) {
      const thumbnailUrl = await uploadThumbnail(input.thumbnail, eventId);
      updateData.thumbnailUrl = thumbnailUrl;
    }
    
    await updateDoc(eventRef, updateData);
    return true;
  } catch (error) {
    console.error('Error updating event:', error);
    return false;
  }
}

/**
 * Delete an event
 */
export async function deleteEvent(eventId: string): Promise<boolean> {
  try {
    const eventRef = doc(publicDb, EVENTS_COLLECTION, eventId);
    
    // Try to delete thumbnail from storage
    try {
      const thumbnailRef = ref(publicStorage, `events/${eventId}/thumbnail`);
      await deleteObject(thumbnailRef);
    } catch {
      // Thumbnail might not exist, continue
    }
    
    await deleteDoc(eventRef);
    return true;
  } catch (error) {
    console.error('Error deleting event:', error);
    return false;
  }
}
