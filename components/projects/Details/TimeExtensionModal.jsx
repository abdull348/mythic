import { X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';

export const TimeExtensionModal = ({
  isOpen,
  onClose,
  request = { type: 'increase', hours: '', minutes: '' }, // Set increase as default
  setRequest,
  joinProjectId,
  onSuccess,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { user } = useSelector((state) => state.user);
  const [isVisible, setIsVisible] = useState(isOpen);

  useEffect(() => {
    setIsVisible(isOpen);
  }, [isOpen]);

  const handleTypeChange = (type) => {
    setRequest({ ...request, type });
  };

  const handleTimeChange = (field, value) => {
    let cleaned = value.replace(/[^0-9]/g, '');
    if (cleaned.length > 2) cleaned = cleaned.slice(0, 2);
    setRequest({ ...request, [field]: cleaned });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!request.type || !request.hours || !request.minutes) {
      setError('Please fill all fields');
      return;
    }
    if (!joinProjectId) {
      setError('Project record not found');
      return;
    }
    if (!user?.email) {
      setError('Authentication required');
      return;
    }
    
    setLoading(true);
    try {
      const res = await fetch('/api/join-project/time-extension', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.email}`,
        },
        body: JSON.stringify({
          joinProjectId,
          type: request.type,
          hours: Number(request.hours),
          minutes: Number(request.minutes),
        }),
      });
      
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || 'Request failed');
      } else {
        setRequest({ type: 'increase', hours: '', minutes: '' });
        onSuccess?.();
        onClose();
      }
    } catch (err) {
      setError('Network error');
    }
    setLoading(false);
  };

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(onClose, 150);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30"
        >
          <motion.div
            initial={{ scale: 0.95 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0.95 }}
            className="relative bg-white rounded-lg w-full max-w-xs p-5 shadow-sm border border-gray-200"
          >
            <button
              onClick={handleClose}
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 transition-colors"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-base font-medium text-gray-900 mb-3">
              Adjust Time
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex border-b border-gray-100 text-sm">
                <button
                  type="button"
                  onClick={() => handleTypeChange('increase')}
                  className={`pb-2 px-2 ${request.type === 'increase' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  Increase
                </button>
                <button
                  type="button"
                  onClick={() => handleTypeChange('decrease')}
                  className={`pb-2 px-2 ml-4 ${request.type === 'decrease' ? 'text-red-600 border-b-2 border-red-600' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  Decrease
                </button>
              </div>

              <div className="flex items-center justify-center space-x-2">
                <div className="flex items-center">
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="00"
                    value={request.hours || ''}
                    onChange={(e) => handleTimeChange('hours', e.target.value)}
                    className="w-12 px-2 py-1.5 text-center text-gray-900 border border-gray-200 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    required
                    maxLength={2}
                  />
                  <span className="ml-1 text-sm text-gray-500">h</span>
                </div>
                <span className="text-gray-300">:</span>
                <div className="flex items-center">
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="00"
                    value={request.minutes || ''}
                    onChange={(e) => handleTimeChange('minutes', e.target.value)}
                    className="w-12 px-2 py-1.5 text-center text-gray-900 border border-gray-200 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    required
                    maxLength={2}
                  />
                  <span className="ml-1 text-sm text-gray-500">m</span>
                </div>
              </div>

              {error && (
                <div className="text-xs text-red-500 text-center py-1">
                  {error}
                </div>
              )}

              <div className="flex space-x-2 pt-1">
                <button
                  type="button"
                  onClick={handleClose}
                  className="flex-1 px-3 py-1.5 text-sm text-gray-700 bg-white border border-gray-200 rounded hover:bg-gray-50"
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`flex-1 px-3 py-1.5 text-sm text-white rounded ${request.type === 'increase' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-red-600 hover:bg-red-700'}`}
                  disabled={loading}
                >
                  {loading ? '...' : 'Confirm'}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};