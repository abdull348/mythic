import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { ChevronDown, ChevronUp, X } from 'lucide-react';
import WalletBalance from './walletBalance';

const SetupAccount = () => {
  const { user, token } = useSelector((state) => state.user);
  const [isLoading, setIsLoading] = useState(true);
  const [showMethods, setShowMethods] = useState(false);
  const [showBankType, setShowBankType] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bankError, setBankError] = useState('');

  const [formData, setFormData] = useState({
    amount: '',
    method: '',
    bankType: '',
    withdrawAddress: '',
    name: '',
    iban: '',
    bankName: '',
    bankAddress: '',
    swiftBic: '',
    password: '',
  });

  const [savedMethods, setSavedMethods] = useState(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('savedMethods');
      return stored ? JSON.parse(stored) : [];
    }
    return [];
  });

  const withdrawalMethods = [
    {
      id: 'crypto',
      name: 'Cryptocurrency',
      description: 'Withdraw to any crypto wallet',
      icon: '🪙',
    },
    {
      id: 'bank',
      name: 'Bank Transfer',
      description: 'Direct to your bank account',
      icon: '🏦',
    },
  ];

  const bankTypes = [
    {
      id: 'local',
      name: 'Local Banking',
      description: 'Traditional bank transfer',
    },
    {
      id: 'revolut',
      name: 'Revolut',
      description: 'For international transfers',
    },
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };
  const fetchSavedMethods = async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/account-detail', {
        headers: {
          Authorization: `Bearer ${user.email}`,
        },
      });
      if (!res.ok) throw new Error('Failed to fetch saved account details');
      const data = await res.json();

      const normalizeData = (data) => {
        return data.map((item) => {
          const method = item.method ? item.method.toLowerCase() : '';

          if (method === 'crypto') {
            return {
              _id: item.id,
              name: item.name || '',
              merchant: item.merchant || '',
              methodType: 'cryptocurrency',
              status: item.status || '',
              date: item.date || '',
              walletAddress: item.details?.walletAddress || '',

              bankTransferDetails: {
                bankType: '',
                accountHolderName: '',
                IBAN: '',
                bankName: '',
                bankAddress: '',
                swiftBic: '',
              },
            };
          } else if (method === 'local banking') {
            return {
              _id: item.id,
              name: item.name || '',
              merchant: item.merchant || '',
              methodType: 'bankTransfer',
              status: item.status || '',
              walletAddress: '',
              date: item.date || '',

              bankTransferDetails: {
                bankType: item.details?.bankType || '',
                accountHolderName: item.details?.accountHolderName || '',
                IBAN: item.details?.IBAN || '',
                bankName: item.details?.bankName || '',
                bankAddress: item.details?.bankAddress || '',
                swiftBic: item.details?.swiftBic || '',
              },
            };
          } else {
            return {
              _id: item.id,
              name: item.name || '',
              merchant: item.merchant || '',
              methodType: '',
              status: item.status || '',
              walletAddress: '',
              date: item.date || '',
              bankTransferDetails: {
                bankType: '',
                accountHolderName: '',
                IBAN: '',
                bankName: '',
                bankAddress: '',
                swiftBic: '',
              },
            };
          }
        });
      };

      const normalized = normalizeData(data);
      setSavedMethods(normalized);
    } catch (error) {
      console.error('Error loading saved methods:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user && token) {
      fetchSavedMethods();
    }
  }, [user, token]);

  const handleMethodSelect = (method) => {
    setFormData((prev) => ({
      ...prev,
      method,
      bankType: method === 'bank' ? '' : prev.bankType,
      withdrawAddress: method === 'crypto' ? prev.withdrawAddress : '',
    }));
    setShowMethods(false);
    setShowBankType(method === 'bank');
  };

  const handleBankTypeSelect = (bankType) => {
    setFormData((prev) => ({
      ...prev,
      bankType,
      name: '',
      iban: '',
      bankName: '',
      bankAddress: '',
      swiftBic: '',
    }));
    setShowBankType(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const payload = {
        userId: user?._id,
        methodType:
          formData.method === 'crypto' ? 'cryptocurrency' : 'bankTransfer',
        ...(formData.method === 'crypto' && {
          walletAddress: formData.withdrawAddress,
        }),
        ...(formData.method === 'bank' && {
          bankTransferDetails: {
            bankType: formData.bankType,
            accountHolderName: formData.name,
            IBAN: formData.iban,
            ...(formData.bankType === 'local' && {
              bankName: formData.bankName,
              bankAddress: formData.bankAddress,
              swiftBicCode: formData.swiftBic,
            }),
          },
        }),
      };

      const res = await fetch('/api/account-detail', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Failed to add account details');
      }

      await fetchSavedMethods();

      setFormData({
        amount: '',
        method: '',
        bankType: '',
        withdrawAddress: '',
        name: '',
        iban: '',
        bankName: '',
        bankAddress: '',
        swiftBic: '',
        password: '',
      });

      alert('Account details added successfully!');
    } catch (error) {
      alert(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const removeSavedMethod = async (method) => {
    const methodId = method._id.split('-')[1];

    try {
      const response = await fetch('/api/account-detail', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: method._id }),
      });

      if (response.ok) {
        setSavedMethods((prev) =>
          prev.filter((m) => m._id.split('-')[1] !== methodId)
        );
      } else {
        const errorData = await response.json();
        alert(`Failed to remove method: ${errorData.message}`);
      }
    } catch (error) {
      alert('An unexpected error occurred while removing the method.');
    }
  };

  return (
    <div className='max-w-4xl mx-auto p-0 md:p-6'>
      <WalletBalance />

      <div className='bg-white rounded-md shadow-sm border border-gray-200 mb-6'>
        <form onSubmit={handleSubmit}>
          <div className='p-6 md:p-8 space-y-6'>
            <h2 className='text-xl font-bold text-gray-900'>
              Setting up Withdrawal Account
            </h2>

            <div className='relative'>
              <label className='block text-sm font-medium text-gray-700 mb-2'>
                Withdrawal Method
              </label>
              <button
                type='button'
                onClick={() => setShowMethods(!showMethods)}
                className='w-full flex items-center justify-between p-3 text-sm text-gray-700 border border-gray-300 rounded-md hover:border-gray-400'
              >
                <span>
                  {formData.method
                    ? withdrawalMethods.find((m) => m.id === formData.method)
                        ?.name
                    : 'Select withdrawal method'}
                </span>
                {showMethods ? (
                  <ChevronUp className='h-5 w-5' />
                ) : (
                  <ChevronDown className='h-5 w-5' />
                )}
              </button>

              {showMethods && (
                <div className='absolute z-10 mt-1 w-full text-sm text-gray-700 bg-white border border-gray-200 rounded-md shadow-lg'>
                  {withdrawalMethods.map((method) => (
                    <div
                      key={method.id}
                      onClick={() => handleMethodSelect(method.id)}
                      className='p-3 hover:bg-gray-50 cursor-pointer flex items-center'
                    >
                      <span className='text-xl mr-3'>{method.icon}</span>
                      <div>
                        <p className='font-medium'>{method.name}</p>
                        <p className='text-xs text-gray-500'>
                          {method.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {formData.method === 'bank' && (
              <div className='relative'>
                <label className='block text-sm font-medium text-gray-700 mb-2'>
                  Bank Type
                </label>
                <button
                  type='button'
                  onClick={() => setShowBankType(!showBankType)}
                  className={`w-full flex items-center justify-between p-3 text-sm text-gray-700 border ${
                    bankError ? 'border-red-500' : 'border-gray-300'
                  } rounded-md hover:border-gray-400`}
                >
                  <span>
                    {formData.bankType
                      ? bankTypes.find((b) => b.id === formData.bankType)?.name
                      : 'Select bank type'}
                  </span>
                  {showBankType ? (
                    <ChevronUp className='h-5 w-5' />
                  ) : (
                    <ChevronDown className='h-5 w-5' />
                  )}
                </button>

                {showBankType && (
                  <div className='absolute z-10 mt-1 w-full text-sm text-gray-700 bg-white border border-gray-200 rounded-md shadow-lg'>
                    {bankTypes.map((type) => (
                      <div
                        key={type.id}
                        onClick={() => {
                          handleBankTypeSelect(type.id);
                          setBankError('');
                          setShowBankType(false);
                        }}
                        className='p-3 hover:bg-gray-50 cursor-pointer'
                      >
                        <p className='font-medium'>{type.name}</p>
                        <p className='text-xs text-gray-500'>
                          {type.description}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
                {bankError && (
                  <p className='text-sm text-red-500 mt-2'>{bankError}</p>
                )}
              </div>
            )}

            {formData.method && (
              <div
                className={`p-4 border rounded-md ${
                  formData.method === 'crypto'
                    ? 'border-orange-400 bg-orange-50'
                    : 'border-blue-400 bg-blue-50'
                }`}
              >
                <div className='flex items-center'>
                  <span className='text-xl mr-3'>
                    {formData.method === 'crypto' ? '🪙' : '🏦'}
                  </span>
                  <div>
                    <h4 className='font-medium text-gray-700'>
                      {formData.method === 'crypto'
                        ? 'Cryptocurrency'
                        : formData.bankType === 'revolut'
                        ? 'Revolut Banking'
                        : 'Local Banking'}
                    </h4>
                    <p className='text-xs text-gray-600 mt-1'>
                      {formData.method === 'crypto'
                        ? 'Enter your crypto wallet address for ERC20, TRC20 or BTC network'
                        : formData.bankType === 'revolut'
                        ? 'Enter your Revolut account details'
                        : 'Enter your local bank account details'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {formData.method === 'crypto' && (
              <div>
                <label
                  htmlFor='withdrawAddress'
                  className='block text-sm font-medium text-gray-700 mb-2'
                >
                  Wallet Address
                </label>
                <input
                  type='text'
                  id='withdrawAddress'
                  name='withdrawAddress'
                  value={formData.withdrawAddress}
                  onChange={handleChange}
                  required
                  className='w-full p-3 text-sm text-gray-700 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-transparent'
                  placeholder='Enter your crypto wallet address for ERC20, TRC20 or BTC network'
                />
              </div>
            )}

            {formData.method === 'bank' && formData.bankType && (
              <div className='space-y-4'>
                <div>
                  <label
                    htmlFor='name'
                    className='block text-sm font-medium text-gray-700 mb-2'
                  >
                    Account Holder Name
                  </label>
                  <input
                    type='text'
                    id='name'
                    name='name'
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className='w-full p-3 text-sm text-gray-700 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-transparent'
                    placeholder='Enter account holder name'
                  />
                </div>

                <div>
                  <label
                    htmlFor='iban'
                    className='block text-sm font-medium text-gray-700 mb-2'
                  >
                    IBAN
                  </label>
                  <input
                    type='text'
                    id='iban'
                    name='iban'
                    value={formData.iban}
                    onChange={handleChange}
                    required
                    className='w-full p-3 text-sm text-gray-700 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-transparent'
                    placeholder='Enter IBAN'
                  />
                </div>

                {formData.bankType === 'local' && (
                  <>
                    <div>
                      <label
                        htmlFor='bankName'
                        className='block text-sm font-medium text-gray-700 mb-2'
                      >
                        Bank Name
                      </label>
                      <input
                        type='text'
                        id='bankName'
                        name='bankName'
                        value={formData.bankName}
                        onChange={handleChange}
                        required
                        className='w-full p-3 text-sm text-gray-700 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-transparent'
                        placeholder='Enter bank name'
                      />
                    </div>

                    <div>
                      <label
                        htmlFor='bankAddress'
                        className='block text-sm font-medium text-gray-700 mb-2'
                      >
                        Bank Address
                      </label>
                      <input
                        type='text'
                        id='bankAddress'
                        name='bankAddress'
                        value={formData.bankAddress}
                        onChange={handleChange}
                        required
                        className='w-full p-3 text-sm text-gray-700 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-transparent'
                        placeholder='Enter bank address'
                      />
                    </div>

                    <div>
                      <label
                        htmlFor='swiftBic'
                        className='block text-sm font-medium text-gray-700 mb-2'
                      >
                        SWIFT/BIC Code
                      </label>
                      <input
                        type='text'
                        id='swiftBic'
                        name='swiftBic'
                        value={formData.swiftBic}
                        onChange={handleChange}
                        required
                        className='w-full p-3 text-sm text-gray-700 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-transparent'
                        placeholder='Enter SWIFT/BIC code'
                      />
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {formData.method && (
            <div className='px-6 md:px-8 py-4 bg-gray-50 border-t border-gray-200'>
              <button
                type='submit'
                className='w-full flex items-center justify-center px-6 py-2 rounded-md text-white bg-indigo-500 font-medium disabled:opacity-50'
              >
                Save Payment Method
              </button>
            </div>
          )}
        </form>
      </div>

      {isLoading ? (
        <div className='col-span-full py-8 text-center'>
          <div className='flex justify-center items-center gap-2'>
            <span className='h-6 w-6 animate-spin rounded-full border-2 border-blue-500 border-t-transparent'></span>
            <span className='text-gray-600'>
              Loading saved payment methods..
            </span>
          </div>
        </div>
      ) : savedMethods.length === 0 ? (
        <div className='col-span-full py-10 text-center text-gray-500'>
          No saved payment method available.
        </div>
      ) : (
        savedMethods.length > 0 && (
          <div className='bg-white rounded-md shadow-sm border border-gray-200 overflow-hidden'>
            <div className='p-6 md:p-8'>
              <h2 className='text-xl font-bold text-gray-900 mb-6'>
                Your Saved Payment Methods
              </h2>

              <div className='space-y-4'>
                {savedMethods.map((method, index) => (
                  <div
                    key={index}
                    className='border border-gray-200 rounded-md p-4 relative'
                  >
                    <div className='absolute top-2 right-2 flex gap-2'>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium ${
                          method.status === 'approved'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {method.status === 'approved'
                          ? 'Verified'
                          : 'Pending Verification'}
                      </span>

                      <button
                        onClick={() => removeSavedMethod(method)}
                        className='text-gray-600 hover:text-red-500'
                      >
                        <X size={16} />
                      </button>
                    </div>

                    <div className='flex items-start'>
                      <span className='text-xl mr-3'>
                        {method.methodType === 'cryptocurrency' ? '🪙' : '🏦'}
                      </span>
                      <div>
                        <h3 className='font-medium text-gray-900'>
                          {method.methodType === 'cryptocurrency'
                            ? 'Cryptocurrency Wallet'
                            : method?.bankTransferDetails?.bankType ===
                              'revolut'
                            ? 'Revolut Account'
                            : 'Local Bank Account'}
                        </h3>

                        <p className='text-xs text-gray-500 mb-2'>
                          Added on{' '}
                          {method?.date
                            ? new Date(method.date).toLocaleDateString(
                                'en-US',
                                {
                                  year: 'numeric',
                                  month: 'long',
                                  day: 'numeric',
                                }
                              )
                            : 'N/A'}
                        </p>

                        {method.methodType === 'cryptocurrency' ? (
                          <div className='text-sm'>
                            <p className='font-mono font-semibold text-gray-600 break-all'>
                              {method.walletAddress}
                            </p>
                          </div>
                        ) : (
                          <div className='text-sm text-gray-600 space-y-1'>
                            <p>
                              <span className='font-medium'>Name:</span>{' '}
                              {method?.bankTransferDetails?.accountHolderName ||
                                'N/A'}
                            </p>
                            <p>
                              <span className='font-medium'>IBAN:</span>{' '}
                              {method?.bankTransferDetails?.IBAN || 'N/A'}
                            </p>
                            {method?.bankTransferDetails?.bankType ===
                              'local' && (
                              <>
                                <p>
                                  <span className='font-medium'>Bank:</span>{' '}
                                  {method?.bankTransferDetails?.bankName ||
                                    'N/A'}
                                </p>
                                <p>
                                  <span className='font-medium'>Address:</span>{' '}
                                  {method?.bankTransferDetails?.bankAddress ||
                                    'N/A'}
                                </p>
                                <p>
                                  <span className='font-medium'>
                                    SWIFT/BIC:
                                  </span>{' '}
                                  {method?.bankTransferDetails?.swiftBic ||
                                    'N/A'}
                                </p>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )
      )}
    </div>
  );
};

export default SetupAccount;
