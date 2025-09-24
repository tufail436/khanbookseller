
import React from 'react';
import { useData } from '../context/DataContext';
import { Transaction, TransactionType } from '../types';
import { ArrowDownLeftIcon, ArrowUpRightIcon, CurrencyDollarIcon, UserGroupIcon, BuildingStorefrontIcon } from './Icons';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const Dashboard: React.FC = () => {
  const { totalPayables, totalReceivables, suppliers, customers, recentTransactions } = useData();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  };

  const chartData = [
    { name: 'Totals', Payables: totalPayables, Receivables: totalReceivables },
  ];

  // Fix: Changed component definition to use React.FC to correctly handle props, including the 'key' prop used in .map().
  const TransactionRow: React.FC<{ tx: Transaction & { partyName: string } }> = ({ tx }) => {
    const isDebit = tx.type === TransactionType.PURCHASE || tx.type === TransactionType.CREDIT_SALE;
    const isSupplierTx = tx.type === TransactionType.PURCHASE || tx.type === TransactionType.PAYMENT_TO_SUPPLIER;
    
    return (
      <div className="flex items-center justify-between p-3 bg-white dark:bg-slate-800 rounded-lg mb-2 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex items-center space-x-3">
          <div className={`p-2 rounded-full ${isDebit ? 'bg-red-100 dark:bg-red-900/50' : 'bg-green-100 dark:bg-green-900/50'}`}>
            {isDebit ? <ArrowUpRightIcon className="h-5 w-5 text-red-500" /> : <ArrowDownLeftIcon className="h-5 w-5 text-green-500" />}
          </div>
          <div>
            <p className="font-semibold text-gray-800 dark:text-gray-200">{tx.description}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center">
              {isSupplierTx ? <BuildingStorefrontIcon className="h-4 w-4 mr-1"/> : <UserGroupIcon className="h-4 w-4 mr-1"/>}
              {tx.partyName}
            </p>
          </div>
        </div>
        <div className="text-right">
            <p className={`font-bold ${isDebit ? 'text-red-600' : 'text-green-600'}`}>
                {isDebit ? '+' : '-'} {formatCurrency(tx.amount)}
            </p>
            <p className="text-xs text-gray-400">{new Date(tx.date).toLocaleDateString()}</p>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Receivables" value={formatCurrency(totalReceivables)} icon={<CurrencyDollarIcon className="text-success" />} />
        <StatCard title="Total Payables" value={formatCurrency(totalPayables)} icon={<CurrencyDollarIcon className="text-danger" />} />
        <StatCard title="Customers" value={customers.length.toString()} icon={<UserGroupIcon className="text-accent" />} />
        <StatCard title="Suppliers" value={suppliers.length.toString()} icon={<BuildingStorefrontIcon className="text-blue-400" />} />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg">
          <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">Financial Overview</h3>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <BarChart data={chartData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(128, 128, 128, 0.2)" />
                <XAxis dataKey="name" tick={{ fill: '#9ca3af' }} />
                <YAxis tickFormatter={formatCurrency} tick={{ fill: '#9ca3af' }}/>
                <Tooltip
                    contentStyle={{
                        backgroundColor: '#1f2937',
                        borderColor: '#374151',
                        color: '#f3f4f6'
                    }}
                    cursor={{fill: 'rgba(55, 65, 81, 0.5)'}}
                />
                <Legend />
                <Bar dataKey="Payables" fill="#ef4444" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Receivables" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg">
           <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">Recent Transactions</h3>
           <div className="space-y-2">
            {recentTransactions.length > 0 ? recentTransactions.map(tx => <TransactionRow key={tx.id} tx={tx} />) : <p className="text-center text-gray-500 dark:text-gray-400 pt-8">No transactions yet.</p>}
           </div>
        </div>
      </div>
    </div>
  );
};


// Fix: Changed JSX.Element to React.ReactElement to resolve namespace error.
const StatCard: React.FC<{ title: string; value: string; icon: React.ReactElement; }> = ({ title, value, icon }) => (
  <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg flex items-center space-x-4 transition-transform transform hover:-translate-y-1">
    <div className="bg-slate-100 dark:bg-slate-700 p-3 rounded-full">
      {React.cloneElement(icon, { className: 'h-7 w-7' })}
    </div>
    <div>
      <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
      <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">{value}</p>
    </div>
  </div>
);

export default Dashboard;