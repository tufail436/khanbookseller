
import React, { useState } from 'react';
import { TransactionType } from '../types';

interface AddTransactionFormProps {
  onAdd: (description: string, amount: number) => void;
  transactionType: TransactionType;
}

const AddTransactionForm: React.FC<AddTransactionFormProps> = ({ onAdd, transactionType }) => {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = parseFloat(amount);
    if (description.trim() && !isNaN(numericAmount) && numericAmount > 0) {
      onAdd(description.trim(), numericAmount);
      setDescription('');
      setAmount('');
    }
  };

  const verb = transactionType === TransactionType.PAYMENT_TO_SUPPLIER || transactionType === TransactionType.PAYMENT_FROM_CUSTOMER ? "Payment" : "Transaction";
  const buttonText = `Record ${verb}`;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Description
        </label>
        <input
          type="text"
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-accent focus:border-accent sm:text-sm"
          placeholder="e.g., Stationery purchase, Invoice #123"
          required
        />
      </div>
      <div>
        <label htmlFor="amount" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Amount
        </label>
        <input
          type="number"
          id="amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-accent focus:border-accent sm:text-sm"
          placeholder="0.00"
          required
          min="0.01"
          step="0.01"
        />
      </div>
      <div className="flex justify-end">
        <button
          type="submit"
          className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-accent hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent"
        >
          {buttonText}
        </button>
      </div>
    </form>
  );
};

export default AddTransactionForm;
