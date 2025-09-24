
import React from 'react';
import { useData } from '../context/DataContext';
import PartyList from './PartyList';

const Customers: React.FC = () => {
  const { customers } = useData();

  return (
    <PartyList
      parties={customers}
      partyType="customer"
      title="Customers"
    />
  );
};

export default Customers;
