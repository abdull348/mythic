import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSelector } from 'react-redux';
import {
  Home,
  Users,
  X,
  ShieldUser,
  CreditCard,
  MessageSquare,
  BanknoteArrowUp,
  BanknoteArrowDown,
  ChartCandlestick,
  ClipboardList,
  CheckSquare,
  Cpu,
  FolderGit2,
  UserCog,
  LayoutDashboard,
  Replace,
} from 'lucide-react';
import Image from 'next/image';

const baseNavConfig = [
  {
    title: 'Dashboard',
    path: '/dashboard',
    icon: <Home className='w-4 h-4' />,
  },
  {
    title: 'Admins',
    path: '/dashboard/admins',
    icon: <UserCog className='w-4 h-4' />,
  },
  {
    title: 'Merchants',
    path: '/dashboard/merchants',
    icon: <ShieldUser className='w-4 h-4' />,
  },
  {
    title: 'CMS',
    path: '/dashboard/cms',
    icon: <LayoutDashboard className='w-4 h-4' />,
  },
  {
    title: 'Users',
    path: '/dashboard/users',
    icon: <Users className='w-4 h-4' />,
  },
  {
    title: 'Questions',
    path: '/dashboard/questions',
    icon: <MessageSquare className='w-4 h-4' />,
  },
  {
    title: 'Assessments',
    path: '/dashboard/assessments',
    icon: <ClipboardList className='w-4 h-4' />,
  },
  {
    title: 'Attempts',
    path: '/dashboard/attempts',
    icon: <CheckSquare className='w-4 h-4' />,
  },
  {
    title: 'Credit',
    path: '/dashboard/credit',
    icon: <BanknoteArrowUp className='w-4 h-4' />,
  },
  {
    title: 'Debit',
    path: '/dashboard/debit',
    icon: <BanknoteArrowDown className='w-4 h-4' />,
  },
  {
    title: 'Trading',
    path: '/dashboard/trading',
    icon: <ChartCandlestick className='w-4 h-4' />,
  },
  {
    title: 'Coin Exchange',
    path: '/dashboard/coin',
    icon: <Replace className='w-4 h-4' />,
  },
  {
    title: 'Gateways',
    path: '/dashboard/gateways',
    icon: <CreditCard className='w-4 h-4' />,
  },
  {
    title: 'GPU',
    path: '/dashboard/gpus',
    icon: <Cpu className='w-4 h-4' />,
  },
  {
    title: 'Projects',
    path: '/dashboard/projects',
    icon: <FolderGit2 className='w-4 h-4' />,
  },
];

export default function Sidebar({ isOpen, toggleSidebar, isMobile }) {
  const pathname = usePathname();
  const { user } = useSelector((state) => state.user);

  const handleLinkClick = () => {
    if (isMobile) {
      toggleSidebar();
    }
  };

  const navConfig = baseNavConfig.filter((item) => {
    if (user?.role === 'admin') {
      if (item.path === '/dashboard/admins') {
        return false;
      }
    }

    if (user?.role === 'merchant') {
      const hiddenPathsForMerchant = [
        '/dashboard/admins',
        '/dashboard/merchants',
      ];
      if (hiddenPathsForMerchant.includes(item.path)) {
        return false;
      }
    }

    return true;
  });

  return (
    <>
      {isMobile && isOpen && (
        <div
          className='fixed inset-0 bg-black/30 backdrop-blur-sm z-40'
          onClick={toggleSidebar}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 bg-white shadow-lg w-58 transition-transform duration-300 transform ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } ${!isMobile ? 'translate-x-0' : ''}`}
      >
        <div className='flex flex-col h-full'>
          <div className='flex items-center justify-between px-8 py-3.5'>
            <Link href='/'>
              <Image
                src='/nav_logo.png'
                alt='Logo'
                width={260}
                height={260}
                className='w-26 sm:w-22 xs:w-18 h-auto'
                priority
              />
            </Link>
            {isMobile && (
              <button
                onClick={toggleSidebar}
                className='p-1 rounded-md hover:bg-gray-100 transition'
              >
                <X className='w-5 h-5 text-gray-700' />
              </button>
            )}
          </div>

          <nav className='flex-1 overflow-y-auto px-2'>
            {navConfig.map((item) => {
              const isActive = pathname === item.path;
              return (
                <Link
                  key={item.path}
                  href={item.path}
                  onClick={handleLinkClick}
                  className={`relative flex items-center px-5 py-1.5 rounded-sm mb-0.5 border border-gray-100 transition-all duration-200 ${
                    isActive
                      ? 'bg-blue-50 text-blue-900 font-medium before:content-[""] before:absolute before:left-0 before:top-0 before:h-full before:w-1 before:bg-blue-700 before:rounded-r'
                      : 'text-gray-950 hover:bg-blue-50 hover:text-blue-900'
                  }`}
                >
                  <span className='text-lg mr-3 flex-shrink-0'>
                    {item.icon}
                  </span>
                  <span
                    className={`text-sm md:text-base ${
                      isActive ? 'font-medium' : 'font-normal'
                    }`}
                  >
                    {item.title}
                  </span>
                </Link>
              );
            })}
          </nav>

          <div className='px-8 py-1 border-t border-gray-100 bg-gray-50'>
            <div className='flex items-center'>
              <div className='w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center'>
                <span className='text-gray-600 font-medium'>
                  {user?.name?.charAt(0).toUpperCase() || 'A'}
                </span>
              </div>
              <div className='ml-3'>
                <p className='text-sm font-semibold text-gray-800 truncate'>
                  {user?.name || 'Admin User'}
                </p>
                <p
                  className='text-xs text-blue-900 bg-blue-50 rounded-md inline-block capitalize'
                  style={{ fontWeight: 500, backdropFilter: 'blur(4px)' }}
                >
                  {user?.role || 'Super Admin'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
