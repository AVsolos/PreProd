import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';

/**
 * Create a new document in a collection
 */
export const createDocument = async (collectionName, data) => {
  try {
    const docRef = await addDoc(collection(db, collectionName), {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id: docRef.id, ...data };
  } catch (error) {
    console.error('Error creating document:', error);
    throw error;
  }
};

/**
 * Get a single document by ID
 */
export const getDocument = async (collectionName, docId) => {
  try {
    const docSnap = await getDoc(doc(db, collectionName, docId));
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    }
    return null;
  } catch (error) {
    console.error('Error getting document:', error);
    throw error;
  }
};

/**
 * Get all documents from a collection with optional filters
 */
export const getDocuments = async (collectionName, filters = [], sortField = 'createdAt') => {
  try {
    const constraints = filters.map(f => where(f.field, f.operator, f.value));
    const q = query(
      collection(db, collectionName),
      ...constraints,
      orderBy(sortField, 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error('Error getting documents:', error);
    throw error;
  }
};

/**
 * Update a document by ID
 */
export const updateDocument = async (collectionName, docId, data) => {
  try {
    const docRef = doc(db, collectionName, docId);
    await updateDoc(docRef, {
      ...data,
      updatedAt: serverTimestamp(),
    });
    return { id: docId, ...data };
  } catch (error) {
    console.error('Error updating document:', error);
    throw error;
  }
};

/**
 * Delete a document by ID
 */
export const deleteDocument = async (collectionName, docId) => {
  try {
    await deleteDoc(doc(db, collectionName, docId));
    return docId;
  } catch (error) {
    console.error('Error deleting document:', error);
    throw error;
  }
};

/**
 * Subscribe to a collection for real-time updates
 * Returns an unsubscribe function
 */
export const subscribeToCollection = (collectionName, filters = [], sortField = 'createdAt', callback) => {
  const constraints = filters.map(f => where(f.field, f.operator, f.value));
  
  let q;
  try {
    q = query(
      collection(db, collectionName),
      ...constraints,
      orderBy(sortField, 'desc')
    );
  } catch {
    q = query(collection(db, collectionName), ...constraints);
  }

  return onSnapshot(q, (snapshot) => {
    const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(docs);
  }, (error) => {
    console.error('Error in snapshot listener:', error);
  });
};
