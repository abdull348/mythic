import React from 'react';

export default function StatCard({ value, label, color }) {
  const colorClasses = {
    indigo: 'bg-indigo-50 text-indigo-600 border border-indigo-100',
    green: 'bg-green-50 text-green-600 border border-green-200',
    amber: 'bg-amber-50 text-amber-600 border border-amber-100',
    red: 'bg-red-50 text-red-600 border border-red-100',
  };

  return (
    <div className={`${colorClasses[color]} p-3 rounded-lg text-center`}>
      <p className='text-xl font-bold'>{value}</p>
      <p className='text-xs mt-1'>{label}</p>
    </div>
  );
}
