
import React from 'react';
import { useData } from '../context/DataContext';
import PartyList from './PartyList';

const Suppliers: React.FC = () => {
  const { suppliers } = useData();

  return (
    <PartyList 
      parties={suppliers}
      partyType="supplier"
      title="Suppliers"
    />
  );
};

export default Suppliers;
