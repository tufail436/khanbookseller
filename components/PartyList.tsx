import React, { useState, useEffect } from 'react';
import { Party, Transaction, TransactionType } from '../types';
import Modal from './Modal';
import AddTransactionForm from './AddTransactionForm';
import { useData } from '../context/DataContext';
import { ChevronRightIcon, PlusIcon, TrashIcon, PrinterIcon } from './Icons';
import { usePrinter } from '../context/PrintProvider';
import PartyReport from './PartyReport';

interface PartyListProps {
  parties: Party[];
  partyType: 'supplier' | 'customer';
  title: string;
}

const PartyList: React.FC<PartyListProps> = ({ parties, partyType, title }) => {
  const [selectedParty, setSelectedParty] = useState<Party | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'purchase' | 'payment' | 'credit_sale' | 'receive_payment' | null>(null);
  const [transactionToDelete, setTransactionToDelete] = useState<Transaction | null>(null);

  const { addTransaction, deleteTransaction } = useData();
  const { print } = usePrinter();

  const today = new Date();
  const thirtyDaysAgo = new Date(new Date().setDate(today.getDate() - 30));
  const [startDate, setStartDate] = useState(thirtyDaysAgo.toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(today.toISOString().split('T')[0]);
  
  const [reportData, setReportData] = useState<{openingBalance: number, periodTransactions: Transaction[]}>({ openingBalance: 0, periodTransactions: []});

  // Keep selectedParty state in sync with the parties prop from context
  useEffect(() => {
    if (selectedParty) {
        const updatedParty = parties.find(p => p.id === selectedParty.id);
        setSelectedParty(updatedParty || null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [parties]);

  useEffect(() => {
    if (selectedParty) {
        const sortedTransactions = [...selectedParty.transactions].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        
        const sDate = new Date(startDate);
        sDate.setHours(0,0,0,0);
        const eDate = new Date(endDate);
        eDate.setHours(23,59,59,999);

        const getAmountForBalance = (transaction: Transaction, pType: 'supplier' | 'customer') => {
            let amount = transaction.amount;
            if (pType === 'supplier') {
                return transaction.type === TransactionType.PURCHASE ? amount : -amount;
            }
            return transaction.type === TransactionType.CREDIT_SALE ? amount : -amount;
        };

        const openingBalance = sortedTransactions
            .filter(tx => new Date(tx.date) < sDate)
            .reduce((acc, tx) => acc + getAmountForBalance(tx, partyType), 0);
        
        const periodTransactions = sortedTransactions.filter(tx => {
            const txDate = new Date(tx.date);
            return txDate >= sDate && txDate <= eDate;
        });

        setReportData({ openingBalance, periodTransactions });
    }
  }, [selectedParty, startDate, endDate, partyType]);


  const handleSelectParty = (partyId: string) => {
    const party = parties.find(p => p.id === partyId);
    setSelectedParty(party || null);
  };
  
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  };

  const handleOpenModal = (type: 'purchase' | 'payment' | 'credit_sale' | 'receive_payment') => {
    setModalType(type);
    setIsAddModalOpen(true);
  };

  const handleAddTransaction = (description: string, amount: number) => {
    if (!selectedParty || !modalType) return;
    
    let transactionType: TransactionType;
    if (partyType === 'supplier') {
        transactionType = modalType === 'purchase' ? TransactionType.PURCHASE : TransactionType.PAYMENT_TO_SUPPLIER;
    } else {
        transactionType = modalType === 'credit_sale' ? TransactionType.CREDIT_SALE : TransactionType.PAYMENT_FROM_CUSTOMER;
    }

    addTransaction(selectedParty.id, { description, amount, type: transactionType }, partyType);
    setIsAddModalOpen(false);
  };

  const handleDeleteClick = (transaction: Transaction) => {
    setTransactionToDelete(transaction);
  };

  const confirmDelete = () => {
    if (selectedParty && transactionToDelete) {
      deleteTransaction(selectedParty.id, transactionToDelete.id, partyType);
      setTransactionToDelete(null);
    }
  };

  const getModalTitleAndType = () => {
      if (!modalType) return { title: '', type: TransactionType.PURCHASE };
      if (partyType === 'supplier') {
          return modalType === 'purchase' ? 
              { title: `Add Purchase for ${selectedParty?.name}`, type: TransactionType.PURCHASE } : 
              { title: `Record Payment to ${selectedParty?.name}`, type: TransactionType.PAYMENT_TO_SUPPLIER };
      } else {
          return modalType === 'credit_sale' ? 
              { title: `Add Credit Sale for ${selectedParty?.name}`, type: TransactionType.CREDIT_SALE } : 
              { title: `Receive Payment from ${selectedParty?.name}`, type: TransactionType.PAYMENT_FROM_CUSTOMER };
      }
  }

  const handlePrint = () => {
    if (!selectedParty) return;
    print(
      <PartyReport 
        party={selectedParty}
        transactions={reportData.periodTransactions}
        startDate={startDate}
        endDate={endDate}
        openingBalance={reportData.openingBalance}
        partyType={partyType}
      />
    );
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="md:col-span-1 bg-white dark:bg-slate-800 p-4 rounded-xl shadow-lg">
        <h2 className="text-xl font-bold mb-4">{title}</h2>
        <div className="space-y-2 max-h-[70vh] overflow-y-auto">
          {parties.map(party => (
            <div key={party.id} onClick={() => handleSelectParty(party.id)}
              className={`p-4 rounded-lg cursor-pointer transition-all duration-200 ${selectedParty?.id === party.id ? 'bg-accent text-white shadow-md' : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600'}`}>
              <div className="flex justify-between items-center">
                <p className="font-semibold">{party.name}</p>
                <ChevronRightIcon className="h-5 w-5" />
              </div>
              <p className={`text-sm ${selectedParty?.id === party.id ? 'text-blue-200' : 'text-gray-500 dark:text-gray-400'}`}>
                {partyType === 'supplier' ? 'Owed:' : 'Owes:'} {formatCurrency(party.balance)}
              </p>
            </div>
          ))}
           {parties.length === 0 && <p className="text-center text-gray-500 dark:text-gray-400 p-4">No {partyType}s added yet.</p>}
        </div>
      </div>
      <div className="md:col-span-2 bg-white dark:bg-slate-800 p-6 rounded-xl shadow-lg">
        {selectedParty ? (
          <div>
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-4">
              <div>
                <h2 className="text-2xl font-bold">{selectedParty.name}</h2>
                <p className={`text-lg font-semibold ${selectedParty.balance > 0 ? 'text-red-500' : 'text-green-500'}`}>
                  Balance: {formatCurrency(selectedParty.balance)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {partyType === 'supplier' ? (
                  <>
                    <button onClick={() => handleOpenModal('purchase')} className="flex items-center justify-center flex-grow sm:flex-grow-0 bg-danger text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors shadow-sm"><PlusIcon className="h-5 w-5 mr-1" /> Purchase</button>
                    <button onClick={() => handleOpenModal('payment')} className="flex items-center justify-center flex-grow sm:flex-grow-0 bg-success text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors shadow-sm"><PlusIcon className="h-5 w-5 mr-1" /> Pay</button>
                  </>
                ) : (
                  <>
                    <button onClick={() => handleOpenModal('credit_sale')} className="flex items-center justify-center flex-grow sm:flex-grow-0 bg-danger text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors shadow-sm"><PlusIcon className="h-5 w-5 mr-1" /> Sale</button>
                    <button onClick={() => handleOpenModal('receive_payment')} className="flex items-center justify-center flex-grow sm:flex-grow-0 bg-success text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors shadow-sm"><PlusIcon className="h-5 w-5 mr-1" /> Receive</button>
                  </>
                )}
                 <button onClick={handlePrint} className="flex items-center justify-center flex-grow sm:flex-grow-0 bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors shadow-sm"><PrinterIcon className="h-5 w-5 mr-1" /> Print</button>
              </div>
            </div>
            
            <div className="my-4 p-3 bg-slate-100 dark:bg-slate-700/50 rounded-lg flex items-center justify-start flex-wrap gap-4">
                <div className="flex items-center space-x-2">
                    <label htmlFor="startDate" className="text-sm font-medium text-gray-700 dark:text-gray-300">From:</label>
                    <input type="date" id="startDate" value={startDate} onChange={e => setStartDate(e.target.value)} className="bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-md shadow-sm px-2 py-1 text-sm focus:ring-accent focus:border-accent"/>
                </div>
                <div className="flex items-center space-x-2">
                    <label htmlFor="endDate" className="text-sm font-medium text-gray-700 dark:text-gray-300">To:</label>
                    <input type="date" id="endDate" value={endDate} onChange={e => setEndDate(e.target.value)} className="bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-md shadow-sm px-2 py-1 text-sm focus:ring-accent focus:border-accent"/>
                </div>
            </div>

            <h3 className="text-lg font-semibold mb-2 border-b border-gray-200 dark:border-gray-700 pb-2">Transaction History</h3>
            <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-2">
              {reportData.periodTransactions.length > 0 ? reportData.periodTransactions.map(tx => (
                <TransactionItem key={tx.id} transaction={tx} onDelete={handleDeleteClick} />
              )) : <p className="text-center text-gray-500 dark:text-gray-400 pt-10">No transactions for this period.</p>}
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-500 text-lg">Select a {partyType} to see details</p>
          </div>
        )}
      </div>
      <Modal title={getModalTitleAndType().title} isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)}>
        <AddTransactionForm onAdd={handleAddTransaction} transactionType={getModalTitleAndType().type} />
      </Modal>

      <Modal title="Confirm Deletion" isOpen={!!transactionToDelete} onClose={() => setTransactionToDelete(null)}>
        {transactionToDelete && (
          <div className="text-center">
            <p className="text-lg text-gray-800 dark:text-gray-200">Are you sure you want to delete this transaction?</p>
            <div className="my-4 p-3 bg-slate-100 dark:bg-slate-700 rounded-lg">
                <p className="font-semibold">{transactionToDelete.description}</p>
                <p className="text-gray-600 dark:text-gray-300">{formatCurrency(transactionToDelete.amount)}</p>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400">This action cannot be undone.</p>
            <div className="mt-6 flex justify-center space-x-4">
                <button onClick={() => setTransactionToDelete(null)} className="px-6 py-2 rounded-lg text-gray-700 bg-gray-200 hover:bg-gray-300 dark:bg-slate-600 dark:text-gray-200 dark:hover:bg-slate-500 transition-colors">
                    Cancel
                </button>
                <button onClick={confirmDelete} className="px-6 py-2 rounded-lg text-white bg-danger hover:bg-red-700 transition-colors">
                    Delete
                </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

const TransactionItem: React.FC<{ transaction: Transaction, onDelete: (tx: Transaction) => void }> = ({ transaction, onDelete }) => {
    const isDebit = transaction.type === TransactionType.PURCHASE || transaction.type === TransactionType.CREDIT_SALE;
    const amountColor = isDebit ? 'text-red-500' : 'text-green-500';
    const sign = isDebit ? '+' : '-';

    return (
        <div className="group flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-700/50 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
            <div>
                <p className="font-medium text-gray-800 dark:text-gray-200">{transaction.description}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{new Date(transaction.date).toLocaleString()}</p>
            </div>
            <div className="flex items-center space-x-4">
                <p className={`font-semibold ${amountColor}`}>
                    {sign} {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(transaction.amount)}
                </p>
                <button onClick={() => onDelete(transaction)} className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-danger dark:hover:text-red-500 transition-opacity" aria-label="Delete transaction">
                    <TrashIcon className="h-5 w-5" />
                </button>
            </div>
        </div>
    );
}

export default PartyList;