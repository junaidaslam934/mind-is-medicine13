import { firestore } from "@/lib/firebase";
import { 
  collection, 
  getDocs, 
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
  serverTimestamp
} from "firebase/firestore";

export interface ExploreSubcategory {
  id?: string;
  title: string;
  description: string;
  categoryId: string; // ID of the parent category
  sortOrder: number; // For custom ordering
  createdAt?: any;
  updatedAt?: any;
}

const COLLECTION_NAME = "newSubCategories";

// Get all subcategories
export const getExploreSubcategories = async (): Promise<ExploreSubcategory[]> => {
  try {
    const querySnapshot = await getDocs(collection(firestore, COLLECTION_NAME));
    const subcategories: ExploreSubcategory[] = [];
    
    querySnapshot.forEach((doc) => {
      subcategories.push({
        id: doc.id,
        ...doc.data()
      } as ExploreSubcategory);
    });
    
    // Sort in memory: by sortOrder (asc), then by createdAt (desc)
    subcategories.sort((a, b) => {
      const orderA = a.sortOrder ?? 999999;
      const orderB = b.sortOrder ?? 999999;
      
      if (orderA !== orderB) {
        return orderA - orderB;
      }
      
      // If sortOrder is the same, sort by createdAt (newest first)
      const dateA = a.createdAt?.toMillis?.() ?? 0;
      const dateB = b.createdAt?.toMillis?.() ?? 0;
      return dateB - dateA;
    });
    
    console.log("Loaded subcategories:", subcategories);
    return subcategories;
  } catch (error) {
    console.error("Error fetching subcategories:", error);
    throw error;
  }
};

// Get subcategories by category ID
export const getSubcategoriesByCategoryId = async (categoryId: string): Promise<ExploreSubcategory[]> => {
  try {
    const q = query(collection(firestore, COLLECTION_NAME), where("categoryId", "==", categoryId));
    const querySnapshot = await getDocs(q);
    const subcategories: ExploreSubcategory[] = [];
    
    querySnapshot.forEach((doc) => {
      subcategories.push({
        id: doc.id,
        ...doc.data()
      } as ExploreSubcategory);
    });
    
    // Sort by sortOrder
    subcategories.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
    
    return subcategories;
  } catch (error) {
    console.error("Error fetching subcategories by category:", error);
    throw error;
  }
};

// Add a new subcategory
export const addExploreSubcategory = async (subcategory: Omit<ExploreSubcategory, 'id'>): Promise<string> => {
  try {
    const docRef = await addDoc(collection(firestore, COLLECTION_NAME), {
      title: subcategory.title,
      description: subcategory.description,
      categoryId: subcategory.categoryId,
      sortOrder: subcategory.sortOrder || 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    
    console.log("Added subcategory with ID:", docRef.id);
    return docRef.id;
  } catch (error) {
    console.error("Error adding subcategory:", error);
    throw error;
  }
};

// Update an existing subcategory
export const updateExploreSubcategory = async (id: string, updates: Partial<ExploreSubcategory>): Promise<void> => {
  try {
    const docRef = doc(firestore, COLLECTION_NAME, id);
    const updateData: any = {
      updatedAt: serverTimestamp()
    };
    
    if (updates.title !== undefined) updateData.title = updates.title;
    if (updates.description !== undefined) updateData.description = updates.description;
    if (updates.categoryId !== undefined) updateData.categoryId = updates.categoryId;
    if (updates.sortOrder !== undefined) updateData.sortOrder = updates.sortOrder;
    
    await updateDoc(docRef, updateData);
    
    console.log("Updated subcategory:", id);
  } catch (error) {
    console.error("Error updating subcategory:", error);
    throw error;
  }
};

// Delete a subcategory
export const deleteExploreSubcategory = async (id: string): Promise<void> => {
  try {
    const docRef = doc(firestore, COLLECTION_NAME, id);
    await deleteDoc(docRef);
    
    console.log("Deleted subcategory:", id);
  } catch (error) {
    console.error("Error deleting subcategory:", error);
    throw error;
  }
};
