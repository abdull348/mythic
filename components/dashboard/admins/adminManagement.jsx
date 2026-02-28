import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import AdminTable from './adminTable';
import AdminSearchHeader from './adminsearchHeader';
import AddAdminModal from './addAdminModal';

export default function AdminManagement() {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [admins, setAdmins] = useState([]);
  const [filteredAdmins, setFilteredAdmins] = useState([]);
  const { user } = useSelector((state) => state.user);
  const [loading, setLoading] = useState(true);

  const fetchAdmins = async () => {
    try {
      const response = await fetch('/api/user/get?user=admins', {
        headers: { Authorization: `Bearer ${user.email}` },
      });
      const data = await response.json();
      setAdmins(data.admins || []);
      setFilteredAdmins(data.admins || []);
    } catch (error) {
      console.error('Failed to fetch admins:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdmins();
  }, []);

  useEffect(() => {
    const query = searchQuery.toLowerCase();
    setFilteredAdmins(
      admins.filter(
        (a) =>
          a.name.toLowerCase().includes(query) ||
          a.email.toLowerCase().includes(query)
      )
    );
  }, [searchQuery, admins]);

  return (
    <div className='p-4 md:p-6'>
      <AdminSearchHeader
        onAddAdmin={() => setIsAddModalOpen(true)}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />
      <AddAdminModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        refreshAdmins={fetchAdmins}
      />
      <AdminTable admins={filteredAdmins} isLoading={loading} refreshAdmins={setAdmins} />
    </div>
  );
}
