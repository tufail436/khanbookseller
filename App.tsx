import React, { useState, useMemo } from 'react';
import { DataProvider, useData } from './context/DataContext';
import { View } from './types';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import Suppliers from './components/Suppliers';
import Customers from './components/Customers';
import { PlusIcon } from './components/Icons';
import Modal from './components/Modal';
import AddPartyForm from './components/AddPartyForm';
import { PrintProvider } from './context/PrintProvider';


const App: React.FC = () => {
  return (
    <DataProvider>
      <PrintProvider>
        <MainApp />
      </PrintProvider>
    </DataProvider>
  );
};

const MainApp: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>(View.DASHBOARD);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const { addSupplier, addCustomer } = useData();

  const renderView = () => {
    switch (currentView) {
      case View.SUPPLIERS:
        return <Suppliers />;
      case View.CUSTOMERS:
        return <Customers />;
      case View.DASHBOARD:
      default:
        return <Dashboard />;
    }
  };
  
  const modalTitle = useMemo(() => {
    if (currentView === View.SUPPLIERS) return "Add New Supplier";
    if (currentView === View.CUSTOMERS) return "Add New Customer";
    return "";
  }, [currentView]);

  const openModalForCurrentView = () => {
      if (currentView === View.SUPPLIERS || currentView === View.CUSTOMERS) {
          setIsModalOpen(true);
      }
  };

  const handleAddParty = (name: string) => {
    if (currentView === View.SUPPLIERS) {
      addSupplier(name);
    } else if (currentView === View.CUSTOMERS) {
      addCustomer(name);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-light dark:bg-dark text-gray-800 dark:text-gray-200 font-sans">
      <Header currentView={currentView} setCurrentView={setCurrentView} />
      <main className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
        {renderView()}
      </main>
      
      {(currentView === View.SUPPLIERS || currentView === View.CUSTOMERS) && (
        <button
          onClick={openModalForCurrentView}
          className="fixed bottom-8 right-8 bg-accent hover:bg-blue-700 text-white rounded-full p-4 shadow-lg transition-transform transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent"
          aria-label={modalTitle}
        >
          <PlusIcon className="h-8 w-8" />
        </button>
      )}

      <Modal title={modalTitle} isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <AddPartyForm 
          onAdd={handleAddParty}
          partyType={currentView === View.SUPPLIERS ? 'Supplier' : 'Customer'}
        />
      </Modal>
    </div>
  );
};

export default App;