import { firestore, storage } from "@/lib/firebase";
import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  getDocs, 
  query, 
  where, 
  orderBy 
} from "firebase/firestore";
import { 
  ref, 
  uploadBytes, 
  getDownloadURL, 
  deleteObject 
} from "firebase/storage";

export interface DailyRoutineSession {
  id?: string;
  title: string;
  Duration: string; // matches your DB field
  Type: string; // matches your DB field (morning, afternoon, night)
  Media: string; // matches your DB field (filename)
  MediaType?: string; // for UI selection (Audio, Video, Text)
  mediaurl?: string; // Firebase Storage URL
  Associatedtheme: string; // matches your DB field
  weeklyThemeId?: string; // ID of the active weekly theme
  startdate: string; // matches your DB field
  enddate: string; // matches your DB field
  routineDate?: string; // Specific date this routine is for (YYYY-MM-DD)
  programDay?: number; // Day number in the program (1, 2, 3, etc.)
  programWeek?: number; // Week number in the program (1, 2, 3, etc.)
  dayInWeek?: number; // Day within the week (1-7)
  content?: string; // matches your DB field
  routinetime?: string; // for night routine time
  isActive?: boolean;
  order: number; // Required field from frontend
  createdAt?: string;
  updatedAt?: string;
}

const COLLECTION_NAME = "dailyroutine";

// Upload file to Firebase Storage and return the download URL
export const uploadMediaFile = async (file: File, routineType: string): Promise<string> => {
  try {
    console.log("uploadMediaFile called with:", {
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type,
      routineType: routineType
    });
    
    // Validate file
    if (!file) {
      throw new Error("No file provided");
    }
    
    if (file.size === 0) {
      throw new Error("File is empty");
    }
    
    if (file.size > 100 * 1024 * 1024) {
      throw new Error("File is too large (max 100MB)");
    }
    
    // Generate unique filename with timestamp
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `${timestamp}.${file.name.split('.').pop()}`;
    const filePath = `daily-routine/${routineType}/${filename}`;
    
    console.log("Upload path:", filePath);
    
    // Check if storage is initialized
    if (!storage) {
      throw new Error("Firebase Storage is not initialized");
    }
    
    // Create storage reference
    const storageRef = ref(storage, filePath);
    console.log("Storage reference created");
    
    // Upload file
    console.log("Starting upload to Firebase Storage...");
    const snapshot = await uploadBytes(storageRef, file);
    console.log("Upload complete, snapshot:", {
      fullPath: snapshot.ref.fullPath,
      bucket: snapshot.ref.bucket,
      name: snapshot.ref.name
    });
    
    // Get download URL - try multiple times if needed
    console.log("Getting download URL...");
    let downloadURL = "";
    let retries = 3;
    
    while (retries > 0 && !downloadURL) {
      try {
        downloadURL = await getDownloadURL(snapshot.ref);
        console.log("Download URL obtained:", downloadURL);
      } catch (urlError) {
        console.warn(`Failed to get URL, retries left: ${retries - 1}`, urlError);
        retries--;
        if (retries > 0) {
          await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second
        }
      }
    }
    
    if (!downloadURL) {
      // Construct URL manually as fallback
      const bucket = snapshot.ref.bucket;
      const path = encodeURIComponent(snapshot.ref.fullPath);
      downloadURL = `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${path}?alt=media`;
      console.log("Using constructed URL:", downloadURL);
    }
    
    console.log("Final download URL:", downloadURL);
    
    return downloadURL;
  } catch (error) {
    console.error("❌ Error in uploadMediaFile:", error);
    if (error instanceof Error) {
      console.error("Error name:", error.name);
      console.error("Error message:", error.message);
      console.error("Error stack:", error.stack);
    }
    throw error;
  }
};

// Delete file from Firebase Storage
export const deleteMediaFile = async (mediaUrl: string): Promise<void> => {
  try {
    if (mediaUrl && mediaUrl.includes('firebase')) {
      const storageRef = ref(storage, mediaUrl);
      await deleteObject(storageRef);
    }
  } catch (error) {
    console.error("Error deleting file:", error);
    // Don't throw error for file deletion as it's not critical
  }
};

// Get all sessions for a specific routine type (morning, afternoon, night)
export const getDailyRoutineSessions = async (routineType: string): Promise<DailyRoutineSession[]> => {
  try {
    console.log(`Fetching sessions for type: ${routineType}`);
    
    // Simple query first - we'll sort on client side
    const q = query(
      collection(firestore, COLLECTION_NAME),
      where("Type", "==", routineType)
    );
    
    const querySnapshot = await getDocs(q);
    const sessions: DailyRoutineSession[] = [];
    
    console.log(`Found ${querySnapshot.size} documents`);
    
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      console.log(`Document ${doc.id}:`, data);
      
      sessions.push({
        id: doc.id,
        ...data,
        order: data.order || 1 // Default order if not present
      } as DailyRoutineSession);
    });
    
    // Sort by order on client side
    const sortedSessions = sessions.sort((a, b) => (a.order || 1) - (b.order || 1));
    console.log(`Returning ${sortedSessions.length} sorted sessions:`, sortedSessions);
    
    return sortedSessions;
  } catch (error) {
    console.error("Error fetching daily routine sessions:", error);
    throw error;
  }
};

// Add a new session
export const addDailyRoutineSession = async (session: Omit<DailyRoutineSession, 'id'>): Promise<string> => {
  try {
    const dataToSave = {
      ...session,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    console.log("📝 Service saving to Firebase:", {
      weeklyThemeId: dataToSave.weeklyThemeId,
      hasWeeklyThemeId: !!dataToSave.weeklyThemeId,
      title: dataToSave.title
    });
    
    const docRef = await addDoc(collection(firestore, COLLECTION_NAME), dataToSave);
    
    console.log("✅ Session saved with ID:", docRef.id);
    return docRef.id;
  } catch (error) {
    console.error("Error adding daily routine session:", error);
    throw error;
  }
};

// Update an existing session
export const updateDailyRoutineSession = async (id: string, updates: Partial<DailyRoutineSession>): Promise<void> => {
  try {
    const docRef = doc(firestore, COLLECTION_NAME, id);
    await updateDoc(docRef, {
      ...updates,
      updatedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error("Error updating daily routine session:", error);
    throw error;
  }
};

// Delete a session
export const deleteDailyRoutineSession = async (id: string): Promise<void> => {
  try {
    const docRef = doc(firestore, COLLECTION_NAME, id);
    await deleteDoc(docRef);
  } catch (error) {
    console.error("Error deleting daily routine session:", error);
    throw error;
  }
};

// Update session order for reordering
export const updateSessionsOrder = async (sessions: DailyRoutineSession[]): Promise<void> => {
  try {
    const updatePromises = sessions.map((session, index) => {
      if (session.id) {
        return updateDailyRoutineSession(session.id, { order: index + 1 });
      }
      return Promise.resolve();
    });
    
    await Promise.all(updatePromises);
  } catch (error) {
    console.error("Error updating sessions order:", error);
    throw error;
  }
};