export const DetailItem = ({ label, value }) => {
  if (!value) return null;
  return (
    <div className='space-y-1'>
      <h4 className='text-sm font-medium text-gray-500'>{label}</h4>
      <p className='text-gray-800 font-semibold'>{value}</p>
    </div>
  );
};
