import {
  ScanFace,
  Trash2,
  Clock,
  CheckCircle2,
  XCircle,
  PauseCircle,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';

const HEADERS = [
  'User',
  'Level',
  'Trading Model Name',
  'EPR',
  'Demand Amount',
  'Time',
  'Leverage',
  'Amount',
  'Position',
  'Portfolio Instruments',
  'Required Margin',
  'Available Margin',
  'Margin Depicit',
  'Status',
  'Actions',
];

export default function tradingTable({
  tradings,
  onView,
  onDelete,
  isLoading,
}) {
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [selectedtrading, setSelectedtrading] = React.useState(null);
  const [loading, setLoading] = React.useState(false);
  const [tradingList, settradingList] = useState(tradings);

  useEffect(() => {
    settradingList(tradings);
  }, [tradings]);

  const statusStyles = {
    pending: 'bg-yellow-100 text-yellow-800',
    completed: 'bg-green-100 text-green-800',
    declined: 'bg-red-100 text-red-800',
    consumed: 'bg-indigo-100 text-indigo-800',
    paused: 'bg-gray-100 text-gray-800',
  };

  const statusIcons = {
    Pending: <Clock className='w-3 h-3' />,
    Approved: <CheckCircle2 className='w-3 h-3' />,
    Declined: <XCircle className='w-3 h-3' />,
    Consumed: <CheckCircle2 className='w-3 h-3' />,
    Paused: <PauseCircle className='w-3 h-3' />,
  };

  const formatDuration = (duration) => {
    if (!duration) return '--';
    return typeof duration === 'string' ? duration : `${duration} hours`;
  };

  const formatCurrency = (amount) => {
    if (!amount) return '$0';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  return (
    <div className='bg-white rounded-md shadow-sm overflow-hidden border border-gray-100 mt-6'>
      <div className='overflow-x-auto'>
        <table className='min-w-full divide-y divide-gray-200'>
          <thead className='bg-gray-50'>
            <tr>
              {HEADERS.map((title, idx) => (
                <th
                  key={idx}
                  className={`px-6 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider ${
                    title === 'Actions' ? 'text-right' : 'text-left'
                  }`}
                >
                  {title}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className='bg-white divide-y divide-gray-200'>
            {isLoading ? (
              <tr>
                <td colSpan={5} className='py-10 text-center text-gray-500'>
                  <div className='flex justify-center items-center gap-2'>
                    <span className='h-6 w-6 animate-spin rounded-full border-2 border-blue-500 border-t-transparent'></span>
                    <span>Loading active tradings..</span>
                  </div>
                </td>
              </tr>
            ) : tradings.length === 0 ? (
              <tr>
                <td colSpan={6} className='py-10 text-center text-gray-500'>
                  No active trading.
                </td>
              </tr>
            ) : (
              tradingList.map((trading, index) => (
                <tr key={`${trading.id}-${index}`}>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {trading.userName}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {trading.level}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {trading.tradingModel}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {trading.erp}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {trading.demandAmount}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {trading.time}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {trading.leverage}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {trading.amount}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {trading.position}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {trading.portfolioInstrument}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {trading.requiredMargin}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {trading.availableMargin}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {trading.marginDepicit}
                  </td>

                  <td className='px-6 py-2'>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium capitalize ${
                        statusStyles[trading.status] ||
                        'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {statusIcons[trading.status]}
                      {trading.status || '--'}
                    </span>
                  </td>
                  <td className='px-6 py-3 whitespace-nowrap text-right text-sm font-medium'>
                    <button
                      className='text-indigo-600 hover:text-indigo-800 mr-4'
                      onClick={() => onView(trading)}
                      aria-label='View trading'
                    >
                      <ScanFace className='w-4 h-4' />
                    </button>
                    <button
                      className='text-red-600 hover:text-red-800'
                      onClick={() => onDelete(trading.id)}
                      aria-label='Delete trading'
                    >
                      <Trash2 className='w-4 h-4' />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
