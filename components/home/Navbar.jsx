import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { BellRing } from 'lucide-react';
import { useNotification } from '@/app/context/notificationContext';

const Header = () => {
  const pathname = usePathname();
  const { notifications } = useNotification();
  const unreadCount = notifications.filter((n) => !n.read).length;

  const getPageTitle = () => {
    if (pathname.includes('events')) return 'Events';
    if (pathname.includes('about')) return 'About Us';
    if (pathname.includes('contact')) return 'Contact Us';
    if (pathname.includes('profile')) return 'Profile';
    if (pathname.includes('training')) return 'Training';
    if (pathname.includes('gpu')) return 'TOPS Rental';
    if (pathname.includes('projects')) return 'AI Projects';
    if (pathname.includes('customer-services')) return 'Support';
    if (pathname.includes('terms-conditions')) return 'Terms & Conditions';
    if (pathname.includes('feedback')) return 'Feedback';
    if (pathname.includes('notification')) return 'Notifications';
    return 'Home';
  };

  return (
    <header className='bg-white backdrop-blur-md text-gray-800 top-0 z-12 sticky border-b border-gray-100 shadow-sm py-2.5'>
      <div className='max-w-7xl mx-auto px-3 sm:px-4 lg:px-8'>
        <div className='flex items-center justify-between'>
          <div className='flex-shrink-0 flex items-center space-x-2 pl-8 sm:pl-2'>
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
            <span className='text-md font-normal text-blue-950 hidden sm:flex'>
              | {getPageTitle()}
            </span>
          </div>

          <div className={`flex items-center custom-mr`}>
            <div className='hidden sm:flex items-center space-x-6'>
              <Link href='/notification' passHref>
                <button className='relative flex items-center justify-center cursor-pointer p-2 bg-gray-50 border border-gray-200 rounded-xl hover:bg-gray-100 hover:border-gray-300 transition-all duration-200 group'>
                  <BellRing className='h-5 w-5 text-blue-950 group-hover:text-blue-950 transition-colors' />
                  {unreadCount > 0 && (
                    <span className='absolute -top-1 -right-1 text-xs text-white bg-red-500 rounded-full h-4 w-4 flex items-center justify-center shadow-sm animate-pulse'>
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
