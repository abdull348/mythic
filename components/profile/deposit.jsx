import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { refreshUserData } from '@/lib/redux/userThunks';
import { Copy, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import WalletBalance from './walletBalance';
import ImageUploader from '../shared/ImageUploader';

const Deposit = ({ currency }) => {
  const dispatch = useDispatch();

  const { user, token } = useSelector((state) => state.user);
  const [copied, setCopied] = useState({ trc: false, erc: false });
  const [formData, setFormData] = useState({
    amount: '',
    forwardAddress: '',
  });

  useEffect(() => {
    if (user?.email) {
      dispatch(refreshUserData());
    }
  }, []);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [image, setImage] = useState(null);
  const [error, setError] = useState('');

  const walletAddresses = {
    trc: user?.trcAddress || user?.merchant?.trcAddress,
    erc: user?.ercAddress || user?.merchant?.ercAddress,
  };

  const handleCopy = (type) => {
    navigator.clipboard.writeText(walletAddresses[type]);
    setCopied((prev) => ({ ...prev, [type]: true }));
    toast.success('Wallet Address copied to clipboard');
    setTimeout(() => setCopied((prev) => ({ ...prev, [type]: false })), 2000);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      const selectedNetwork = 'TRC20';
      const response = await fetch('/api/transactions/deposit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.email}`,
        },
        body: JSON.stringify({
          network: selectedNetwork,
          depositAddress: user?.merchant?.trcAddress,
          amount: parseFloat(formData.amount),
          forwardAddress: formData.forwardAddress || null,
          image: image,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Deposit failed');
      }

      toast.success('Deposit request submitted successfully!');
      setSuccess(true);
      setFormData({ amount: '', forwardAddress: '' });
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err.message || 'Something went wrong');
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
            <h2 className='text-xl font-bold text-gray-900'>Deposit Funds</h2>

            <div className='space-y-4'>
              <div>
                <label className='block text-sm font-medium text-gray-700 mb-2'>
                  TRC20 Network Address
                </label>
                <div className='relative'>
                  <input
                    type='text'
                    value={user?.trcAddress || user?.merchant?.trcAddress}
                    readOnly
                    className='w-full p-3 pr-10 text-sm text-gray-500 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent'
                  />
                  <button
                    type='button'
                    onClick={() => handleCopy('trc')}
                    className='absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-blue-600'
                  >
                    {copied.trc ? (
                      <Check className='h-5 w-5 text-green-500' />
                    ) : (
                      <Copy className='h-5 w-5' />
                    )}
                  </button>
                </div>
                <p className='mt-1 text-xs text-gray-500'>
                  Use this address for TRC20 network deposits (USDT, USDC, etc.)
                </p>
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-700 mb-2'>
                  ERC20 Network Address
                </label>
                <div className='relative'>
                  <input
                    type='text'
                    value={user?.ercAddress || user?.merchant?.ercAddress}
                    readOnly
                    className='w-full p-3 pr-10 text-sm text-gray-500 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent'
                  />
                  <button
                    type='button'
                    onClick={() => handleCopy('erc')}
                    className='absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-blue-600'
                  >
                    {copied.erc ? (
                      <Check className='h-5 w-5 text-green-500' />
                    ) : (
                      <Copy className='h-5 w-5' />
                    )}
                  </button>
                </div>
                <p className='mt-1 text-xs text-gray-500'>
                  Use this address for ERC20 network deposits (ETH, USDT, etc.)
                </p>
              </div>
            </div>

            <div>
              <label
                htmlFor='amount'
                className='block text-sm font-medium text-gray-700 mb-2'
              >
                Deposit Amount ({currency})
              </label>
              <input
                type='number'
                id='amount'
                name='amount'
                value={formData.amount}
                onChange={handleChange}
                min='10'
                step='0.01'
                required
                className='w-full p-3 text-sm text-gray-700 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent'
                placeholder='Enter amount'
              />
            </div>

            <div>
              <label
                htmlFor='forwardAddress'
                className='block text-sm font-medium text-gray-700 mb-2'
              >
                Forward Address
              </label>
              <input
                type='text'
                id='forwardAddress'
                name='forwardAddress'
                value={formData.forwardAddress}
                onChange={handleChange}
                className='w-full p-3 text-sm text-gray-700 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent'
                placeholder='Enter wallet address for automatic forwarding'
              />
              <p className='mt-1 text-xs text-gray-500'>
                If provided, funds will be automatically forwarded to this
                address after deposit
              </p>
            </div>

            <div className='mb-4'>
              <label className='block text-sm font-medium text-gray-700 mb-2'>
                Upload Receipt
              </label>
              <ImageUploader
                image={image}
                onImageChange={(imageDataUrl) => {
                  setImage(imageDataUrl);
                  setFormData({ ...formData, image: imageDataUrl });
                }}
                onImageRemove={() => {
                  setImage(null);
                  setFormData({ ...formData, image: '/gpu.webp' });
                }}
              />
            </div>
          </div>

          <div className='px-6 md:px-8 py-4 bg-gray-50 border-t border-gray-200'>
            {success ? (
              <div className='bg-green-50 text-green-800 p-3 rounded-md flex items-center'>
                <Check className='h-5 w-5 mr-2 text-green-500' />
                Deposit request received! Funds will be credited after
                confirmation.
              </div>
            ) : (
              <button
                type='submit'
                disabled={isSubmitting}
                className={`w-full flex items-center justify-center px-6 py-2 rounded-md text-white font-medium ${
                  isSubmitting
                    ? 'bg-indigo-400 cursor-not-allowed'
                    : 'bg-indigo-500'
                }`}
              >
                {isSubmitting ? 'Processing...' : 'Initiate Deposit'}
              </button>
            )}
          </div>
        </form>
      </div>

      <div className='mt-6 p-4 bg-amber-50 border border-amber-200 rounded-md'>
        <h3 className='text-md font-medium text-amber-800 mb-2'>
          Important Notes:
        </h3>
        <ul className='text-sm text-amber-700 space-y-1 list-disc pl-5'>
          <li>Minimum deposit amount: 10 {currency}</li>
          <li>Deposits may take 5-30 minutes to reflect in your account</li>
          <li>Only send supported tokens to the corresponding addresses</li>
          <li>Do not send other cryptocurrencies to these addresses</li>
        </ul>
      </div>
    </div>
  );
};

export default Deposit;
