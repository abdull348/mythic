import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search, Settings, Menu } from 'lucide-react';

const routeTitles = {
  '/dashboard': 'Home',
  '/dashboard/admins': 'Admins',
  '/dashboard/merchants': 'Partners',
  '/dashboard/cms': 'Customers',
  '/dashboard/users': 'Community',
  '/dashboard/questions': 'Library',
  '/dashboard/assessments': 'Assessments',
  '/dashboard/attempts': 'Training Attempts',
  '/dashboard/credit': 'Inflows',
  '/dashboard/debit': 'Outflows',
  '/dashboard/trading': 'Trading Model',
  '/dashboard/coin': 'Coin Exchangers',
  '/dashboard/gateways': 'Channels',
  '/dashboard/gpus': 'GPU',
  '/dashboard/projects': 'Projects',
  '/dashboard/settings': 'Preferences',
};

export default function Navbar({ toggleSidebar, isMobile, children }) {
  const pathname = usePathname();
  const [isSearchActive, setIsSearchActive] = useState(false);

  const currentTitle = routeTitles[pathname] || 'Dashboard';

  return (
    <header className='bg-white shadow-sm z-30'>
      <div className='flex items-center justify-between px-4 py-2'>
        <div className='flex items-center'>
          {isMobile && (
            <button
              onClick={toggleSidebar}
              className='mr-4 p-2 rounded-md hover:bg-gray-100'
            >
              <Menu className='w-5 h-5 text-gray-700' />
            </button>
          )}
          <h1 className='text-xl font-bold text-blue-950'>{currentTitle}</h1>
        </div>

        <div className='flex items-center space-x-4'>
          <div
            className={`relative ${
              isSearchActive ? 'w-64' : 'w-10'
            } transition-all duration-300`}
          >
            {isSearchActive ? (
              <input
                type='text'
                placeholder='Search...'
                className='w-full pl-10 pr-4 py-1 rounded-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-950'
                onBlur={() => setIsSearchActive(false)}
                autoFocus
              />
            ) : null}
            <button
              onClick={() => setIsSearchActive(true)}
              className={`absolute inset-y-0 left-0 flex items-center pl-3 ${
                isSearchActive ? 'pointer-events-none' : 'pointer-events-auto'
              }`}
            >
              <Search className='w-4 h-4 text-blue-950' />
            </button>
          </div>

          <Link href='/dashboard/settings'>
            <button className='p-2 rounded-full hover:bg-gray-100'>
              <Settings className='w-4 h-4 text-blue-950' />
            </button>
          </Link>
          {children}
        </div>
      </div>
    </header>
  );
}
