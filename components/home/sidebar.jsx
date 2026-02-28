'use client';
import Link from 'next/link';
import {
  X,
  Microchip,
  Home,
  UserRoundCog,
  Briefcase,
  BellRing,
  ChartCandlestick,
  Blocks,
  Phone,
  Info,
  Twitter,
  Facebook,
  Linkedin,
} from 'lucide-react';

const Sidebar = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const menuItems = [
    { name: 'Home', href: '/', icon: Home },
    { name: 'About Us', href: '/about', icon: Info },
    { name: 'Profile', href: '/profile', icon: UserRoundCog },
    { name: 'Notification', href: '/notification', icon: BellRing },
    { name: 'Trading', href: '/trading', icon: ChartCandlestick },
    { name: 'Training', href: '/training', icon: Blocks },
    { name: 'GPU', href: '/gpu', icon: Microchip },
    { name: 'Projects', href: '/projects', icon: Briefcase },
    { name: 'Contact Us', href: '/contact', icon: Phone },
  ];

  const socialIcons = [
    { href: 'https://x.com/mythicinc', Icon: Twitter, name: 'Twitter' },
    {
      href: 'https://www.facebook.com/mythicinc/',
      Icon: Facebook,
      name: 'Facebook',
    },
    {
      href: 'https://www.linkedin.com/company/mythic-ai',
      Icon: Linkedin,
      name: 'LinkedIn',
    },
  ];

  return (
    <div className='fixed inset-0 z-50 flex justify-start'>
      <div
        className='absolute inset-0 bg-black/50 backdrop-blur-sm z-40'
        onClick={onClose}
      ></div>

      <div className='relative z-50 w-70 max-w-full bg-white h-full shadow-xl flex flex-col'>
        <div className='flex items-center justify-between py-4 px-8 border-b border-gray-200'>
          <h2 className='text-2xl font-semibold text-gray-800'>Menu</h2>
          <button
            className='p-2 bg-gray-100 text-gray-700 rounded-full hover:text-black transition-colors'
            onClick={onClose}
          >
            <X className='h-4 w-4' />
          </button>
        </div>

        <nav className='flex-1 overflow-y-auto px-6 py-4'>
          <ul className='space-y-3'>
            {menuItems.map((item) => (
              <li key={item.name}>
                <Link
                  href={item.href}
                  className='flex items-center gap-4 p-2 rounded-md text-blue-950 hover:bg-blue-50 transition-all'
                  onClick={onClose}
                >
                  <item.icon className='h-4 w-4' />
                  <span className='text-md'>{item.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className='px-6 py-4 border-t border-gray-200'>
          <div className='flex justify-center space-x-4'>
            {socialIcons.map(({ href, Icon, name }) => (
              <Link
                key={name}
                href={href}
                target='_blank'
                rel='noopener noreferrer'
                className='w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-gray-700 hover:bg-blue-50 hover:text-blue-800 transition-all duration-300'
                aria-label={name}
              >
                <Icon className='w-5 h-5' />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
