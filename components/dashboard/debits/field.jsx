export default function Field({ label, value }) {
  return (
    <div className='bg-gray-50 rounded-md px-4 py-2 shadow-sm border'>
      <h3 className='text-xs font-semibold text-gray-500'>{label}</h3>
      <p className='text-sm text-gray-900 break-words'>{value || '—'}</p>
    </div>
  );
}
