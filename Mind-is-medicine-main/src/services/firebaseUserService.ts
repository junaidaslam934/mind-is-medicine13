import { firestore } from '@/lib/firebase';
import { doc, getDoc, onSnapshot, updateDoc, collection, getDocs, query, orderBy, limit, startAfter, DocumentSnapshot } from 'firebase/firestore';
import { IAppUser } from '@/types/appUser';

class FirebaseUserService {
  // Fetch all users from 'users' collection with pagination
  static async getAllUsers(pageSize: number = 10, lastDoc?: DocumentSnapshot): Promise<{ 
    success: boolean; 
    data: IAppUser[]; 
    lastDoc: DocumentSnapshot | null;
    total: number;
  }> {
    try {
      const usersRef = collection(firestore, 'users');
      let q = query(usersRef, orderBy('createdAt', 'desc'), limit(pageSize));
      
      if (lastDoc) {
        q = query(usersRef, orderBy('createdAt', 'desc'), startAfter(lastDoc), limit(pageSize));
      }
      
      const snapshot = await getDocs(q);
      const users = snapshot.docs.map(doc => ({
        ...doc.data(),
        uid: doc.id
      } as IAppUser));
      
      // Get total count (for pagination)
      const allSnapshot = await getDocs(collection(firestore, 'users'));
      const total = allSnapshot.size;
      
      return {
        success: true,
        data: users,
        lastDoc: snapshot.docs[snapshot.docs.length - 1] || null,
        total
      };
    } catch (error) {
      console.error('Error fetching all users:', error);
      return { success: false, data: [], lastDoc: null, total: 0 };
    }
  }

  // Reads a user document from Firestore collection 'users' by UID
  static async getByUid(uid: string): Promise<{ success: boolean; data: IAppUser | null }> {
    const ref = doc(firestore, 'users', uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      return { success: false, data: null };
    }
    // Firestore doc data is assumed to match IAppUser structure
    const data = snap.data() as IAppUser;
    return { success: true, data };
  }

  // Subscribe to real-time updates for a user
  static subscribeByUid(uid: string, cb: (user: IAppUser | null) => void): () => void {
    const ref = doc(firestore, 'users', uid);
    const unsub = onSnapshot(ref, (snap) => {
      if (!snap.exists()) {
        cb(null);
      } else {
        cb(snap.data() as IAppUser);
      }
    });
    return unsub;
  }

  // Update account status ACTIVE/INACTIVE
  static async updateAccountStatus(uid: string, status: 'ACTIVE' | 'INACTIVE'): Promise<void> {
    try {
      // Update Firestore document
      const ref = doc(firestore, 'users', uid);
      await updateDoc(ref, { 
        accountStatus: status, 
        updatedAt: new Date().toISOString() 
      });

      // Call API to update Firebase Auth (requires Admin SDK)
      try {
        const response = await fetch('/api/users/update-status', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ uid, status }),
        });

        if (!response.ok) {
          console.warn('Failed to update Firebase Auth status:', await response.text());
        }
      } catch (apiError) {
        console.warn('API call failed, but Firestore updated:', apiError);
      }
    } catch (error) {
      console.error('Error updating account status:', error);
      throw error;
    }
  }

  // Update subscription status
  static async updateSubscriptionStatus(uid: string, subscriptionStatus: string): Promise<void> {
    try {
      const ref = doc(firestore, 'users', uid);
      await updateDoc(ref, { 
        userSubscriptionStatus: subscriptionStatus, 
        updatedAt: new Date().toISOString() 
      });
    } catch (error) {
      console.error('Error updating subscription status:', error);
      throw error;
    }
  }
}

export default FirebaseUserService;


