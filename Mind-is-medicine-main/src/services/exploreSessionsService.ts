import { firestore } from "@/lib/firebase";
import { 
  collection, 
  getDocs, 
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  serverTimestamp
} from "firebase/firestore";

export interface ExploreMedia {
  id?: string;
  title: string;
  url: string;
  type: "audio" | "video" | "text";
  duration: number; // Duration in seconds
  thumbnail?: string;
  sortOrder: number;
  sessionId?: string; // Reference back to session
  fileSize?: number | null;
  createdAt?: any;
  updatedAt?: any;
}

export interface ExploreSession {
  id?: string;
  title: string;
  description: string;
  categoryId: string; // Category ID from newCategories collection
  subCategoryId: string; // Subcategory ID (categoryId_index format)
  mediaIds: string[]; // Array of media IDs from newMedia collection
  logo?: string; // Session logo/icon
  illustration?: string; // Background illustration image
  isLocked: boolean; // Whether session requires subscription
  isPublished: boolean; // Whether session is published/visible
  sortOrder: number;
  createdAt?: any;
  updatedAt?: any;
}

const SESSIONS_COLLECTION = "newSessions";
const MEDIA_COLLECTION = "newMedia";

// Get all sessions
export const getExploreSessions = async (): Promise<ExploreSession[]> => {
  try {
    const querySnapshot = await getDocs(collection(firestore, SESSIONS_COLLECTION));
    const sessions: ExploreSession[] = [];
    
    querySnapshot.forEach((doc) => {
      sessions.push({
        id: doc.id,
        ...doc.data()
      } as ExploreSession);
    });
    
    // Sort by createdAt (newest first)
    sessions.sort((a, b) => {
      const dateA = a.createdAt?.toMillis?.() ?? 0;
      const dateB = b.createdAt?.toMillis?.() ?? 0;
      return dateB - dateA;
    });
    
    console.log("Loaded sessions:", sessions);
    return sessions;
  } catch (error) {
    console.error("Error fetching sessions:", error);
    throw error;
  }
};

// Add a new session
export const addExploreSession = async (session: Omit<ExploreSession, 'id'>): Promise<string> => {
  try {
    const docRef = await addDoc(collection(firestore, SESSIONS_COLLECTION), {
      title: session.title,
      description: session.description,
      categoryId: session.categoryId,
      subCategoryId: session.subCategoryId || "",
      mediaIds: session.mediaIds || [],
      logo: session.logo || "",
      illustration: session.illustration || "",
      isLocked: session.isLocked ?? false,
      isPublished: session.isPublished ?? true,
      sortOrder: session.sortOrder || 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    
    console.log("Added session with ID:", docRef.id);
    return docRef.id;
  } catch (error) {
    console.error("Error adding session:", error);
    throw error;
  }
};

// Update an existing session
export const updateExploreSession = async (id: string, updates: Partial<ExploreSession>): Promise<void> => {
  try {
    const docRef = doc(firestore, SESSIONS_COLLECTION, id);
    const updateData: any = {
      updatedAt: serverTimestamp()
    };
    
    if (updates.title !== undefined) updateData.title = updates.title;
    if (updates.description !== undefined) updateData.description = updates.description;
    if (updates.categoryId !== undefined) updateData.categoryId = updates.categoryId;
    if (updates.subCategoryId !== undefined) updateData.subCategoryId = updates.subCategoryId;
    if (updates.mediaIds !== undefined) updateData.mediaIds = updates.mediaIds;
    if (updates.logo !== undefined) updateData.logo = updates.logo;
    if (updates.illustration !== undefined) updateData.illustration = updates.illustration;
    if (updates.isLocked !== undefined) updateData.isLocked = updates.isLocked;
    if (updates.isPublished !== undefined) updateData.isPublished = updates.isPublished;
    if (updates.sortOrder !== undefined) updateData.sortOrder = updates.sortOrder;
    
    await updateDoc(docRef, updateData);
    
    console.log("Updated session:", id);
  } catch (error) {
    console.error("Error updating session:", error);
    throw error;
  }
};

// Delete a session
export const deleteExploreSession = async (id: string): Promise<void> => {
  try {
    const docRef = doc(firestore, SESSIONS_COLLECTION, id);
    await deleteDoc(docRef);
    
    console.log("Deleted session:", id);
  } catch (error) {
    console.error("Error deleting session:", error);
    throw error;
  }
};

// Media Management Functions

// Get all media
export const getExploreMedia = async (): Promise<ExploreMedia[]> => {
  try {
    const querySnapshot = await getDocs(collection(firestore, MEDIA_COLLECTION));
    const media: ExploreMedia[] = [];
    
    querySnapshot.forEach((doc) => {
      media.push({
        id: doc.id,
        ...doc.data()
      } as ExploreMedia);
    });
    
    return media;
  } catch (error) {
    console.error("Error fetching media:", error);
    throw error;
  }
};

// Add new media
export const addExploreMedia = async (media: Omit<ExploreMedia, 'id'>): Promise<string> => {
  try {
    const docRef = await addDoc(collection(firestore, MEDIA_COLLECTION), {
      title: media.title,
      url: media.url,
      type: media.type,
      duration: media.duration,
      thumbnail: media.thumbnail || "",
      sortOrder: media.sortOrder || 0,
      sessionId: media.sessionId || "",
      fileSize: media.fileSize || null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    
    console.log("Added media with ID:", docRef.id);
    return docRef.id;
  } catch (error) {
    console.error("Error adding media:", error);
    throw error;
  }
};

// Delete media
export const deleteExploreMedia = async (id: string): Promise<void> => {
  try {
    const docRef = doc(firestore, MEDIA_COLLECTION, id);
    await deleteDoc(docRef);
    
    console.log("Deleted media:", id);
  } catch (error) {
    console.error("Error deleting media:", error);
    throw error;
  }
};
