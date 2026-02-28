'use client';
import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';

export default function TradingCreateModal({
  isOpen,
  onClose,
  isEditMode = false,
  tradingToEdit = null,
  refreshData,
  onUpdate,
}) {
  const { user } = useSelector((state) => state.user);
  const [formData, setFormData] = useState({
    tradingName: '',
    EPR: '',
    time: '',
    leverage: '',
    amount: '',
    position: '',
    portfolioInstrument: '',
    market: '',
    realTimeProfit: '',
    visibleToLevels: [],
  });

  const [hours, setHours] = useState('');
  const [minutes, setMinutes] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEditMode && tradingToEdit) {
      let timeHours = '';
      let timeMinutes = '';

      if (tradingToEdit.time && tradingToEdit.time !== '--') {
        const timeParts = tradingToEdit.time.split(':');
        timeHours = timeParts[0] || '';
        timeMinutes = timeParts[1] || '';
      }

      setHours(timeHours);
      setMinutes(timeMinutes);

      setFormData({
        tradingName: tradingToEdit.tradingName || '',
        EPR: tradingToEdit.epr || tradingToEdit.EPR || '',
        time: tradingToEdit.time || '',
        leverage: tradingToEdit.leverage || '',
        amount: tradingToEdit.amount || '',
        position: tradingToEdit.position || '',
        portfolioInstrument: tradingToEdit.portfolioInstrument || '',
        market: tradingToEdit.market || '',
        realTimeProfit: tradingToEdit.realTimeProfit || '',
        visibleToLevels: tradingToEdit.visibleToLevels || [],
      });
    } else {
      resetForm();
    }
  }, [isEditMode, tradingToEdit, isOpen]);

  const resetForm = () => {
    setFormData({
      tradingName: '',
      EPR: '',
      time: '',
      leverage: '',
      amount: '',
      position: '',
      portfolioInstrument: '',
      market: '',
      realTimeProfit: '',
      visibleToLevels: [],
    });
    setHours('');
    setMinutes('');
  };

  const handleTimeChange = (h, m) => {
    setHours(h);
    setMinutes(m);

    let formatted = '';
    const hasHours = h && !isNaN(h);
    const hasMinutes = m && !isNaN(m);

    if (hasHours && hasMinutes) formatted = `${h}:${m.padStart(2, '0')}`;
    else if (hasHours) formatted = `${h}:00`;
    else if (hasMinutes) formatted = `0:${m.padStart(2, '0')}`;

    setFormData((prev) => ({ ...prev, time: formatted }));
  };

  useEffect(() => {
    const { amount, leverage, EPR } = formData;
    const eprString = String(EPR || '');
    const numericEPR = parseFloat(eprString.replace('%', '')) / 100 || 0;
    const numAmount = parseFloat(amount) || 0;
    const numLeverage = parseFloat(leverage) || 0;
    const position = numAmount * numLeverage;
    const realTimeProfit = numAmount * numericEPR * numLeverage;

    setFormData((prev) => ({
      ...prev,
      position: position || '',
      realTimeProfit: realTimeProfit || '',
    }));
  }, [formData.amount, formData.leverage, formData.EPR]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleLevelChange = (e) => {
    const { value, checked } = e.target;
    setFormData((prev) => {
      let updatedLevels = [...prev.visibleToLevels];
      if (checked) updatedLevels.push(value);
      else updatedLevels = updatedLevels.filter((lvl) => lvl !== value);
      return { ...prev, visibleToLevels: updatedLevels };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isEditMode && onUpdate) {
        const success = await onUpdate(formData);
        if (success) {
          onClose();
          if (refreshData) refreshData();
        }
      } else {
        const res = await fetch('/api/trading-model/create', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${user?.email}`,
          },
          body: JSON.stringify(formData),
        });

        if (!res.ok) throw new Error('Failed to create trading model');
        toast.success('Trading model created successfully!');

        onClose();
        if (refreshData) refreshData();
      }
    } catch (err) {
      console.error(
        `❌ Error ${isEditMode ? 'updating' : 'creating'} trading model:`,
        err
      );
      toast.error(
        `Failed to ${isEditMode ? 'update' : 'create'} trading model.`
      );
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  if (!isOpen) return null;

  const userLevels = [
    'intern',
    'junior',
    'advanced',
    'senior',
    'expert',
    'master',
  ];

  return (
    <div className='fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4'>
      <div className='bg-white rounded-md p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto'>
        <div className='flex justify-between items-center mb-6'>
          <h2 className='text-xl font-semibold text-gray-800'>
            {isEditMode ? 'Edit Trading Model' : 'Create Trading Model'}
          </h2>
          <button
            onClick={handleClose}
            className='text-gray-500 hover:text-gray-700'
          >
            <X className='w-6 h-6' />
          </button>
        </div>

        <form onSubmit={handleSubmit} className='space-y-4'>
          <div>
            <label className='block text-sm font-medium text-gray-700 mb-1'>
              Trading Name
            </label>
            <input
              type='text'
              name='tradingName'
              value={formData.tradingName}
              onChange={handleChange}
              className='w-full px-3 py-1.5 text-gray-700 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500'
              required
            />
          </div>

          <div className='grid grid-cols-1 md:grid-cols-2 gap-3'>
            <div>
              <label className='block text-sm font-medium text-gray-700 mb-1'>
                EPR (%)
              </label>
              <input
                type='text'
                name='EPR'
                placeholder='e.g. 1.15%'
                value={formData.EPR}
                onChange={handleChange}
                className='w-full px-3 py-1.5 text-gray-700 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500'
              />
            </div>

            <div>
              <label className='block text-sm font-medium text-gray-700 mb-1'>
                Time (Hours : Minutes)
              </label>
              <div className='flex gap-2'>
                <input
                  type='number'
                  placeholder='Hrs'
                  min='0'
                  value={hours}
                  onChange={(e) => handleTimeChange(e.target.value, minutes)}
                  className='w-1/2 px-3 py-1.5 text-gray-700 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500'
                />

                <input
                  type='number'
                  placeholder='Min'
                  min='0'
                  max='59'
                  value={minutes}
                  onChange={(e) => handleTimeChange(hours, e.target.value)}
                  className='w-1/2 px-3 py-1.5 text-gray-700 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500'
                />
              </div>
              {formData.time && (
                <p className='text-sm text-gray-500 mt-1'>
                  Selected:{' '}
                  <span className='font-semibold'>{formData.time}</span>
                </p>
              )}
            </div>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-2 gap-3'>
            <div>
              <label className='block text-sm font-medium text-gray-700 mb-1'>
                Amount (USD)
              </label>
              <input
                type='number'
                name='amount'
                value={formData.amount}
                onChange={handleChange}
                className='w-full px-3 py-1.5 text-gray-700 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 mb-1'>
                Leverage
              </label>
              <input
                type='number'
                name='leverage'
                value={formData.leverage}
                onChange={handleChange}
                className='w-full px-3 py-1.5 text-gray-700 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500'
              />
            </div>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-3 gap-3'>
            <div>
              <label className='block text-sm font-medium text-gray-700 mb-1'>
                Position
              </label>
              <input
                type='number'
                name='position'
                value={formData.position}
                readOnly
                className='w-full px-3 py-1.5 text-gray-700 bg-gray-100 border border-gray-300 rounded-md'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 mb-1'>
                Portfolio Instrument
              </label>
              <input
                type='text'
                name='portfolioInstrument'
                value={formData.portfolioInstrument}
                onChange={handleChange}
                placeholder='e.g. BTC/USD'
                className='w-full px-3 py-1.5 text-gray-700 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 mb-1'>
                Market
              </label>
              <input
                type='text'
                name='market'
                value={formData.market}
                onChange={handleChange}
                placeholder='Enter market name (e.g. Multi-Assets, Crypto, Forex...)'
                className='w-full px-3 py-1.5 text-gray-700 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500'
              />
            </div>
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 mb-1'>
              Real-Time Profit
            </label>
            <input
              type='number'
              name='realTimeProfit'
              value={formData.realTimeProfit}
              readOnly
              className='w-full px-3 py-1.5 text-gray-700 bg-gray-100 border border-gray-300 rounded-md'
            />
          </div>

          <div>
            <label className='block text-sm font-semibold text-gray-700 mb-2'>
              Visible To User Levels
            </label>
            <div className='flex flex-wrap gap-3'>
              {userLevels.map((level) => (
                <label
                  key={level}
                  className='flex items-center gap-2 text-sm text-gray-700'
                >
                  <input
                    type='checkbox'
                    value={level}
                    checked={formData.visibleToLevels.includes(level)}
                    onChange={handleLevelChange}
                    className='accent-blue-600'
                  />
                  {level.charAt(0).toUpperCase() + level.slice(1)}
                </label>
              ))}
            </div>
          </div>

          <div className='flex justify-end gap-3 pt-4'>
            <button
              type='button'
              onClick={handleClose}
              className='px-4 py-1.5 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50'
            >
              Cancel
            </button>
            <button
              type='submit'
              disabled={loading}
              className='px-4 py-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-60'
            >
              {loading
                ? isEditMode
                  ? 'Updating...'
                  : 'Saving...'
                : isEditMode
                ? 'Update Trading'
                : 'Create Trading'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
