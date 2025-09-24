import React, { createContext, useContext, ReactNode, useState, useEffect, useCallback, useMemo } from 'react';
import { AppData, Supplier, Customer, Transaction, TransactionType } from '../types';
import { db } from '../services/db';

interface DataContextProps {
  suppliers: Supplier[];
  customers: Customer[];
  addSupplier: (name: string) => void;
  addCustomer: (name: string) => void;
  addTransaction: (partyId: string, transaction: Omit<Transaction, 'id' | 'date'>, partyType: 'supplier' | 'customer') => void;
  deleteTransaction: (partyId: string, transactionId: string, partyType: 'supplier' | 'customer') => void;
  getPartyById: (id: string, type: 'supplier' | 'customer') => Supplier | Customer | undefined;
  totalPayables: number;
  totalReceivables: number;
  recentTransactions: (Transaction & { partyName: string })[];
}

const DataContext = createContext<DataContextProps | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [data, setData] = useState<AppData>({ suppliers: [], customers: [] });

  useEffect(() => {
    setData(db.getData());
  }, []);

  const addSupplier = useCallback((name: string) => {
    const newData = db.addSupplier(name);
    setData(newData);
  }, []);

  const addCustomer = useCallback((name: string) => {
    const newData = db.addCustomer(name);
    setData(newData);
  }, []);

  const addTransaction = useCallback((partyId: string, transactionData: Omit<Transaction, 'id' | 'date'>, partyType: 'supplier' | 'customer') => {
    const newData = db.addTransaction(partyId, transactionData, partyType);
    setData(newData);
  }, []);

  const deleteTransaction = useCallback((partyId: string, transactionId: string, partyType: 'supplier' | 'customer') => {
    const newData = db.deleteTransaction(partyId, transactionId, partyType);
    setData(newData);
  }, []);
  
  const getPartyById = useCallback((id: string, type: 'supplier' | 'customer') => {
      if(type === 'supplier') {
          return data.suppliers.find(s => s.id === id);
      }
      return data.customers.find(c => c.id === id);
  }, [data.customers, data.suppliers]);

  const totalPayables = useMemo(() => data.suppliers.reduce((acc, s) => acc + s.balance, 0), [data.suppliers]);
  const totalReceivables = useMemo(() => data.customers.reduce((acc, c) => acc + c.balance, 0), [data.customers]);

  const recentTransactions = useMemo(() => {
    const allTransactions = [...data.suppliers, ...data.customers]
      .flatMap(p => p.transactions.map(t => ({...t, partyName: p.name})))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return allTransactions.slice(0, 5);
  }, [data.suppliers, data.customers]);

  const value = useMemo(() => ({
    suppliers: data.suppliers,
    customers: data.customers,
    addSupplier,
    addCustomer,
    addTransaction,
    deleteTransaction,
    getPartyById,
    totalPayables,
    totalReceivables,
    recentTransactions
  }), [data.suppliers, data.customers, addSupplier, addCustomer, addTransaction, deleteTransaction, getPartyById, totalPayables, totalReceivables, recentTransactions]);


  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = (): DataContextProps => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
