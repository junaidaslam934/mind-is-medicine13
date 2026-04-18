import { firestore } from "@/lib/firebase";
import { 
  collection, 
  getDocs, 
  addDoc,
  updateDoc,
  deleteDoc,
  doc
} from "firebase/firestore";

export interface Intervention {
  id?: string;
  categaryid: string; // Category ID from SosCatogaries collection
  duration: string;
  mediaurl: string;
  publish: string;
  title: string;
  createdAt?: string;
  updatedAt?: string;
}

const COLLECTION_NAME = "intervention";

// Get all interventions
export const getInterventions = async (): Promise<Intervention[]> => {
  try {
    const querySnapshot = await getDocs(collection(firestore, COLLECTION_NAME));
    const interventions: Intervention[] = [];
    
    querySnapshot.forEach((doc) => {
      interventions.push({
        id: doc.id,
        ...doc.data()
      } as Intervention);
    });
    
    console.log("Loaded interventions:", interventions);
    return interventions;
  } catch (error) {
    console.error("Error fetching interventions:", error);
    throw error;
  }
};

// Add a new intervention
export const addIntervention = async (intervention: Omit<Intervention, 'id'>): Promise<string> => {
  try {
    const docRef = await addDoc(collection(firestore, COLLECTION_NAME), {
      ...intervention,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    
    console.log("Added intervention with ID:", docRef.id);
    return docRef.id;
  } catch (error) {
    console.error("Error adding intervention:", error);
    throw error;
  }
};

// Update an existing intervention
export const updateIntervention = async (id: string, updates: Partial<Intervention>): Promise<void> => {
  try {
    const docRef = doc(firestore, COLLECTION_NAME, id);
    await updateDoc(docRef, {
      ...updates,
      updatedAt: new Date().toISOString()
    });
    
    console.log("Updated intervention:", id);
  } catch (error) {
    console.error("Error updating intervention:", error);
    throw error;
  }
};

// Delete an intervention
export const deleteIntervention = async (id: string): Promise<void> => {
  try {
    const docRef = doc(firestore, COLLECTION_NAME, id);
    await deleteDoc(docRef);
    
    console.log("Deleted intervention:", id);
  } catch (error) {
    console.error("Error deleting intervention:", error);
    throw error;
  }
};
