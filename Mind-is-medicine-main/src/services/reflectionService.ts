import { firestore } from "@/lib/firebase";
import { 
  doc, 
  getDoc,
  updateDoc,
  setDoc,
  collection,
  getDocs
} from "firebase/firestore";

export interface ReflectionPrompt {
  id: string;
  question: string;
  category: 'Wins' | 'Gratitude' | 'Insights';
  order: number;
}

const PROMPTS_COLLECTION = "reflectionadmin";

// The 3 document IDs for the 3 questions
const DOC_IDS = {
  WINS: "4rfQOO0BWWh5cyDpYD4LB",
  GRATITUDE: "ZC5bhoGvfPv81veDHJrIY",
  INSIGHTS: "iQT4cPH6tiy8EVAHwV"
};

export const getReflectionPrompts = async (): Promise<ReflectionPrompt[]> => {
  try {
    const prompts: ReflectionPrompt[] = [];
    
    // Fetch all 3 documents
    const winsDoc = await getDoc(doc(firestore, PROMPTS_COLLECTION, DOC_IDS.WINS));
    const gratitudeDoc = await getDoc(doc(firestore, PROMPTS_COLLECTION, DOC_IDS.GRATITUDE));
    const insightsDoc = await getDoc(doc(firestore, PROMPTS_COLLECTION, DOC_IDS.INSIGHTS));
    
    if (winsDoc.exists()) {
      const data = winsDoc.data();
      prompts.push({
        id: DOC_IDS.WINS,
        question: data.question || "What was your biggest win today?",
        category: data.category || "Wins",
        order: 1
      });
    }
    
    if (gratitudeDoc.exists()) {
      const data = gratitudeDoc.data();
      prompts.push({
        id: DOC_IDS.GRATITUDE,
        question: data.question || "What are you grateful for today?",
        category: data.category || "Gratitude",
        order: 2
      });
    }
    
    if (insightsDoc.exists()) {
      const data = insightsDoc.data();
      prompts.push({
        id: DOC_IDS.INSIGHTS,
        question: data.question || "What insight or lesson did you learn today?",
        category: data.category || "Insights",
        order: 3
      });
    }
    
    console.log("Loaded prompts:", prompts);
    return prompts;
  } catch (error) {
    console.error("Error fetching reflection prompts:", error);
    throw error;
  }
};

// Initialize the 3 documents with default questions
export const initializeReflectionPrompts = async (): Promise<void> => {
  try {
    // Create Wins document
    await setDoc(doc(firestore, PROMPTS_COLLECTION, DOC_IDS.WINS), {
      category: "Wins",
      question: "What was your biggest win today?",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    
    // Create Gratitude document
    await setDoc(doc(firestore, PROMPTS_COLLECTION, DOC_IDS.GRATITUDE), {
      category: "Gratitude",
      question: "What are you grateful for today?",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    
    // Create Insights document
    await setDoc(doc(firestore, PROMPTS_COLLECTION, DOC_IDS.INSIGHTS), {
      category: "Insights",
      question: "What insight or lesson did you learn today?",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    
    console.log("All 3 reflection prompts initialized successfully!");
  } catch (error) {
    console.error("Error initializing reflection prompts:", error);
    throw error;
  }
};

export const updateReflectionPrompt = async (docId: string, question: string, category: string): Promise<void> => {
  try {
    console.log("Updating document:", docId);
    console.log("New question:", question);
    console.log("Category:", category);
    
    const docRef = doc(firestore, PROMPTS_COLLECTION, docId);
    
    await updateDoc(docRef, {
      question: question,
      category: category,
      updatedAt: new Date().toISOString()
    });
    
    console.log("Update successful!");
  } catch (error) {
    console.error("Error updating reflection prompt:", error);
    console.error("Collection:", PROMPTS_COLLECTION);
    console.error("Document ID:", docId);
    throw error;
  }
};
