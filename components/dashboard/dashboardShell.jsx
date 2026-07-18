'use client';
import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { usePathname, useRouter } from 'next/navigation';
import Navbar from './navbar';
import Sidebar from './sidebar';
import GoogleTranslate from '@/components/shared/GoogleTranslate';

export default function DashboardShell({ children }) {
  const { user, token } = useSelector((state) => state.user);
  const rehydrated = useSelector((state) => state.user._persist?.rehydrated);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [lang, setLang] = useState('en');
  const pathname = usePathname();
  const router = useRouter();

  const ALLOWED_DASHBOARD_ROLES = ['super-admin', 'admin', 'merchant'];

  const isAuthPage =
    pathname === '/dashboard/login' ||
    pathname === '/dashboard/register' ||
    pathname.startsWith('/dashboard/register/');

  useEffect(() => {
    const savedLang = localStorage.getItem('selectedLang') || 'en';
    setLang(savedLang);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (!mobile) {
        setSidebarOpen(true);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // Redirect role "user" or unauthenticated to "/"
  useEffect(() => {
    if (!isAuthPage && rehydrated) {
      const role = user?.role;
      if (!user || !token || !ALLOWED_DASHBOARD_ROLES.includes(role)) {
        router.replace('/');
      }
    }
  }, [user, token, pathname, rehydrated]);

  // If it's an auth page like login/register, render it plainly
  if (isAuthPage) {
    return (
      <div className='flex items-center justify-center min-h-screen p-4 bg-gradient-to-b from-indigo-100 via-indigo-50 to-white'>
        <div className='w-full max-w-lg'>{children}</div>
      </div>
    );
  }

  // Wait for persisted auth state to load before deciding access, to avoid
  // briefly bouncing an actually-logged-in admin before rehydration finishes
  if (!rehydrated) {
    return null;
  }

  // Fallback UI in case someone bypasses redirect temporarily
  if (!user || !token || !ALLOWED_DASHBOARD_ROLES.includes(user.role)) {
    return (
      <div className='flex items-center justify-center h-screen text-center'>
        <div>
          <h1 className='text-2xl font-bold mb-4 text-gray-600'>
            Access Denied
          </h1>
          <p className='text-gray-600'>
            You do not have permission to view this page.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className='flex h-screen bg-gray-50' lang={lang}>
      <Sidebar
        isOpen={sidebarOpen}
        toggleSidebar={toggleSidebar}
        isMobile={isMobile}
      />
      <div
        className={`flex-1 flex flex-col overflow-hidden ${
          !isMobile && sidebarOpen ? 'ml-[233px]' : 'ml-0'
        }`}
      >
        <Navbar
          toggleSidebar={toggleSidebar}
          isMobile={isMobile}
          sidebarOpen={sidebarOpen}
        >
          <div className='ml-auto mr-4'>
            <GoogleTranslate onLanguageChange={setLang} />
          </div>
        </Navbar>
        <main className='flex-1 overflow-y-auto'>{children}</main>
      </div>
    </div>
  );
}
