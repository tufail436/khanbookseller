
import React, { useState } from 'react';

interface AddPartyFormProps {
  onAdd: (name: string) => void;
  partyType: 'Supplier' | 'Customer';
}

const AddPartyForm: React.FC<AddPartyFormProps> = ({ onAdd, partyType }) => {
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onAdd(name.trim());
      setName('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="partyName" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          {partyType} Name
        </label>
        <input
          type="text"
          id="partyName"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-accent focus:border-accent sm:text-sm"
          placeholder={`Enter ${partyType.toLowerCase()} name`}
          required
        />
      </div>
      <div className="flex justify-end">
        <button
          type="submit"
          className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-accent hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent"
        >
          Add {partyType}
        </button>
      </div>
    </form>
  );
};

export default AddPartyForm;
