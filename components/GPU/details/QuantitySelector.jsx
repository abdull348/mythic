import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useSearchParams } from 'next/navigation';
import { Plus, Minus, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

export default function QuantitySelector({ pricingOptions, gpuId, tier }) {
  const { user } = useSelector((state) => state.user);
  const searchParams = useSearchParams();
  const checkIsFreeTier = searchParams.get('free-tier') === 'true';
  const [isLoading, setIsLoading] = useState(false);
  const [quantities, setQuantities] = useState(
    Array(pricingOptions.length).fill(0)
  );
  const [orderStatus, setOrderStatus] = useState(null);

  useEffect(() => {
    if (!gpuId || !user?._id) return;
    fetchOrderStatus();
  }, [gpuId, user?._id]);

  const fetchOrderStatus = async () => {
    try {
      const res = await fetch(
        `/api/gpu/order/order-status?gpuId=${gpuId}&userId=${user._id}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${user.email}`,
          },
        }
      );
      const data = await res.json();
      if (
        !res.ok ||
        !['approved', 'pending', 'completed'].includes(data.status)
      ) {
        setOrderStatus(null);
        return;
      }

      if (data.status === 'pending' || data.status === 'completed') {
        setOrderStatus({ status: data.status, options: [] });
        return;
      }

      const approvedAt = new Date(data.approvedAt).getTime();
      const enrichedOptions = (data.selectedOptions || []).map((option) => {
        const totalHours = option.duration * option.quantity;
        const startTime = approvedAt;
        const endTime = startTime + totalHours * 60 * 60 * 1000;
        return { ...option, startTime, endTime };
      });

      const allCompleted = enrichedOptions.every(
        (option) => option.endTime <= Date.now()
      );
      if (allCompleted) {
        try {
          const patchRes = await fetch(
            `/api/gpu/order/status?gpuId=${gpuId}&userId=${user._id}&status=completed`,
            {
              method: 'PATCH',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${user.email}`,
              },
            }
          );
          if (patchRes.ok) fetchOrderStatus();
        } catch (err) {
          console.error('Auto-complete error:', err);
        }
        return;
      }

      setOrderStatus({ status: data.status, options: enrichedOptions });
    } catch (err) {
      console.error('Fetch order status error:', err);
      setOrderStatus(null);
    }
  };

  const increment = (i) => {
    const updated = [...quantities];
    updated[i]++;
    setQuantities(updated);
  };

  const decrement = (i) => {
    const updated = [...quantities];
    if (updated[i] > 0) updated[i]--;
    setQuantities(updated);
  };

  const formatRemainingTime = (endTime) => {
    const diff = endTime - Date.now();
    if (diff <= 0) return 'Completed';
    const hours = Math.floor(diff / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);
    return `${hours}h ${minutes}m ${seconds}s`;
  };

  const parseDurationToHours = (durationStr) => {
    if (typeof durationStr === 'number') return durationStr;
    const [hours, minutes] = durationStr.split(':').map(Number);
    return isNaN(hours) || isNaN(minutes) ? 0 : hours + minutes / 60;
  };

  const placeOrder = async (isTierFree) => {
    let selectedOptions;
    if (isTierFree) {
      selectedOptions = [
        {
          duration: parseDurationToHours(tier),
          price: 0,
          quantity: 1,
        },
      ];
    } else {
      selectedOptions = pricingOptions
        .map((option, i) =>
          quantities[i] > 0 ? { ...option, quantity: quantities[i] } : null
        )
        .filter(Boolean);

      if (selectedOptions.length === 0) {
        toast.error('Please select at least one option.');
        return;
      }
    }

    if (isLoading) return;

    setIsLoading(true);

    try {
      const res = await fetch('/api/gpu/order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.email}`,
        },
        body: JSON.stringify({
          gpus: [{ gpuId, selectedOptions }],
          isFreeTier: isTierFree,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Failed to place order');
        return;
      }
      toast.success('Order placed! Awaiting approval');
      setQuantities(Array(pricingOptions.length).fill(0));
      fetchOrderStatus();
    } catch (err) {
      console.error('Order error:', err);
      toast.error('Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className='space-y-3'>
      {orderStatus?.status === 'pending' ? (
        <div className='bg-yellow-50 border border-yellow-300 p-4 rounded-lg text-center'>
          <h3 className='text-yellow-800 font-semibold'>Order Pending</h3>
          <p className='text-yellow-700 text-sm mt-1'>Awaiting approval...</p>
        </div>
      ) : orderStatus?.status === 'approved' ? (
        <div className='space-y-3'>
          {orderStatus.options.map((option, i) => {
            const progress = Math.min(
              ((Date.now() - option.startTime) /
                (option.endTime - option.startTime)) *
                100,
              100
            );
            return (
              <div
                key={i}
                className='bg-white p-4 rounded-lg border border-gray-200'
              >
                <div className='flex justify-between text-sm'>
                  <span className='font-medium text-gray-800'>
                    {option.duration}h × {option.quantity}
                  </span>
                  <span className='text-green-600 font-semibold'>Active</span>
                </div>
                <div className='w-full h-1.5 bg-gray-200 rounded-full mt-2'>
                  <div
                    className='h-1.5 bg-indigo-500 rounded-full'
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className='text-xs text-gray-500 mt-1 font-mono'>
                  {formatRemainingTime(option.endTime)}
                </p>
              </div>
            );
          })}
        </div>
      ) : checkIsFreeTier ? (
        <div className='space-y-4'>
          <p className='text-indigo-700 text-sm'>
            You are in <strong>Free Tier</strong> mode.
          </p>
          <button
            onClick={() => placeOrder(true)}
            className='w-full bg-yellow-500 hover:bg-yellow-600 text-white py-2.5 rounded-lg font-semibold transition'
          >
            Lease Free Tier
          </button>
          <p className='text-gray-500 text-xs text-center'>
            Duration: {tier || '00:00'} (hh:mm)
          </p>
        </div>
      ) : (
        <>
          {pricingOptions.map((option, i) => (
            <div
              key={i}
              className='flex items-center justify-between bg-white p-3 rounded-lg border border-gray-200 shadow-sm hover:shadow transition'
            >
              <span className='font-semibold text-green-600 w-16'>
                {option.duration} h
              </span>
              <span className='text-red-500 font-medium w-12 text-center'>
                ${option.price}
              </span>
              <div className='flex items-center gap-2'>
                <button
                  onClick={() => decrement(i)}
                  className='w-7 h-7 rounded-full bg-gray-200 text-gray-600 hover:bg-gray-300 flex items-center justify-center'
                >
                  <Minus size={14} />
                </button>
                <span className='w-6 text-center font-medium text-gray-600'>
                  {quantities[i]}
                </span>
                <button
                  onClick={() => increment(i)}
                  className='w-7 h-7 rounded-full bg-indigo-100  text-indigo-600 hover:bg-indigo-200 flex items-center justify-center'
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>
          ))}
          <button
            onClick={() => placeOrder(false)}
            disabled={isLoading}
            aria-busy={isLoading}
            className={`w-full text-white py-2 rounded-md font-semibold transition flex items-center justify-center gap-2 mt-4
    ${
      isLoading
        ? 'bg-emerald-600 cursor-not-allowed'
        : 'bg-emerald-600 hover:bg-emerald-700'
    }
  `}
          >
            {isLoading ? (
              <RefreshCw size={16} className='animate-spin' />
            ) : (
              <RefreshCw size={16} />
            )}
            {isLoading ? 'Processing...' : 'Lease'}
          </button>
        </>
      )}
    </div>
  );
}
