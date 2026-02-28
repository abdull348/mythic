'use client';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import {
  Users,
  ShieldCheck,
  UserCog,
  ArrowDownCircle,
  ArrowUpCircle,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
} from 'recharts';

const DashboardStats = () => {
  const { user } = useSelector((state) => state.user);

  const [counts, setCounts] = useState({
    users: 0,
    admins: 0,
    merchants: 0,
    deposits: 0,
    withdrawals: 0,
  });

  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCounts = async () => {
      try {
        setLoading(true);
        const res = await fetch('/api/user/get?user=userCount', {
          headers: {
            Authorization: `Bearer ${user.email}`,
          },
        });

        const data = await res.json();
        if (res.ok) {
          setCounts(data.counts);

          const generatedData = [
            {
              name: 'Jan',
              users: Math.floor(Math.random() * 100),
              merchants: Math.floor(Math.random() * 50),
              deposits: Math.floor(Math.random() * 1000),
              withdrawals: Math.floor(Math.random() * 800),
            },
            {
              name: 'Feb',
              users: Math.floor(Math.random() * 120),
              merchants: Math.floor(Math.random() * 60),
              deposits: Math.floor(Math.random() * 1200),
              withdrawals: Math.floor(Math.random() * 900),
            },
            {
              name: 'Mar',
              users: Math.floor(Math.random() * 140),
              merchants: Math.floor(Math.random() * 70),
              deposits: Math.floor(Math.random() * 1400),
              withdrawals: Math.floor(Math.random() * 1000),
            },
            {
              name: 'Apr',
              users: Math.floor(Math.random() * 160),
              merchants: Math.floor(Math.random() * 80),
              deposits: Math.floor(Math.random() * 1600),
              withdrawals: Math.floor(Math.random() * 1100),
            },
            {
              name: 'May',
              users: Math.floor(Math.random() * 180),
              merchants: Math.floor(Math.random() * 90),
              deposits: Math.floor(Math.random() * 1800),
              withdrawals: Math.floor(Math.random() * 1200),
            },
            {
              name: 'Jun',
              users: Math.floor(Math.random() * 200),
              merchants: Math.floor(Math.random() * 100),
              deposits: Math.floor(Math.random() * 2000),
              withdrawals: Math.floor(Math.random() * 1300),
            },
          ];

          setChartData(generatedData);
        } else {
          console.error('Failed to fetch counts:', data.message);
        }
      } catch (error) {
        console.error('Error fetching counts:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCounts();
  }, [user.email]);

  const getFilteredData = () => {
    if (user.role === 'merchant') {
      return chartData.map(({ name, deposits, withdrawals }) => ({
        name,
        deposits,
        withdrawals,
      }));
    } else if (user.role === 'admin') {
      return chartData.map(
        ({ name, users, merchants, deposits, withdrawals }) => ({
          name,
          users,
          merchants,
          deposits,
          withdrawals,
        })
      );
    }
    return chartData;
  };

  const filteredChartData = getFilteredData();

  if (loading) {
    return (
      <div className='flex justify-center items-center h-64'>
        <div className='animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500'></div>
      </div>
    );
  }

  return (
    <div className='space-y-6'>
      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5 mb-8'>
        {[
          {
            key: 'users',
            title: 'Users',
            value: counts.users,
            icon: <Users className='w-5 h-5' />,
            iconColor: 'text-blue-700',
            bgColor: 'bg-blue-100',
          },
          {
            key: 'merchants',
            title: 'Active Merchants',
            value: counts.merchants,
            icon: <ShieldCheck className='w-5 h-5' />,
            iconColor: 'text-green-700',
            bgColor: 'bg-green-100',
          },
          {
            key: 'admins',
            title: 'Admins',
            value: counts.admins,
            icon: <UserCog className='w-5 h-5' />,
            iconColor: 'text-purple-700',
            bgColor: 'bg-purple-100',
          },
          {
            key: 'deposits',
            title: 'Deposits',
            value: counts.deposits || 0,
            icon: <ArrowDownCircle className='w-5 h-5' />,
            iconColor: 'text-emerald-700',
            bgColor: 'bg-emerald-100',
          },
          {
            key: 'withdrawals',
            title: 'Withdrawals',
            value: counts.withdrawals || 0,
            icon: <ArrowUpCircle className='w-5 h-5' />,
            iconColor: 'text-amber-700',
            bgColor: 'bg-amber-100',
          },
        ]
          .filter((stat) => {
            if (
              user.role === 'merchant' &&
              ['admins', 'merchants'].includes(stat.key)
            )
              return false;
            if (user.role === 'admin' && stat.key === 'admins') return false;
            return true;
          })
          .map((stat, index) => (
            <div
              key={index}
              className='bg-white rounded-xl p-5 shadow-sm border border-gray-100'
            >
              <div className='flex justify-between items-center'>
                <div>
                  <p className='text-sm font-medium text-gray-700'>
                    {stat.title}
                  </p>
                  <h3 className='text-2xl font-bold text-gray-800 mt-1'>
                    {stat.value}
                  </h3>
                </div>
                <div
                  className={`p-3 rounded-full ${stat.bgColor} ${stat.iconColor}`}
                >
                  {stat.icon}
                </div>
              </div>
            </div>
          ))}
      </div>

      <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
        <div className='bg-white p-4 rounded-xl shadow-sm border border-gray-100'>
          <h3 className='text-lg font-semibold text-gray-800 mb-4'>
            User Growth
          </h3>
          <div className='h-80'>
            <ResponsiveContainer width='100%' height='100%'>
              <BarChart data={filteredChartData}>
                <CartesianGrid strokeDasharray='3 3' />
                <XAxis dataKey='name' />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey='users' fill='#3b82f6' name='Users' />
                {user.role !== 'merchant' && (
                  <Bar dataKey='merchants' fill='#10b981' name='Merchants' />
                )}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className='bg-white p-4 rounded-xl shadow-sm border border-gray-100'>
          <h3 className='text-lg font-semibold text-gray-800 mb-4'>
            Financial Overview
          </h3>
          <div className='h-80'>
            <ResponsiveContainer width='100%' height='100%'>
              <AreaChart data={filteredChartData}>
                <CartesianGrid strokeDasharray='3 3' />
                <XAxis dataKey='name' />
                <YAxis />
                <Tooltip />
                <Legend />
                <Area
                  type='monotone'
                  dataKey='deposits'
                  stackId='1'
                  stroke='#10b981'
                  fill='#10b981'
                  fillOpacity={0.2}
                  name='Deposits'
                />
                <Area
                  type='monotone'
                  dataKey='withdrawals'
                  stackId='1'
                  stroke='#ef4444'
                  fill='#ef4444'
                  fillOpacity={0.2}
                  name='Withdrawals'
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardStats;
