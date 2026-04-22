import { useState, useEffect, useCallback } from 'react';
import {
  createDocument,
  updateDocument,
  deleteDocument,
  subscribeToCollection,
} from '../services/firestoreService';

/**
 * Custom hook for Firestore CRUD operations with real-time sync
 * @param {string} collectionName - Firestore collection name
 * @param {Array} filters - Optional array of filter objects
 * @param {string} sortField - Field to sort by (default: 'createdAt')
 */
const useFirestore = (collectionName, filters = [], sortField = 'createdAt') => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Subscribe to real-time updates
  useEffect(() => {
    setLoading(true);
    setError(null);

    const unsubscribe = subscribeToCollection(
      collectionName,
      filters,
      sortField,
      (docs) => {
        setDocuments(docs);
        setLoading(false);
      }
    );

    return () => unsubscribe();
    // Stringify filters for dependency comparison
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collectionName, JSON.stringify(filters), sortField]);

  const add = useCallback(async (data) => {
    try {
      setError(null);
      return await createDocument(collectionName, data);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, [collectionName]);

  const update = useCallback(async (id, data) => {
    try {
      setError(null);
      return await updateDocument(collectionName, id, data);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, [collectionName]);

  const remove = useCallback(async (id) => {
    try {
      setError(null);
      return await deleteDocument(collectionName, id);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, [collectionName]);

  return { documents, loading, error, add, update, remove };
};

export default useFirestore;
