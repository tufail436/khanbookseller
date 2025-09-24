import React, { createContext, useContext, ReactNode } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';
import { AppData, Supplier, Customer, Transaction, TransactionType } from '../types';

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

const initialData: AppData = {
  suppliers: [],
  customers: [],
};

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [data, setData] = useLocalStorage<AppData>('khan-expense-manager-data', initialData);

  const addSupplier = (name: string) => {
    const newSupplier: Supplier = {
      id: `sup_${new Date().getTime()}`,
      name,
      transactions: [],
      balance: 0,
    };
    setData({ ...data, suppliers: [...data.suppliers, newSupplier] });
  };

  const addCustomer = (name: string) => {
    const newCustomer: Customer = {
      id: `cus_${new Date().getTime()}`,
      name,
      transactions: [],
      balance: 0,
    };
    setData({ ...data, customers: [...data.customers, newCustomer] });
  };

  const addTransaction = (partyId: string, transactionData: Omit<Transaction, 'id' | 'date'>, partyType: 'supplier' | 'customer') => {
    const newTransaction: Transaction = {
      ...transactionData,
      id: `txn_${new Date().getTime()}`,
      date: new Date().toISOString(),
    };

    const updateParty = (party: Supplier | Customer) => {
      const updatedTransactions = [newTransaction, ...party.transactions];
      let newBalance = party.balance;

      if (partyType === 'supplier') {
        if (newTransaction.type === TransactionType.PURCHASE) {
          newBalance += newTransaction.amount;
        } else if (newTransaction.type === TransactionType.PAYMENT_TO_SUPPLIER) {
          newBalance -= newTransaction.amount;
        }
      } else { // customer
        if (newTransaction.type === TransactionType.CREDIT_SALE) {
          newBalance += newTransaction.amount;
        } else if (newTransaction.type === TransactionType.PAYMENT_FROM_CUSTOMER) {
          newBalance -= newTransaction.amount;
        }
      }
      
      return { ...party, transactions: updatedTransactions, balance: newBalance };
    };

    if (partyType === 'supplier') {
      setData({
        ...data,
        suppliers: data.suppliers.map(s => s.id === partyId ? updateParty(s) : s),
      });
    } else {
      setData({
        ...data,
        customers: data.customers.map(c => c.id === partyId ? updateParty(c) : c),
      });
    }
  };

  const deleteTransaction = (partyId: string, transactionId: string, partyType: 'supplier' | 'customer') => {
    const updateParty = (party: Supplier | Customer) => {
        const txToDelete = party.transactions.find(t => t.id === transactionId);
        if (!txToDelete) return party;

        const updatedTransactions = party.transactions.filter(t => t.id !== transactionId);
        let newBalance = party.balance;

        if (partyType === 'supplier') {
            if (txToDelete.type === TransactionType.PURCHASE) {
                newBalance -= txToDelete.amount;
            } else if (txToDelete.type === TransactionType.PAYMENT_TO_SUPPLIER) {
                newBalance += txToDelete.amount;
            }
        } else { // customer
            if (txToDelete.type === TransactionType.CREDIT_SALE) {
                newBalance -= txToDelete.amount;
            } else if (txToDelete.type === TransactionType.PAYMENT_FROM_CUSTOMER) {
                newBalance += txToDelete.amount;
            }
        }
        return { ...party, transactions: updatedTransactions, balance: newBalance };
    };

    if (partyType === 'supplier') {
        setData({
            ...data,
            suppliers: data.suppliers.map(s => s.id === partyId ? updateParty(s) : s),
        });
    } else {
        setData({
            ...data,
            customers: data.customers.map(c => c.id === partyId ? updateParty(c) : c),
        });
    }
  };
  
  const getPartyById = (id: string, type: 'supplier' | 'customer') => {
      if(type === 'supplier') {
          return data.suppliers.find(s => s.id === id);
      }
      return data.customers.find(c => c.id === id);
  }

  const totalPayables = data.suppliers.reduce((acc, s) => acc + s.balance, 0);
  const totalReceivables = data.customers.reduce((acc, c) => acc + c.balance, 0);

  const allTransactions = [...data.suppliers, ...data.customers]
    .flatMap(p => p.transactions.map(t => ({...t, partyName: p.name})))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
  const recentTransactions = allTransactions.slice(0, 5);


  return (
    <DataContext.Provider value={{ suppliers: data.suppliers, customers: data.customers, addSupplier, addCustomer, addTransaction, deleteTransaction, getPartyById, totalPayables, totalReceivables, recentTransactions }}>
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
