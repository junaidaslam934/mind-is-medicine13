import { firestore } from "@/lib/firebase";
import { 
  collection, 
  getDocs, 
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  Timestamp
} from "firebase/firestore";

export interface WeeklyTheme {
  id?: string;
  title: string;
  description: string;
  Startdate: string;
  Enddate: string;
  weeklyThemes?: { [key: string]: string }; // e.g., { "week1": "Mindfulness", "week2": "Gratitude" }
  weeklyDates?: { [key: string]: { startDate: string; endDate: string } }; // e.g., { "week1": { startDate: "2025-01-01", endDate: "2025-01-07" } }
  dailyMorningThemes?: { [key: string]: { [key: string]: string } }; // e.g., { "week1": { "day1": "Morning Theme", "day2": "..." } }
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

const COLLECTION_NAME = "weeklytheme";

// Get all weekly themes
export const getWeeklyThemes = async (): Promise<WeeklyTheme[]> => {
  try {
    console.log("📖 Fetching weekly themes from Firebase...");
    const querySnapshot = await getDocs(collection(firestore, COLLECTION_NAME));
    const themes: WeeklyTheme[] = [];
    
    querySnapshot.forEach((doc) => {
      themes.push({
        id: doc.id,
        ...doc.data()
      } as WeeklyTheme);
    });
    
    console.log("✅ Loaded weekly themes:", themes);
    return themes;
  } catch (error) {
    console.error("❌ Error fetching weekly themes:", error);
    throw error;
  }
};

// Add a new weekly theme
export const addWeeklyTheme = async (theme: Omit<WeeklyTheme, 'id'>): Promise<string> => {
  try {
    console.log("💾 Adding weekly theme to Firebase:", theme);
    const docRef = await addDoc(collection(firestore, COLLECTION_NAME), {
      title: theme.title,
      description: theme.description,
      Startdate: theme.Startdate,
      Enddate: theme.Enddate,
      weeklyThemes: theme.weeklyThemes || {},
      weeklyDates: theme.weeklyDates || {},
      dailyMorningThemes: theme.dailyMorningThemes || {},
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    
    console.log("✅ Added weekly theme with ID:", docRef.id);
    return docRef.id;
  } catch (error) {
    console.error("❌ Error adding weekly theme:", error);
    throw error;
  }
};

// Update an existing weekly theme
export const updateWeeklyTheme = async (id: string, updates: Partial<WeeklyTheme>): Promise<void> => {
  try {
    console.log("💾 Updating weekly theme:", id, updates);
    const docRef = doc(firestore, COLLECTION_NAME, id);
    const updateData: any = {
      updatedAt: serverTimestamp()
    };
    
    if (updates.title !== undefined) updateData.title = updates.title;
    if (updates.description !== undefined) updateData.description = updates.description;
    if (updates.Startdate !== undefined) updateData.Startdate = updates.Startdate;
    if (updates.Enddate !== undefined) updateData.Enddate = updates.Enddate;
    if (updates.weeklyThemes !== undefined) updateData.weeklyThemes = updates.weeklyThemes;
    if (updates.weeklyDates !== undefined) updateData.weeklyDates = updates.weeklyDates;
    if (updates.dailyMorningThemes !== undefined) updateData.dailyMorningThemes = updates.dailyMorningThemes;
    
    await updateDoc(docRef, updateData);
    
    console.log("✅ Updated weekly theme:", id);
  } catch (error) {
    console.error("❌ Error updating weekly theme:", error);
    throw error;
  }
};

// Delete a weekly theme
export const deleteWeeklyTheme = async (id: string): Promise<void> => {
  try {
    console.log("🗑️ Deleting weekly theme:", id);
    const docRef = doc(firestore, COLLECTION_NAME, id);
    await deleteDoc(docRef);
    
    console.log("✅ Deleted weekly theme:", id);
  } catch (error) {
    console.error("❌ Error deleting weekly theme:", error);
    throw error;
  }
};

// Get active weekly theme for current date
export const getActiveWeeklyTheme = async (): Promise<WeeklyTheme | null> => {
  try {
    console.log("🔍 Finding active weekly theme for current date...");
    const themes = await getWeeklyThemes();
    const today = new Date().toISOString().split('T')[0];
    
    const activeTheme = themes.find(theme => {
      return theme.Startdate <= today && theme.Enddate >= today;
    });
    
    if (activeTheme) {
      console.log("✅ Found active weekly theme:", activeTheme);
    } else {
      console.log("ℹ️ No active weekly theme found for today");
    }
    
    return activeTheme || null;
  } catch (error) {
    console.error("❌ Error finding active weekly theme:", error);
    throw error;
  }
};

// Get current week's theme based on today's date
export const getCurrentWeekTheme = async (): Promise<string | null> => {
  try {
    console.log("🔍 Finding current week's theme...");
    const activeTheme = await getActiveWeeklyTheme();
    
    if (!activeTheme || !activeTheme.weeklyThemes) {
      console.log("ℹ️ No active theme or weekly themes found");
      return null;
    }
    
    // Calculate which week we're in
    const today = new Date();
    const startDate = new Date(activeTheme.Startdate);
    const daysDiff = Math.floor((today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    const currentWeekNumber = Math.floor(daysDiff / 7) + 1;
    
    const weekKey = `week${currentWeekNumber}`;
    const currentWeekTheme = activeTheme.weeklyThemes[weekKey];
    
    if (currentWeekTheme) {
      console.log(`✅ Current week theme (Week ${currentWeekNumber}):`, currentWeekTheme);
    } else {
      console.log(`ℹ️ No theme found for week ${currentWeekNumber}`);
    }
    
    return currentWeekTheme || null;
  } catch (error) {
    console.error("❌ Error finding current week theme:", error);
    throw error;
  }
};

// Get current active day number in the program (1-based)
export const getActiveDayNumber = async (): Promise<{ dayNumber: number; weekNumber: number; dayInWeek: number } | null> => {
  try {
    console.log("🔍 Calculating active day number...");
    const activeTheme = await getActiveWeeklyTheme();
    
    if (!activeTheme) {
      console.log("ℹ️ No active theme found");
      return null;
    }
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const startDate = new Date(activeTheme.Startdate);
    startDate.setHours(0, 0, 0, 0);
    
    // Calculate days since program start (0-based)
    const daysDiff = Math.floor((today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    
    // Calculate day number (1-based), week number (1-based), and day in week (1-7)
    const dayNumber = daysDiff + 1;
    const weekNumber = Math.floor(daysDiff / 7) + 1;
    const dayInWeek = (daysDiff % 7) + 1;
    
    console.log(`✅ Active day: Day ${dayNumber} (Week ${weekNumber}, Day ${dayInWeek} of week)`);
    
    return { dayNumber, weekNumber, dayInWeek };
  } catch (error) {
    console.error("❌ Error calculating active day:", error);
    throw error;
  }
};

// Calculate day info for a specific date within the active program
export const getDayInfoForDate = async (targetDate: string): Promise<{ dayNumber: number; weekNumber: number; dayInWeek: number; dateString: string } | null> => {
  try {
    const activeTheme = await getActiveWeeklyTheme();
    
    if (!activeTheme) {
      console.log("ℹ️ No active theme found");
      return null;
    }
    
    const target = new Date(targetDate);
    target.setHours(0, 0, 0, 0);
    
    const startDate = new Date(activeTheme.Startdate);
    startDate.setHours(0, 0, 0, 0);
    
    const endDate = new Date(activeTheme.Enddate);
    endDate.setHours(0, 0, 0, 0);
    
    // Check if target date is within program range
    if (target < startDate || target > endDate) {
      console.log("⚠️ Target date is outside program range");
      return null;
    }
    
    // Calculate days since program start (0-based)
    const daysDiff = Math.floor((target.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    
    // Calculate day number (1-based), week number (1-based), and day in week (1-7)
    const dayNumber = daysDiff + 1;
    const weekNumber = Math.floor(daysDiff / 7) + 1;
    const dayInWeek = (daysDiff % 7) + 1;
    
    return { dayNumber, weekNumber, dayInWeek, dateString: targetDate };
  } catch (error) {
    console.error("❌ Error calculating day info:", error);
    throw error;
  }
};
