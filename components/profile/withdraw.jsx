import toast from 'react-hot-toast';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Eye, EyeOff, X } from 'lucide-react';
import WalletBalance from './walletBalance';

const Withdraw = ({ walletBalance, currency }) => {
  const { user } = useSelector((state) => state.user);

  const [formData, setFormData] = useState({
    amount: '',
    password: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [gateways, setGateways] = useState([]);
  const [selectedMethod, setSelectedMethod] = useState(null);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const fetchGateways = async () => {
      try {
        const res = await fetch('/api/account-detail', {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${user.email}`,
          },
        });

        const data = await res.json();

        if (Array.isArray(data)) {
          setGateways(data.filter((g) => g.status === 'approved'));
        } else {
          setGateways([]);
        }
      } catch (error) {
        setGateways([]);
      }
    };

    fetchGateways();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const newErrors = {};

    if (!selectedMethod) {
      newErrors.method = 'Please select a payment method';
    }
    if (!formData.amount) {
      newErrors.amount = 'Amount is required';
    }
    if (!formData.password) {
      newErrors.password = 'Withdrawal password is required';
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    setShowConfirmation(true);
  };

  const confirmWithdrawal = async () => {
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/transactions/withdrawal', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.email}`,
        },
        body: JSON.stringify({
          methodType: selectedMethod.methodType,
          amount: parseFloat(formData.amount),
          withdrawPassword: formData.password,
          accountDocumentId: selectedMethod.id,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Withdrawal failed');
      }

      toast.success('Withdrawal Request Submitted Successfully!');

      setFormData({
        amount: '',
        password: '',
      });
      setSelectedMethod(null);
      setShowConfirmation(false);
    } catch (error) {
      alert(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className='max-w-4xl mx-auto p-0 md:p-6'>
      <WalletBalance />

      <div className='bg-white rounded-md shadow-sm border border-gray-200 overflow-hidden'>
        <form onSubmit={handleSubmit}>
          <div className='p-6 md:p-8 space-y-6'>
            <h2 className='text-xl font-bold text-gray-900'>Withdraw Funds</h2>

            <div>
              <label className='block text-sm font-medium text-gray-700 mb-2'>
                Select Payment Method
              </label>

              {gateways.length === 0 ? (
                <div className='text-center py-8 border border-dashed rounded-lg'>
                  <p className='text-gray-500 mb-2'>No saved payment methods</p>
                  <p className='text-sm text-gray-400'>
                    Please add a payment method in the Account Setup section
                  </p>
                </div>
              ) : (
                <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                  {gateways.map((g) => {
                    const isCrypto = g.method?.toLowerCase().includes('crypto');
                    const isRevolut = g.details?.bankType === 'revolut';

                    return (
                      <div
                        key={g.id}
                        onClick={() =>
                          setSelectedMethod({
                            id: g.id,
                            methodType: isCrypto
                              ? 'cryptocurrency'
                              : 'bankTransfer',
                            display: isCrypto
                              ? g.details?.walletAddress
                              : `${g.details?.accountHolderName} - ${g.details?.IBAN}`,
                          })
                        }
                        className={`border rounded-lg p-4 cursor-pointer ${
                          selectedMethod?.id === g.id
                            ? 'ring-1 ring-indigo-300 border-indigo-300 bg-indigo-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className='flex items-start'>
                          <span className='text-xl mr-3'>
                            {isCrypto ? '🪙' : '🏦'}
                          </span>
                          <div className='flex-1'>
                            <h4 className='font-medium text-gray-800'>
                              {g.name ||
                                (isCrypto
                                  ? 'Crypto Wallet'
                                  : isRevolut
                                  ? 'Revolut Account'
                                  : 'Bank Account')}
                            </h4>

                            {isCrypto ? (
                              <div className='mt-1'>
                                <p className='text-xs text-gray-500'>
                                  Wallet Address
                                </p>
                                <p className='text-sm font-mono text-gray-600 break-all'>
                                  {g.details?.walletAddress ||
                                    'No address provided'}
                                </p>
                              </div>
                            ) : (
                              <div className='mt-1 space-y-1'>
                                <div>
                                  <p className='text-xs text-gray-500'>
                                    Account Holder
                                  </p>
                                  <p className='text-sm text-gray-600'>
                                    {g.details?.accountHolderName || 'N/A'}
                                  </p>
                                </div>
                                <div>
                                  <p className='text-xs text-gray-500'>IBAN</p>
                                  <p className='text-sm font-mono text-gray-600'>
                                    {g.details?.IBAN || 'N/A'}
                                  </p>
                                </div>
                                {!isRevolut && (
                                  <>
                                    <div>
                                      <p className='text-xs text-gray-500'>
                                        SWIFT/BIC
                                      </p>
                                      <p className='text-sm font-mono text-gray-600'>
                                        {g.details?.swiftBic || 'N/A'}
                                      </p>
                                    </div>
                                  </>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              {errors.method && (
                <p className='text-xs text-red-600 mt-1'>{errors.method}</p>
              )}
            </div>

            <div>
              <label
                htmlFor='amount'
                className='block text-sm font-medium text-gray-700 mb-2'
              >
                Withdraw Amount ({currency})
              </label>
              <input
                type='number'
                id='amount'
                name='amount'
                value={formData.amount}
                onChange={handleChange}
                max={walletBalance}
                step='0.01'
                className='w-full p-3 text-sm text-gray-700 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent'
                placeholder='Minimum 1$'
              />
              {errors.amount && (
                <p className='text-xs text-red-600 mt-1'>{errors.amount}</p>
              )}
            </div>

            <div>
              <label
                htmlFor='password'
                className='block text-sm font-medium text-gray-700 mb-2'
              >
                Withdrawal Password
              </label>
              <div className='relative'>
                <input
                  type={showPassword ? 'text' : 'password'}
                  id='password'
                  name='password'
                  value={formData.password}
                  onChange={handleChange}
                  className='w-full p-3 pr-10 text-sm text-gray-700 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent'
                  placeholder='Enter your withdrawal password'
                />
                <button
                  type='button'
                  onClick={() => setShowPassword(!showPassword)}
                  className='absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500'
                >
                  {showPassword ? (
                    <Eye className='h-4 w-4' />
                  ) : (
                    <EyeOff className='h-4 w-4' />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className='text-xs text-red-600 mt-1'>{errors.password}</p>
              )}
            </div>
          </div>

          <div className='px-6 md:px-8 py-4 bg-gray-50 border-t border-gray-200'>
            <button
              type='submit'
              className='w-full flex items-center justify-center px-6 py-2 rounded-md text-white font-medium bg-indigo-500 disabled:opacity-50'
            >
              {isSubmitting ? 'Processing...' : 'Request Withdrawal'}
            </button>
          </div>
        </form>
      </div>

      {showConfirmation && (
        <div className='fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center p-4 z-50'>
          <div className='bg-white rounded-md shadow-xl max-w-md w-full'>
            <div className='p-6'>
              <div className='flex justify-between items-center mb-4'>
                <h3 className='text-lg font-bold text-gray-900'>
                  Confirm Withdrawal?
                </h3>
                <button
                  onClick={() => setShowConfirmation(false)}
                  className='text-gray-500 hover:text-gray-700'
                >
                  <X className='h-5 w-5' />
                </button>
              </div>

              <div className='space-y-4 text-sm text-gray-700'>
                <div className='flex justify-between'>
                  <span>Amount:</span>
                  <span className='font-medium'>
                    {formData.amount} {currency}
                  </span>
                </div>
                <div className='flex justify-between'>
                  <span>Method:</span>
                  <span className='font-medium'>
                    {selectedMethod?.methodType === 'cryptocurrency'
                      ? 'Cryptocurrency'
                      : 'Bank Transfer'}
                  </span>
                </div>
                <div className='flex justify-between'>
                  <span>Destination:</span>
                  <span className='text-right max-w-[200px] break-words font-medium'>
                    {selectedMethod?.display}
                  </span>
                </div>
                <div className='p-3 bg-red-50 border border-red-200 rounded-md text-red-700'>
                  ⚠️ Your balance will be deducted immediately after the
                  approval from Merchant.
                </div>
              </div>

              <div className='mt-6 flex justify-end space-x-3'>
                <button
                  type='button'
                  onClick={() => setShowConfirmation(false)}
                  className='px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50'
                >
                  Cancel
                </button>
                <button
                  type='button'
                  onClick={confirmWithdrawal}
                  disabled={isSubmitting}
                  className={`px-4 py-2 rounded-md text-white ${
                    isSubmitting ? 'bg-indigo-400' : 'bg-indigo-500'
                  }`}
                >
                  {isSubmitting ? 'Processing...' : 'Confirm Withdrawal'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Withdraw;
