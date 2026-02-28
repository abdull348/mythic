import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import MerchantTable from './merchantTable';
import MerchantSearchHeader from './merchantsearchHeader';
import AddMerchantModal from './addMerchantModal';

export default function MerchantManagement() {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [merchants, setMerchants] = useState([]);
  const [filteredMerchants, setFilteredMerchants] = useState([]);
  const { user } = useSelector((state) => state.user);
  const [loading, setLoading] = useState(true);

 const fetchMerchants = async () => {
  try {
    const response = await fetch('/api/user/merchant', {
      headers: {
        Authorization: `Bearer ${user.email}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch merchants');
    }

    setMerchants(data.merchants || []);
    setFilteredMerchants(data.merchants || []);
  } catch (error) {
    console.error('Failed to fetch merchants:', error);
  } finally {
    setLoading(false);
  }
};


  useEffect(() => {
    fetchMerchants();
  }, []);

  useEffect(() => {
    const query = searchQuery.toLowerCase();
    setFilteredMerchants(
      merchants.filter(
        (m) =>
          m.name.toLowerCase().includes(query) ||
          m.email.toLowerCase().includes(query)
      )
    );
  }, [searchQuery, merchants]);

  return (
    <div className='p-4 md:p-6'>
      <MerchantSearchHeader
        onAddMerchant={() => setIsAddModalOpen(true)}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />
      <AddMerchantModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        refreshMerchants={fetchMerchants}
      />
      <MerchantTable merchants={filteredMerchants} isLoading={loading} setMerchants={setMerchants} />
    </div>
  );
}
