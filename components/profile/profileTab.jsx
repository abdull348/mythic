import { createContext, useContext, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import { logout } from '@/lib/redux/userSlice';
import { LogOut } from 'lucide-react';
import { getTabs } from './tabConfig';

const ProfileTabContext = createContext();
export const useProfileTab = () => useContext(ProfileTabContext);

const ProfileTabs = () => {
  const { user, token } = useSelector((state) => state.user);
  const router = useRouter();
  const dispatch = useDispatch();
  const [activeTab, setActiveTab] = useState('profile');

  const [userData, setUserData] = useState({
    username: user?.name,
    email: user?.email,
    stage: user?.level || 'intern',
    invitationCode: user?.invitationCode,
    creditPercentage: 65,
    walletBalance: 1321.12,
    currency: 'USD',
    language: user?.language || 'English',
    notificationsEnabled: true,
  });

  const tabs = getTabs(userData);

  useEffect(() => {
    const storedTab = sessionStorage.getItem('defaultTab');
    if (storedTab) {
      setActiveTab(storedTab);
      sessionStorage.removeItem('defaultTab');
    }
  }, []);

  useEffect(() => {
    if (!user) {
      router.push('/signin');
    }
  }, [user]);

  const handleLogout = () => {
    dispatch(logout());
    router.push('/signin');
  };

  return (
    <ProfileTabContext.Provider value={{ activeTab, setActiveTab }}>
      <div className='min-h-screen bg-gray-50'>
        <div className='max-w-7xl mx-auto lg:flex lg:gap-8 px-4 py-6'>
          <div className='hidden lg:block w-64'>
            <div className='bg-white rounded-md shadow-sm border p-4'>
              <nav className='space-y-2'>
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center p-3 rounded-md ${
                      activeTab === tab.id
                        ? 'bg-blue-50 text-blue-600'
                        : 'text-gray-800 hover:bg-gray-50'
                    }`}
                  >
                    {tab.icon}
                    <span className='ml-3 font-medium'>{tab.label}</span>
                  </button>
                ))}
              </nav>
              <div className='mt-4 pt-4 border-t'>
                <button
                  onClick={handleLogout}
                  className='w-full flex items-center p-3 text-red-600 hover:bg-red-50 rounded-md'
                >
                  <LogOut size={20} />
                  <span className='ml-3 font-medium'>Log Out</span>
                </button>
              </div>
            </div>
          </div>

          <div className='lg:hidden mb-6 overflow-x-auto'>
            <div className='flex space-x-3 pb-2 min-w-max'>
              {tabs.map((tab) => {
                let label = tab.label;
                if (tab.id === 'account') label = 'Setup Wallet';
                if (tab.id === 'history') label = 'History';
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center justify-center px-4 py-1 text-sm rounded-full whitespace-nowrap ${
                      activeTab === tab.id
                        ? 'bg-blue-500 text-white'
                        : 'bg-white text-gray-600 border border-gray-200'
                    }`}
                  >
                    <span className='hidden sm:inline mr-1'>{tab.icon}</span>
                    <span className='font-medium'>{label}</span>
                  </button>
                );
              })}

              <button
                onClick={handleLogout}
                className='flex items-center justify-center px-4 py-2 text-sm rounded-full whitespace-nowrap bg-red-100 text-red-600 border border-red-200'
              >
                <span className='hidden sm:inline mr-1'>
                  <LogOut size={16} />
                </span>
                <span className='font-medium'>Logout</span>
              </button>
            </div>
          </div>

          <div className='flex-1'>
            <div className='bg-white rounded-md md:shadow-sm md:border md:border-gray-200 p-0 md:p-6 mb-10'>
              {tabs.find((tab) => tab.id === activeTab)?.component}
            </div>
          </div>
        </div>
      </div>
    </ProfileTabContext.Provider>
  );
};

export default ProfileTabs;
