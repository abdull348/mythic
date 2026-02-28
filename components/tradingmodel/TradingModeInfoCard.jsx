'use client';
import { useState } from 'react';
import Link from 'next/link';
import CompensationAgreement from './CompensationAgreement';
import toast from 'react-hot-toast';
import { useSelector } from 'react-redux';

export default function TradingModeInfoCard({
  tradingId,
  tradingname,
  time,
  leverage,
  epr,
  amount,
  status,
  onAccept,
}) {
  const [showModal, setShowModal] = useState(false);

  const [loading, setLoading] = useState(false);
  const { user } = useSelector((state) => state.user);

  async function handleJoinTradingModel() {
    try {
      setLoading(true);

      const res = await fetch('/api/trading-model/join', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.email}`,
        },
        body: JSON.stringify({ tradingModelId: tradingId }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || 'Failed to request trading model join');
        return;
      }

      toast.success('Join request sent successfully and awaiting approval.');

      if (onAccept) onAccept(tradingname);
    } catch (err) {
      toast.error('Something went wrong while requesting join.');
    } finally {
      setLoading(false);
      setShowModal(false);
    }
  }

  function Stat({ label, value }) {
    return (
      <div className='flex flex-col items-center bg-white rounded-xl p-2 md:p-4 shadow-sm'>
        <p className='font-semibold text-gray-700 text-sm md:text-base mb-1'>
          {label}
        </p>
        <p className='text-gray-600 text-sm'>{value}</p>
      </div>
    );
  }

  return (
    <div className='bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md transition-transform'>
      <div className='px-5 py-4 bg-gradient-to-r from-indigo-50 to-violet-50 flex items-center justify-between'>
        <div className='flex items-center gap-3'>
          <div className='flex items-center justify-center w-10 h-10 rounded-lg bg-white'>
            <svg width='20' height='20' viewBox='0 0 24 24' fill='indigo'>
              <rect x='3' y='7' width='3' height='16' rx='0.5' />
              <rect x='9' y='3' width='3' height='20' rx='0.5' />
              <rect x='15' y='11' width='3' height='12' rx='0.5' />
            </svg>
          </div>

          <div>
            <h1 className='text-lg md:text-xl text-gray-700 font-semibold leading-tight'>
              {tradingname}{' '}
              <span className='font-normal text-sm'>Trading Model</span>
            </h1>
          </div>
        </div>
      </div>

      <div className='grid grid-cols-2 md:grid-cols-4 gap-4 p-5 text-center'>
        <Stat label='Time' value={time || '--'} />
        <Stat label='Leverage' value={`${leverage || '--'}x`} />
        <Stat label='EPR' value={`${epr || '--'}%`} />
        <Stat label='Demand Amount' value={`$${amount || '--'}`} />
      </div>

      <div className='flex flex-col sm:flex-row items-center justify-between p-5 gap-4 pb-5'>
        <div className='flex flex-col sm:flex-row items-center gap-3'>
          {status === 'available' && (
            <button
              onClick={() => setShowModal(true)}
              disabled={loading}
              className={`px-5 py-1.5 rounded-md text-white text-sm md:text-base ${
                loading
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-indigo-500 hover:bg-indigo-600'
              }`}
            >
              {loading ? 'Processing...' : 'Get Eligibility'}
            </button>
          )}

          {status === 'pending' && (
            <div className='px-5 py-1.5 rounded-md bg-yellow-100 text-yellow-800 text-sm md:text-base inline-block'>
              Pending Approval
            </div>
          )}

          {(status === 'in_progress' || status === 'approved') && (
            <Link
              href={`/trading/${tradingId}`}
              className='px-5 py-1.5 rounded-md bg-green-600 hover:bg-green-700 text-white text-sm md:text-base inline-block'
            >
              View Model
            </Link>
          )}

          {status === 'completed' && (
            <Link
              href={`/trading/${tradingId}`}
              className='px-5 py-1.5 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-sm md:text-base inline-block'
            >
              View Results
            </Link>
          )}
        </div>

        <div className='text-center sm:text-right'>
          <p className='font-medium text-gray-700'>Performance Snapshot</p>
          <p className='text-xs text-gray-500'>
            Backtest and live signals available on request
          </p>
        </div>
      </div>

      {showModal && (
        <CompensationAgreement
          onClose={() => setShowModal(false)}
          onAccept={handleJoinTradingModel}
        />
      )}
    </div>
  );
}
