
import React from 'react';
import { View } from '../types';
import { ChartPieIcon, UserGroupIcon, BuildingStorefrontIcon, SunIcon, MoonIcon } from './Icons';

interface HeaderProps {
  currentView: View;
  setCurrentView: (view: View) => void;
}

const Header: React.FC<HeaderProps> = ({ currentView, setCurrentView }) => {

  const toggleTheme = () => {
    document.documentElement.classList.toggle('dark');
  }

  // Fix: Changed JSX.Element to React.ReactElement to resolve namespace error.
  const NavButton: React.FC<{ view: View; label: string; icon: React.ReactElement; }> = ({ view, label, icon }) => (
    <button
      onClick={() => setCurrentView(view)}
      className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm sm:text-base font-medium transition-colors ${
        currentView === view
          ? 'bg-accent text-white shadow-md'
          : 'text-gray-300 hover:bg-secondary hover:text-white'
      }`}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );

  return (
    <header className="bg-primary dark:bg-gray-900 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <div className="flex items-center">
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight">Khan Expense Manager</h1>
          </div>
          <div className="flex items-center space-x-2 sm:space-x-4">
             <nav className="flex items-center space-x-1 sm:space-x-2 bg-secondary/80 p-1 rounded-lg">
              <NavButton view={View.DASHBOARD} label="Dashboard" icon={<ChartPieIcon className="h-5 w-5" />} />
              <NavButton view={View.SUPPLIERS} label="Suppliers" icon={<BuildingStorefrontIcon className="h-5 w-5" />} />
              <NavButton view={View.CUSTOMERS} label="Customers" icon={<UserGroupIcon className="h-5 w-5" />} />
            </nav>
            <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-secondary transition-colors">
                <SunIcon className="h-6 w-6 hidden dark:block"/>
                <MoonIcon className="h-6 w-6 block dark:hidden"/>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;