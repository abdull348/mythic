'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';

export default function RequireAuth({ children, roles, redirectTo = '/signin' }) {
  const router = useRouter();
  const user = useSelector((state) => state.user.user);
  const rehydrated = useSelector((state) => state.user._persist?.rehydrated);

  const authorized = !!user && (!roles || roles.includes(user.role));

  useEffect(() => {
    if (rehydrated && !authorized) {
      router.replace(redirectTo);
    }
  }, [rehydrated, authorized, router, redirectTo]);

  if (!rehydrated || !authorized) return null;

  return children;
}
