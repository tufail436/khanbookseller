import React from 'react';
import { Party, Transaction, TransactionType } from '../types';

interface PartyReportProps {
    party: Party;
    transactions: Transaction[];
    startDate: string;
    endDate: string;
    openingBalance: number;
    partyType: 'supplier' | 'customer';
}

const PartyReport: React.FC<PartyReportProps> = ({ party, transactions, startDate, endDate, openingBalance, partyType }) => {
    
    const formatCurrency = (amount: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);

    let runningBalance = openingBalance;
    let totalDebits = 0;
    let totalCredits = 0;

    const isDebit = (tx: Transaction) => tx.type === TransactionType.PURCHASE || tx.type === TransactionType.CREDIT_SALE;

    transactions.forEach(tx => {
        if (isDebit(tx)) {
            totalDebits += tx.amount;
        } else {
            totalCredits += tx.amount;
        }
    });

    const closingBalance = openingBalance + totalDebits - totalCredits;

    return (
        <div className="bg-white text-gray-800 p-10 printable-area font-sans">
            <header className="mb-8 text-center">
                <h1 className="text-3xl font-bold">Khan Bookseller & Photostat</h1>
                <h2 className="text-xl font-semibold mt-2">Statement of Account</h2>
            </header>

            <div className="grid grid-cols-2 gap-4 mb-8 text-sm">
                <div>
                    <h3 className="font-bold">To:</h3>
                    <p>{party.name}</p>
                </div>
                <div className="text-right">
                    <p><span className="font-bold">Date:</span> {new Date().toLocaleDateString()}</p>
                    <p><span className="font-bold">Period:</span> {new Date(startDate).toLocaleDateString()} to {new Date(endDate).toLocaleDateString()}</p>
                </div>
            </div>

            <table className="w-full mb-8 border-collapse text-sm">
                <thead>
                    <tr className="border-b-2 border-black">
                        <th className="p-2 text-left font-bold">Opening Balance</th>
                        <td className="p-2 text-right font-bold" colSpan={4}>{formatCurrency(openingBalance)}</td>
                    </tr>
                    <tr className="border-b border-gray-400">
                        <th className="p-2 text-left">Date</th>
                        <th className="p-2 text-left">Description</th>
                        <th className="p-2 text-right">Debit</th>
                        <th className="p-2 text-right">Credit</th>
                        <th className="p-2 text-right">Balance</th>
                    </tr>
                </thead>
                <tbody>
                    {transactions.map(tx => {
                        const debit = isDebit(tx) ? tx.amount : 0;
                        const credit = !isDebit(tx) ? tx.amount : 0;
                        runningBalance += (debit - credit);
                        return (
                            <tr key={tx.id} className="border-b border-gray-200">
                                <td className="p-2">{new Date(tx.date).toLocaleDateString()}</td>
                                <td className="p-2">{tx.description}</td>
                                <td className="p-2 text-right">{debit > 0 ? formatCurrency(debit) : '-'}</td>
                                <td className="p-2 text-right">{credit > 0 ? formatCurrency(credit) : '-'}</td>
                                <td className="p-2 text-right">{formatCurrency(runningBalance)}</td>
                            </tr>
                        );
                    })}
                </tbody>
                <tfoot>
                    <tr className="border-t-2 border-black font-bold">
                        <td className="p-2" colSpan={2}>Totals</td>
                        <td className="p-2 text-right">{formatCurrency(totalDebits)}</td>
                        <td className="p-2 text-right">{formatCurrency(totalCredits)}</td>
                        <td></td>
                    </tr>
                    <tr className="border-b-2 border-black font-bold text-base">
                        <td className="p-2" colSpan={4}>Closing Balance</td>
                        <td className="p-2 text-right">{formatCurrency(closingBalance)}</td>
                    </tr>
                </tfoot>
            </table>

            <footer className="text-center text-xs text-gray-500 pt-4 border-t">
                <p>Thank you for your business!</p>
            </footer>
        </div>
    );
};

export default PartyReport;
