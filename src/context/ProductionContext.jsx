import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { useAuth } from './AuthContext';
import {
  createDocument,
  updateDocument,
  deleteDocument,
  subscribeToCollection,
} from '../services/firestoreService';

const ProductionContext = createContext(null);

export const useProduction = () => {
  const context = useContext(ProductionContext);
  if (!context) {
    throw new Error('useProduction must be used within a ProductionProvider');
  }
  return context;
};

export const ProductionProvider = ({ children }) => {
  const { user } = useAuth();
  const [productions, setProductions] = useState([]);
  const [currentProduction, setCurrentProduction] = useState(null);
  const [loading, setLoading] = useState(true);

  // Subscribe to user's productions
  useEffect(() => {
    if (!user) {
      setProductions([]);
      setCurrentProduction(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = subscribeToCollection(
      'productions',
      [{ field: 'ownerId', operator: '==', value: user.uid }],
      'createdAt',
      (docs) => {
        setProductions(docs);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  const createProduction = useCallback(async (data) => {
    if (!user) throw new Error('Must be authenticated');
    const production = await createDocument('productions', {
      ...data,
      ownerId: user.uid,
      members: [user.uid],
      status: 'pre-production',
    });
    return production;
  }, [user]);

  const updateProduction = useCallback(async (id, data) => {
    return await updateDocument('productions', id, data);
  }, []);

  const deleteProduction = useCallback(async (id) => {
    return await deleteDocument('productions', id);
  }, []);

  const selectProduction = useCallback((production) => {
    setCurrentProduction(production);
  }, []);

  const value = {
    productions,
    currentProduction,
    loading,
    createProduction,
    updateProduction,
    deleteProduction,
    selectProduction,
  };

  return (
    <ProductionContext.Provider value={value}>
      {children}
    </ProductionContext.Provider>
  );
};

export default ProductionContext;
