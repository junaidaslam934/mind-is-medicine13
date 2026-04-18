import { firestore } from "@/lib/firebase";
import { 
  collection, 
  getDocs, 
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  query,
  orderBy
} from "firebase/firestore";

export interface ExploreCategory {
  id?: string;
  title: string;
  description: string;
  illustration: string;
  isSubscriptionRequired: boolean;
  isPublished: boolean;
  sortOrder: number;
  subcategories?: Array<{ name: string; note?: string }>;
  createdAt?: any;
  updatedAt?: any;
}

const COLLECTION_NAME = "newCategories";

// Get all explore categories
export const getExploreCategories = async (): Promise<ExploreCategory[]> => {
  try {
    const querySnapshot = await getDocs(collection(firestore, COLLECTION_NAME));
    const categories: ExploreCategory[] = [];
    
    querySnapshot.forEach((doc) => {
      categories.push({
        id: doc.id,
        ...doc.data()
      } as ExploreCategory);
    });
    
    // Sort by createdAt (newest first)
    categories.sort((a, b) => {
      const dateA = a.createdAt?.toMillis?.() ?? 0;
      const dateB = b.createdAt?.toMillis?.() ?? 0;
      return dateB - dateA;
    });
    
    console.log("Loaded explore categories:", categories);
    return categories;
  } catch (error) {
    console.error("Error fetching explore categories:", error);
    throw error;
  }
};

// Add a new explore category
export const addExploreCategory = async (category: Omit<ExploreCategory, 'id'>): Promise<string> => {
  try {
    const docRef = await addDoc(collection(firestore, COLLECTION_NAME), {
      title: category.title,
      description: category.description,
      illustration: category.illustration,
      isSubscriptionRequired: category.isSubscriptionRequired,
      isPublished: category.isPublished ?? true, // Default to published
      sortOrder: category.sortOrder,
      subcategories: [], // Empty array, will be updated from subcategories page
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    
    console.log("Added explore category with ID:", docRef.id);
    return docRef.id;
  } catch (error) {
    console.error("Error adding explore category:", error);
    throw error;
  }
};

// Update an existing explore category
export const updateExploreCategory = async (id: string, updates: Partial<ExploreCategory>): Promise<void> => {
  try {
    const docRef = doc(firestore, COLLECTION_NAME, id);
    const updateData: any = {
      updatedAt: serverTimestamp()
    };
    
    if (updates.title) updateData.title = updates.title;
    if (updates.description) updateData.description = updates.description;
    if (updates.illustration !== undefined) updateData.illustration = updates.illustration;
    if (updates.isSubscriptionRequired !== undefined) updateData.isSubscriptionRequired = updates.isSubscriptionRequired;
    if (updates.isPublished !== undefined) updateData.isPublished = updates.isPublished;
    if (updates.sortOrder !== undefined) updateData.sortOrder = updates.sortOrder;
    if (updates.subcategories !== undefined) updateData.subcategories = updates.subcategories;
    
    await updateDoc(docRef, updateData);
    
    console.log("Updated explore category:", id);
  } catch (error) {
    console.error("Error updating explore category:", error);
    throw error;
  }
};

// Delete an explore category
export const deleteExploreCategory = async (id: string): Promise<void> => {
  try {
    const docRef = doc(firestore, COLLECTION_NAME, id);
    await deleteDoc(docRef);
    
    console.log("Deleted explore category:", id);
  } catch (error) {
    console.error("Error deleting explore category:", error);
    throw error;
  }
};
