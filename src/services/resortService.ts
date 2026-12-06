import { collection, doc, addDoc, updateDoc, deleteDoc, getDocs, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Resort } from '@/types';
import { handleFirestoreError, OperationType } from '@/lib/firestoreUtils';

const COLLECTION_NAME = 'resorts';

export const resortService = {
  async getResorts(): Promise<Resort[]> {
    const path = COLLECTION_NAME;
    try {
      const querySnapshot = await getDocs(collection(db, path));
      const resorts = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Resort[];
      return resorts.sort((a, b) => {
        const getTime = (val: any): number => {
          if (!val) return 0;
          if (typeof val?.toDate === 'function') return val.toDate().getTime();
          if (typeof val?.seconds === 'number') return val.seconds * 1000;
          const t = new Date(val).getTime();
          return Number.isNaN(t) ? 0 : t;
        };
        return getTime(b.createdAt) - getTime(a.createdAt);
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
      return [];
    }
  },

  async getResortById(id: string): Promise<Resort | null> {
    const path = `${COLLECTION_NAME}/${id}`;
    try {
      const docRef = doc(db, COLLECTION_NAME, id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as Resort;
      }
      return null;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
      return null;
    }
  },

  async createResort(resortData: Omit<Resort, 'id'>): Promise<string> {
    const path = COLLECTION_NAME;
    try {
      const docRef = await addDoc(collection(db, path), {
        ...resortData,
        createdAt: new Date()
      });
      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
      throw error;
    }
  },

  async updateResort(id: string, resortData: Partial<Resort>): Promise<void> {
    const path = `${COLLECTION_NAME}/${id}`;
    try {
      const docRef = doc(db, COLLECTION_NAME, id);
      await updateDoc(docRef, resortData);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
      throw error;
    }
  },

  async deleteResort(id: string): Promise<void> {
    const path = `${COLLECTION_NAME}/${id}`;
    try {
      const docRef = doc(db, COLLECTION_NAME, id);
      await deleteDoc(docRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
      throw error;
    }
  }
};
