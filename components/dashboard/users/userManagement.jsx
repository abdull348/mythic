import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import UserTable from './userTable';
import UserInviteModal from './userInviteModal';
import UserSearchHeader from './userSearchHeader';

export default function UserManagement() {
  const { user } = useSelector((state) => state.user);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    const response = await fetch('/api/user/v1/user?user=users', {
      headers: { Authorization: `Bearer ${user.email}` },
    });

    if (response.ok) return await response.json();
    throw new Error('Failed to fetch users');
  };

  useEffect(() => {
    const getUsers = async () => {
      try {
        const fetchedUsers = await fetchUsers();
        setUsers(fetchedUsers.users || []);
      } catch (error) {
        setUsers([]);
      } finally {
        setLoading(false);
      }
    };
    getUsers();
  }, []);

  const filteredUsers = users.filter((u) => {
    const query = searchQuery.toLowerCase();
    return (
      u.name?.toLowerCase().includes(query) ||
      u.email?.toLowerCase().includes(query)
    );
  });

  return (
    <div className='p-4 md:p-6'>
      <UserSearchHeader
        onAddUser={() => setIsInviteModalOpen(true)}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />
      <UserInviteModal
        isOpen={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
        inviteCode={user?.invitationCode}
      />
      <UserTable
        users={filteredUsers}
        isLoading={loading}
        refreshUsers={async () => {
          const fetchedUsers = await fetchUsers();
          setUsers(fetchedUsers.users || []);
        }}
      />
    </div>
  );
}
