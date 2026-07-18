'use client';
import { ProfileTabs } from '@/components/profile';
import RequireAuth from '@/components/shared/RequireAuth';

export default function ProfilePage() {
  return (
    <RequireAuth>
      <ProfileTabs />
    </RequireAuth>
  );
}
