import DashboardShell from '@/components/dashboard/dashboardShell';
import NotificationShell from '@/components/dashboard/notificationShell';

export default function DashboardLayout({ children }) {
  return (
    <DashboardShell>
      <NotificationShell>{children}</NotificationShell>
      {/* {children} */}
    </DashboardShell>
  );
}
