import { firestore } from "@/lib/firebase";
import { 
  collection, 
  getDocs, 
  addDoc,
  updateDoc,
  deleteDoc,
  doc
} from "firebase/firestore";

export interface SOSOption {
  title: string;
  audioUrl: string;
}

export interface SOSCategory {
  id?: string;
  categoryName: string;
  options: SOSOption[];
  createdAt?: Date;
}

const COLLECTION_NAME = "SosCatogaries";

// Get all SOS categories
export const getSOSCategories = async (): Promise<SOSCategory[]> => {
  try {
    const querySnapshot = await getDocs(collection(firestore, COLLECTION_NAME));
    const categories: SOSCategory[] = [];
    
    querySnapshot.forEach((doc) => {
      categories.push({
        id: doc.id,
        ...doc.data()
      } as SOSCategory);
    });
    
    console.log("Loaded SOS categories:", categories);
    return categories;
  } catch (error) {
    console.error("Error fetching SOS categories:", error);
    throw error;
  }
};

// Add a new SOS category
export const addSOSCategory = async (category: Omit<SOSCategory, 'id'>): Promise<string> => {
  try {
    // Ensure options is a plain array of objects
    const optionsData = (category.options || []).map(opt => ({
      title: opt.title,
      audioUrl: opt.audioUrl
    }));
    
    const docRef = await addDoc(collection(firestore, COLLECTION_NAME), {
      categoryName: category.categoryName,
      options: optionsData,
      createdAt: new Date()
    });
    
    console.log("Added SOS category with ID:", docRef.id);
    console.log("Category data:", { categoryName: category.categoryName, options: optionsData });
    return docRef.id;
  } catch (error) {
    console.error("Error adding SOS category:", error);
    console.error("Category data:", category);
    throw error;
  }
};

// Update an existing SOS category
export const updateSOSCategory = async (id: string, updates: Partial<SOSCategory>): Promise<void> => {
  try {
    const docRef = doc(firestore, COLLECTION_NAME, id);
    
    // Prepare update data
    const updateData: any = {};
    
    if (updates.categoryName) {
      updateData.categoryName = updates.categoryName;
    }
    
    if (updates.options) {
      // Ensure options is a plain array of objects
      updateData.options = updates.options.map(opt => ({
        title: opt.title,
        audioUrl: opt.audioUrl
      }));
    }
    
    await updateDoc(docRef, updateData);
    
    console.log("Updated SOS category:", id);
    console.log("Update data:", updateData);
  } catch (error) {
    console.error("Error updating SOS category:", error);
    console.error("Update data:", updates);
    throw error;
  }
};

// Delete an SOS category
export const deleteSOSCategory = async (id: string): Promise<void> => {
  try {
    const docRef = doc(firestore, COLLECTION_NAME, id);
    await deleteDoc(docRef);
    
    console.log("Deleted SOS category:", id);
  } catch (error) {
    console.error("Error deleting SOS category:", error);
    throw error;
  }
};
