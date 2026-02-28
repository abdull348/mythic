import DashboardStats from '@/components/dashboard/home/dashboardStats';

export default function DashboardHome() {
  return (
    <div className='p-0 md:p-4'>
      <h1 className='text-2xl text-gray-900 font-bold mb-6'>
        Dashboard Overview
      </h1>
      <DashboardStats />
    </div>
  );
}
