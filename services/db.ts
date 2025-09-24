import { AppData, Supplier, Customer, Transaction, TransactionType } from '../types';

const DB_KEY = 'khan-expense-manager-data';

const initialData: AppData = {
  suppliers: [],
  customers: [],
};

// Function to get data from localStorage
const getData = (): AppData => {
  try {
    const item = window.localStorage.getItem(DB_KEY);
    return item ? JSON.parse(item) : initialData;
  } catch (error) {
    console.error('Error reading from localStorage', error);
    return initialData;
  }
};

// Function to save data to localStorage
const saveData = (data: AppData) => {
  try {
    window.localStorage.setItem(DB_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Error writing to localStorage', error);
  }
};

const addSupplier = (name: string): AppData => {
    const data = getData();
    const newSupplier: Supplier = {
      id: `sup_${new Date().getTime()}`,
      name,
      transactions: [],
      balance: 0,
    };
    const newData = { ...data, suppliers: [...data.suppliers, newSupplier] };
    saveData(newData);
    return newData;
};

const addCustomer = (name: string): AppData => {
    const data = getData();
    const newCustomer: Customer = {
      id: `cus_${new Date().getTime()}`,
      name,
      transactions: [],
      balance: 0,
    };
    const newData = { ...data, customers: [...data.customers, newCustomer] };
    saveData(newData);
    return newData;
};

const addTransaction = (partyId: string, transactionData: Omit<Transaction, 'id' | 'date'>, partyType: 'supplier' | 'customer'): AppData => {
    const data = getData();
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

    const newData = partyType === 'supplier'
        ? { ...data, suppliers: data.suppliers.map(s => s.id === partyId ? updateParty(s) : s) }
        : { ...data, customers: data.customers.map(c => c.id === partyId ? updateParty(c) : c) };

    saveData(newData);
    return newData;
};

const deleteTransaction = (partyId: string, transactionId: string, partyType: 'supplier' | 'customer'): AppData => {
    const data = getData();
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

    const newData = partyType === 'supplier'
        ? { ...data, suppliers: data.suppliers.map(s => s.id === partyId ? updateParty(s) : s) }
        : { ...data, customers: data.customers.map(c => c.id === partyId ? updateParty(c) : c) };

    saveData(newData);
    return newData;
};

export const db = {
    getData,
    addSupplier,
    addCustomer,
    addTransaction,
    deleteTransaction,
};
