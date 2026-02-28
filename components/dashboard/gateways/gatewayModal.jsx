import { X, CheckCircle, XCircle } from 'lucide-react';

export default function GatewayModal({
  isOpen,
  onClose,
  gateway,
  onApprove,
  onDecline,
}) {
  if (!isOpen || !gateway) return null;

  const detailField = (label, value) => (
    <div className='bg-gray-50 rounded-md px-4 py-2 shadow-sm border'>
      <h3 className='text-xs font-semibold text-gray-500'>{label}</h3>
      <p className='text-sm text-gray-900 truncate'>{value || '—'}</p>
    </div>
  );

  const renderDetails = () => {
    const { method, details } = gateway;
    switch (method) {
      case 'Crypto':
        return (
          <>
            {detailField('Account Holder', details.accountHolderName)}
            {detailField('Wallet Address', details.walletAddress)}
            {detailField('Network', details.network)}
          </>
        );
      case 'Revolut':
        return (
          <>
            {detailField('Account Holder', details.accountHolderName)}
            {detailField('IBAN', details.IBAN)}
          </>
        );
      case 'Local Banking':
        return (
          <>
            {detailField('Account Holder', details.accountHolderName)}
            {detailField('Bank Name', details.bankName)}
            {detailField('Bank Address', details.bankAddress)}
            {detailField('IBAN', details.IBAN)}
            {detailField('SWIFT/BIC', details?.swiftBicCode)}
          </>
        );
      default:
        return (
          <p className='text-sm text-gray-500'>No method details available.</p>
        );
    }
  };

  return (
    <div className='fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center px-4'>
      <div className='bg-white rounded-xl w-full max-w-lg shadow-lg max-h-[90vh] flex flex-col overflow-hidden animate-fadeIn'>
        {/* Header */}
        <div className='flex justify-between items-center px-6 py-4 border-b'>
          <h2 className='text-xl font-bold text-gray-800'>Gateway Details</h2>
          <button
            onClick={onClose}
            className='text-gray-500 hover:text-gray-700 transition'
          >
            <X className='w-5 h-5' />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className='flex-1 overflow-y-auto px-6 py-3 space-y-2'>
          {detailField('Gateway Name', gateway.name)}
          {detailField('Merchant', gateway.merchant)}
          {detailField('Method', gateway.method)}
          {renderDetails()}
          {detailField('Status', gateway.status)}
        </div>

        {/* Footer Actions */}
        {gateway.status === 'Pending' && (
          <div className='px-6 py-4 border-t flex gap-4 bg-white'>
            <button
              onClick={() => {
                onApprove(gateway.id);
                onClose();
              }}
              className='flex-1 flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white py-2 rounded-md shadow-sm transition'
            >
              <CheckCircle className='w-4 h-4' />
              Approve
            </button>
            <button
              onClick={() => {
                onDecline(gateway.id);
                onClose();
              }}
              className='flex-1 flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white py-2 rounded-md shadow-sm transition'
            >
              <XCircle className='w-4 h-4' />
              Decline
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
