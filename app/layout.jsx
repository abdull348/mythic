'use client';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import { usePathname, useRouter } from 'next/navigation';
import useRefreshUserStats from '@/lib/hooks/user';
import ReduxProvider from '@/lib/redux/ReduxProvider';
import { Header, Footer } from '@/components/home';
import Sidebar from '@/components/home/sidebar';
import GoogleTranslate from '@/components/shared/GoogleTranslate';
import FloatingMenuButton from '@/components/shared/FloatingButton';
import { NotificationProvider } from '@/app/context/notificationContext';
import './globals.css';

export default function RootLayout({ children }) {
  const [lang, setLang] = useState('en');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const pathname = usePathname();

  const hideFloatingButton =
    ['/signin', '/signup', '/register'].includes(pathname) ||
    pathname.startsWith('/dashboard');

  return (
    <html lang={lang}>
      <head>
        <meta name='viewport' content='width=device-width, initial-scale=1.0' />
        <meta name='robots' content='index, follow' />
      </head>
      <body className='bg-gray-900 text-white antialiased'>
        <ReduxProvider>
          <NotificationProvider>
            <GoogleTranslateWrapper
              setLang={setLang}
              className='flex items-center'
            >
              <Sidebar
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
              />
              {!hideFloatingButton && <FloatingMenuButton />}

              <InnerApp>{children}</InnerApp>
              <Toaster position='top-right' />
            </GoogleTranslateWrapper>
          </NotificationProvider>
        </ReduxProvider>
      </body>
    </html>
  );
}

function GoogleTranslateWrapper({ children, setLang }) {
  const pathname = usePathname();
  const hideNavbarFooter =
    ['/signin', '/signup'].includes(pathname) ||
    pathname.startsWith('/dashboard');

  return (
    <>
      {!hideNavbarFooter && (
        <div className='fixed top-3 right-4 z-50'>
          <GoogleTranslate onLanguageChange={setLang} />
        </div>
      )}
      {children}
    </>
  );
}

function InnerApp({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useSelector((state) => state.user);
  const refreshStats = useRefreshUserStats();

  const publicRoutes = [
    '/signin',
    '/signup',
    '/forgot-password',
    '/dashboard/login',
    '/dashboard/register',
  ];

  const isOnPublicRoute = publicRoutes.some((route) =>
    pathname.startsWith(route)
  );

  useEffect(() => {
    if (!user) return;
    refreshStats();

    const role = user.role;
    if (isOnPublicRoute) {
      if (role === 'user') {
        if (user?.trainingDone.length !== 0) {
          router.replace('/');
        } else {
          const timeout = setTimeout(() => {
            router.replace('/training');
          }, 60000);
        }
      } else if (['admin', 'merchant', 'super-admin'].includes(role)) {
        router.replace('/dashboard');
      }
    }
  }, [user, pathname]);

  const hideNavbarFooter =
    ['/signin', '/signup'].includes(pathname) ||
    pathname.startsWith('/dashboard');

  return (
    <>
      {!hideNavbarFooter && <Header />}
      {children}
      {!hideNavbarFooter && <Footer />}
    </>
  );
}
