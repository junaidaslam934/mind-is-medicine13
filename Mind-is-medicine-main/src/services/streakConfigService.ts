 import { firestore } from "@/lib/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";

export interface StreakConfig {
  streakCount: number;
  streakMessages: {
    [day: string]: string;
  };
}

const COLLECTION_NAME = "streakConfig";
const DOCUMENT_ID = "config";

// Get streak configuration
export const getStreakConfig = async (): Promise<StreakConfig> => {
  try {
    console.log(`📖 Reading from Firestore: ${COLLECTION_NAME}/${DOCUMENT_ID}`);
    const docRef = doc(firestore, COLLECTION_NAME, DOCUMENT_ID);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      const data = docSnap.data() as StreakConfig;
      console.log("✅ Loaded streak config from database:", data);
      return data;
    } else {
      // Create default configuration in database
      const defaultConfig: StreakConfig = {
        streakCount: 1,
        streakMessages: {
          "1": "Great start!",
          "2": "You're doing amazing!",
          "7": "1 week completed!",
          "30": "30 days of dedication!",
          "45": "Keep Going, Day 45 Complete!"
        }
      };
      
      console.log("📝 No config found, creating default in database...");
      // Save default config to database
      await setDoc(docRef, defaultConfig);
      console.log("✅ Created default streak config in database:", defaultConfig);
      return defaultConfig;
    }
  } catch (error) {
    console.error("❌ Error fetching streak config:", error);
    throw error;
  }
};

// Update streak configuration
export const updateStreakConfig = async (config: StreakConfig): Promise<void> => {
  try {
    console.log(`💾 Saving to Firestore: ${COLLECTION_NAME}/${DOCUMENT_ID}`, config);
    const docRef = doc(firestore, COLLECTION_NAME, DOCUMENT_ID);
    await setDoc(docRef, {
      streakCount: config.streakCount,
      streakMessages: config.streakMessages
    });
    
    console.log("✅ Successfully saved streak config to database");
  } catch (error) {
    console.error("❌ Error updating streak config:", error);
    throw error;
  }
};
