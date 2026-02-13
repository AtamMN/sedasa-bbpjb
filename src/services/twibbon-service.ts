/**
 * Twibbon Campaign Service
 * Handles all twibbon campaign operations using Firebase Realtime Database
 * Images are stored as Base64 strings with max 2MB size limit
 */

import { publicRTDB } from '@/lib/firebase/config-public';
import {
  ref,
  get,
  set,
  update,
  remove,
  query,
  orderByChild,
  equalTo,
  push,
} from 'firebase/database';

// Constants
const CAMPAIGNS_PATH = 'campaigns';
const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024; // 2MB
const MAX_IMAGE_SIZE_MB = 2;

// Types
export interface TwibbonCampaign {
  id: string;
  slug: string;
  title: string;
  description: string;
  frameData: string; // Base64 encoded image
  isActive: boolean;
  createdBy: string;
  createdAt: number; // Unix timestamp
  updatedAt: number; // Unix timestamp
}

export interface CreateCampaignInput {
  slug: string;
  title: string;
  description: string;
  frameData: string; // Base64 encoded image
  createdBy: string;
}

export interface UpdateCampaignInput {
  title?: string;
  description?: string;
  frameData?: string; // Base64 encoded image
  isActive?: boolean;
}

/**
 * Generate URL-safe slug from title
 */
export function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

/**
 * Validate image size (max 2MB)
 */
export function validateImageSize(base64String: string): { valid: boolean; sizeKB: number } {
  // Remove data URL prefix if present
  const base64Data = base64String.split(',')[1] || base64String;
  
  // Calculate actual byte size (Base64 encodes 3 bytes into 4 chars)
  const sizeBytes = (base64Data.length * 3) / 4;
  const sizeKB = Math.round(sizeBytes / 1024);
  
  return {
    valid: sizeBytes <= MAX_IMAGE_SIZE_BYTES,
    sizeKB,
  };
}

/**
 * Convert File to Base64 string
 */
export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Check if slug already exists
 */
export async function isSlugAvailable(slug: string): Promise<boolean> {
  try {
    const campaignsRef = ref(publicRTDB, CAMPAIGNS_PATH);
    const slugQuery = query(campaignsRef, orderByChild('slug'), equalTo(slug));
    const snapshot = await get(slugQuery);
    return !snapshot.exists();
  } catch (error) {
    console.error('Error checking slug availability:', error);
    return false;
  }
}

/**
 * Get all active campaigns (for public display)
 */
export async function getActiveCampaigns(): Promise<TwibbonCampaign[]> {
  try {
    const campaignsRef = ref(publicRTDB, CAMPAIGNS_PATH);
    const activeQuery = query(campaignsRef, orderByChild('isActive'), equalTo(true));
    const snapshot = await get(activeQuery);
    
    if (!snapshot.exists()) {
      return [];
    }
    
    const campaigns: TwibbonCampaign[] = [];
    snapshot.forEach((child) => {
      campaigns.push({
        id: child.key!,
        ...child.val(),
      });
    });
    
    // Sort by createdAt descending
    return campaigns.sort((a, b) => b.createdAt - a.createdAt);
  } catch (error) {
    console.error('Error fetching active campaigns:', error);
    return [];
  }
}

/**
 * Get all campaigns (for admin dashboard)
 */
export async function getAllCampaigns(): Promise<TwibbonCampaign[]> {
  try {
    const campaignsRef = ref(publicRTDB, CAMPAIGNS_PATH);
    const snapshot = await get(campaignsRef);
    
    if (!snapshot.exists()) {
      return [];
    }
    
    const campaigns: TwibbonCampaign[] = [];
    snapshot.forEach((child) => {
      campaigns.push({
        id: child.key!,
        ...child.val(),
      });
    });
    
    // Sort by createdAt descending
    return campaigns.sort((a, b) => b.createdAt - a.createdAt);
  } catch (error) {
    console.error('Error fetching all campaigns:', error);
    return [];
  }
}

/**
 * Get campaign by ID
 */
export async function getCampaignById(id: string): Promise<TwibbonCampaign | null> {
  try {
    const campaignRef = ref(publicRTDB, `${CAMPAIGNS_PATH}/${id}`);
    const snapshot = await get(campaignRef);
    
    if (!snapshot.exists()) {
      return null;
    }
    
    return {
      id: snapshot.key!,
      ...snapshot.val(),
    };
  } catch (error) {
    console.error('Error fetching campaign by ID:', error);
    return null;
  }
}

/**
 * Get campaign by slug (for public twibbon generator)
 */
export async function getCampaignBySlug(slug: string): Promise<TwibbonCampaign | null> {
  try {
    const campaignsRef = ref(publicRTDB, CAMPAIGNS_PATH);
    const slugQuery = query(campaignsRef, orderByChild('slug'), equalTo(slug));
    const snapshot = await get(slugQuery);
    
    if (!snapshot.exists()) {
      return null;
    }
    
    let campaign: TwibbonCampaign | null = null;
    snapshot.forEach((child) => {
      campaign = {
        id: child.key!,
        ...child.val(),
      };
    });
    
    return campaign;
  } catch (error) {
    console.error('Error fetching campaign by slug:', error);
    return null;
  }
}

/**
 * Create a new campaign
 */
export async function createCampaign(input: CreateCampaignInput): Promise<TwibbonCampaign | null> {
  try {
    // Validate slug availability
    const slugAvailable = await isSlugAvailable(input.slug);
    if (!slugAvailable) {
      throw new Error('Slug sudah digunakan');
    }
    
    // Validate image size
    const { valid, sizeKB } = validateImageSize(input.frameData);
    if (!valid) {
      throw new Error(`Ukuran gambar terlalu besar (${sizeKB}KB). Maksimal ${MAX_IMAGE_SIZE_MB}MB`);
    }
    
    const now = Date.now();
    const campaignsRef = ref(publicRTDB, CAMPAIGNS_PATH);
    const newCampaignRef = push(campaignsRef);
    
    const campaignData = {
      slug: input.slug,
      title: input.title,
      description: input.description,
      frameData: input.frameData,
      isActive: true,
      createdBy: input.createdBy,
      createdAt: now,
      updatedAt: now,
    };
    
    await set(newCampaignRef, campaignData);
    
    return {
      id: newCampaignRef.key!,
      ...campaignData,
    };
  } catch (error) {
    console.error('Error creating campaign:', error);
    throw error;
  }
}

/**
 * Update a campaign
 */
export async function updateCampaign(
  campaignId: string,
  input: UpdateCampaignInput
): Promise<boolean> {
  try {
    // Validate image size if updating frame
    if (input.frameData) {
      const { valid, sizeKB } = validateImageSize(input.frameData);
      if (!valid) {
        throw new Error(`Ukuran gambar terlalu besar (${sizeKB}KB). Maksimal ${MAX_IMAGE_SIZE_MB}MB`);
      }
    }
    
    const campaignRef = ref(publicRTDB, `${CAMPAIGNS_PATH}/${campaignId}`);
    
    const updateData: Record<string, unknown> = {
      updatedAt: Date.now(),
    };
    
    if (input.title !== undefined) updateData.title = input.title;
    if (input.description !== undefined) updateData.description = input.description;
    if (input.frameData !== undefined) updateData.frameData = input.frameData;
    if (input.isActive !== undefined) updateData.isActive = input.isActive;
    
    await update(campaignRef, updateData);
    return true;
  } catch (error) {
    console.error('Error updating campaign:', error);
    throw error;
  }
}

/**
 * Toggle campaign active status
 */
export async function toggleCampaignStatus(campaignId: string, isActive: boolean): Promise<boolean> {
  try {
    const campaignRef = ref(publicRTDB, `${CAMPAIGNS_PATH}/${campaignId}`);
    await update(campaignRef, {
      isActive,
      updatedAt: Date.now(),
    });
    return true;
  } catch (error) {
    console.error('Error toggling campaign status:', error);
    return false;
  }
}

/**
 * Delete a campaign
 */
export async function deleteCampaign(campaignId: string): Promise<boolean> {
  try {
    const campaignRef = ref(publicRTDB, `${CAMPAIGNS_PATH}/${campaignId}`);
    await remove(campaignRef);
    return true;
  } catch (error) {
    console.error('Error deleting campaign:', error);
    return false;
  }
}

/**
 * Get max image size in MB
 */
export function getMaxImageSizeMB(): number {
  return MAX_IMAGE_SIZE_MB;
}
