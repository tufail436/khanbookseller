
export enum TransactionType {
  PURCHASE = 'PURCHASE', // Money owed to supplier
  PAYMENT_TO_SUPPLIER = 'PAYMENT_TO_SUPPLIER', // Money paid to supplier
  CREDIT_SALE = 'CREDIT_SALE', // Money owed by customer
  PAYMENT_FROM_CUSTOMER = 'PAYMENT_FROM_CUSTOMER', // Money received from customer
}

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: TransactionType;
}

export interface Party {
  id: string;
  name: string;
  transactions: Transaction[];
  balance: number;
}

export interface Supplier extends Party {}

export interface Customer extends Party {}

export interface AppData {
  suppliers: Supplier[];
  customers: Customer[];
}

export enum View {
  DASHBOARD = 'DASHBOARD',
  SUPPLIERS = 'SUPPLIERS',
  CUSTOMERS = 'CUSTOMERS',
}
