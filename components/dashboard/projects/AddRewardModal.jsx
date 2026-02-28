import { useState } from 'react';
import { X } from 'lucide-react';

export default function RewardModal({ isOpen, onClose, onSubmit }) {
  const [reward, setReward] = useState('');
  const [rewardType, setRewardType] = useState('coins');

  const handleSubmit = () => {
    onSubmit({ amount: reward, type: rewardType }); // ✅ send both
    setReward('');
    onClose();

    if (!isOpen) return null;

    return (
      <div className='fixed inset-0 z-50 bg-black/30 backdrop-blur-sm flex justify-center items-center'>
        <div className='bg-white rounded-xl p-6 w-full max-w-md shadow-xl'>
          <div className='flex justify-between items-center mb-5'>
            <h2 className='text-xl font-bold text-gray-800'>Assign Reward</h2>
            <button
              onClick={onClose}
              className='p-1 rounded-full hover:bg-gray-100 transition-colors'
            >
              <X className='w-5 h-5 text-gray-600' />
            </button>
          </div>

          <div className='flex items-center justify-between mb-5 p-3 bg-gray-50 rounded-lg'>
            <span className='text-sm font-medium text-gray-700'>
              Reward Type
            </span>
            <div className='flex items-center space-x-3'>
              <button
                onClick={() => setRewardType('coins')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  rewardType === 'coins'
                    ? 'bg-blue-50 text-blue-600 border border-blue-200'
                    : 'text-gray-500 border border-gray-200'
                }`}
              >
                Coins
              </button>
              <button
                onClick={() => setRewardType('usdt')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  rewardType === 'usdt'
                    ? 'bg-blue-50 text-blue-600 border border-blue-200'
                    : 'text-gray-500 border border-gray-200'
                }`}
              >
                USDT
              </button>
            </div>
          </div>

          <div className='mb-6'>
            <label className='block text-sm font-medium text-gray-700 mb-2'>
              {rewardType === 'coins' ? 'Coins Amount' : 'USDT Amount'}
            </label>
            <input
              type='number'
              value={reward}
              onChange={(e) => setReward(e.target.value)}
              placeholder={
                rewardType === 'coins'
                  ? 'Enter coins amount'
                  : 'Enter USDT amount'
              }
              min='0'
              step={rewardType === 'coins' ? '1' : '0.01'}
              className='w-full p-2 border border-gray-300 text-gray-600 text-sm rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent'
            />
            <div className='mt-1 text-xs text-gray-500'>
              {rewardType === 'coins'
                ? 'Enter whole number of coins'
                : 'Enter amount in USDT (supports decimals)'}
            </div>
          </div>

          <div className='flex gap-3'>
            <button
              onClick={onClose}
              className='flex-1 px-4 py-1.5 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors font-medium'
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={!reward || parseFloat(reward) <= 0}
              className={`flex-1 px-4 py-1.5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-md font-medium transition-all shadow-sm ${
                !reward || parseFloat(reward) <= 0 ? 'cursor-not-allowed' : ''
              }`}
            >
              Assign Reward
            </button>
          </div>
        </div>
      </div>
    );
  };
}
