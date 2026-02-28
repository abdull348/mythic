export default function WalletBalance({ balance, loading }) {
  return (
    <div className='bg-white shadow-md rounded-md px-6 p-5 my-6 mx-auto max-w-4xl flex justify-between items-center'>
      <h2 className='text-xl text-gray-800 font-semibold'>Wallet Balance</h2>
      <span className='text-xl font-bold text-indigo-700'>{loading ? 'Loading..' : '$'+ balance.toFixed(2)}</span>
    </div>
  );
}
