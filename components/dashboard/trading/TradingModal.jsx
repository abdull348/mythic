'use client';
import { X, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { useState } from 'react';

export default function TradingModal({
  isOpen,
  onClose,
  trading,
  onApprove,
  onDecline,
}) {
  // const [timeRemaining, setTimeRemaining] = useState('--');
  // const getEndTimeMs = () => {
  //   if (!trading?.endTime) return null;
  //   if (typeof trading.endTime === 'number') return trading.endTime;
  //   if (typeof trading.endTime === 'string') return Date.parse(trading.endTime);
  //   return null;
  // };

  // useEffect(() => {
  //   const endTimeMs = getEndTimeMs();
  //   if (!endTimeMs) return;

  //   const interval = setInterval(() => {
  //     const diff = endTimeMs - Date.now();
  //     if (diff <= 0) {
  //       setTimeRemaining('Completed');
  //       clearInterval(interval);
  //       return;
  //     }
  //     const days = Math.floor(diff / (24 * 3600000));
  //     const hours = Math.floor((diff % (24 * 3600000)) / 3600000);
  //     const minutes = Math.floor((diff % 3600000) / 60000);
  //     const seconds = Math.floor((diff % 60000) / 1000);

  //     setTimeRemaining(
  //       [
  //         days > 0 ? `${days}d` : null,
  //         hours > 0 ? `${hours}h` : null,
  //         `${minutes}m`,
  //         `${seconds}s`,
  //       ]
  //         .filter(Boolean)
  //         .join(' ')
  //     );
  //   }, 1000);

  //   return () => clearInterval(interval);
  // }, [trading?.endTime]);

  if (!isOpen || !trading) return null;
  // const updateStatus = async (status) => {
  //   setLoading(true);
  //   setError(null);
  //   try {
  //     const res = await fetch('/api/trading-status', {
  //       method: 'POST',
  //       headers: { 'Content-Type': 'application/json' },
  //       body: JSON.stringify({
  //         tradingId: trading.id,
  //         userId: trading.userId,
  //         status,
  //       }),
  //     });

  //     if (!res.ok) {
  //       const data = await res.json();
  //       throw new Error(data.error || 'Failed to update status');
  //     }

  //     const data = await res.json();
  //     if (onStatusChange) onStatusChange(data.data);
  //   } catch (err) {
  //     setError(err.message);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  // const formatCurrency = (val) =>
  //   val !== undefined && val !== null ? `$${val.toLocaleString()}` : '—';

  // const formatPercentage = (val) =>
  //   val !== undefined && val !== null ? `${val}%` : '—';

  // const formatDuration = (val) =>
  //   val !== undefined && val !== null ? `${val} days` : '—';

  const detailField = (label, value) => (
    <div className='bg-gray-50 rounded-md px-4 py-2 shadow-sm border'>
      <h3 className='text-xs font-semibold text-gray-500'>{label}</h3>
      <p className='text-sm text-gray-900 break-words'>{value ?? '—'}</p>
    </div>
  );

  const renderStatusBadge = () => {
    const status = trading.status || 'Pending';
    const statusStyles = {
      Approved: 'bg-green-100 text-green-800',
      Declined: 'bg-red-100 text-red-800',
      Pending: 'bg-yellow-100 text-yellow-800',
      Consumed: 'bg-indigo-100 text-indigo-800',
    };

    return (
      <span
        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${
          // statusStyles[trading.status] || 'bg-gray-100 text-gray-800'
          statusStyles[status] || 'bg-gray-100 text-gray-800'
        }`}
      >
        {/* {trading.status === 'Consumed' && <Clock className='w-3 h-3' />}
        {trading.status === 'Approved' && <CheckCircle2 className='w-3 h-3' />}
        {trading.status === 'Declined' && <XCircle className='w-3 h-3' />}
        {trading.status} */}
        {status === 'Consumed' && <Clock className='w-3 h-3' />}
        {status === 'Approved' && <CheckCircle2 className='w-3 h-3' />}
        {status === 'Declined' && <XCircle className='w-3 h-3' />}
        {status}
      </span>
    );
  };

  return (
    <div className='fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center px-4'>
      <div className='bg-white rounded-xl w-full max-w-lg shadow-lg max-h-[90vh] flex flex-col overflow-hidden animate-fadeIn'>
        {/* Header */}
        <div className='flex justify-between items-center px-6 py-4 border-b'>
          <h2 className='text-xl font-bold text-gray-800'>
            {/* trading Order Details */}
            Trading Model Details
          </h2>
          <button
            onClick={onClose}
            className='text-gray-500 hover:text-gray-700 transition'
          >
            <X className='w-5 h-5' />
          </button>
        </div>

        {/* Scrollable Details */}
        <div className='flex-1 overflow-y-auto px-6 py-3 space-y-2'>
          {/* {detailField('Customer', trading.customerName)}
          {detailField('GPU', trading.tradingName)}
          {detailField('Compute Power', trading.computingPower)}
          {detailField('Duration', formatDuration(trading.tradingDuration))}
          {detailField('Budget', formatCurrency(trading.tradingBudget))}
          {detailField(
            'Security Deposit',
            formatCurrency(trading.securityDeposit)
          )}
          {detailField('Profit %', formatPercentage(trading.profitPercentage))} */}
          {detailField('Trader Name', trading.userName)}
          {detailField('Trader Email', trading.level)}
          {detailField('Trading Model', trading.tradingModel)}
          {detailField('EPR', trading.erp)}
          {detailField('Leverage', `${trading.leverage}x`)}
          {detailField('Demand Amount', `$${trading.demandAmount}`)}
          {detailField('Amount', `$${trading.amount}`)}
          {detailField('Position', `$${trading.position}`)}
          {detailField('Portfolio Instruments', trading.portfolioInstrument)}
          {detailField('Required Margin', trading.requiredMargin)}
          {detailField('Available Margin', trading.availableMargin)}
          {detailField('Margin Deficit', trading.marginDepicit)}
          {detailField('Time Remaining', trading.time)}
          {detailField('Status', renderStatusBadge())}

          {/* {trading.status === 'Consumed' &&
            detailField('Time Remaining', timeRemaining)} */}
        </div>

        {/* Footer Buttons */}
        {/* {trading.status === 'pending' && ( */}
        {trading.status?.toLowerCase() === 'pending' && (
          <div className='px-6 py-4 border-t flex gap-4 bg-white'>
            <button
              // onClick={() =>
              //   onApprove(trading.id, trading.userId, trading.tradingJoinId)
              // }
              onClick={() => onApprove(trading.id)}
              className='flex-1 flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white py-1.5 rounded-md shadow-sm transition'
            >
              <CheckCircle2 className='w-4 h-4' />
              Approve
            </button>
            <button
              onClick={() => onDecline(trading.id, trading.userId)}
              className='flex-1 flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white py-1.5 rounded-md shadow-sm transition'
            >
              <XCircle className='w-4 h-4' />
              Decline
            </button>
          </div>
        )}
      </div>

      <style>{`
        @keyframes fadeIn {
          0% { opacity: 0; transform: scale(0.95); }
          100% { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
}
