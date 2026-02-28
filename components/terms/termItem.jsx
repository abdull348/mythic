const TermItem = ({ icon: Icon, title, description, points }) => (
  <div className='p-6 md:p-8'>
    <div className='mb-4 flex items-center space-x-3'>
      <Icon className='h-5 w-5 text-indigo-600' />
      <h2 className='text-xl font-semibold text-gray-900'>{title}</h2>
    </div>

    <p className='text-gray-600 mb-4'>{description}</p>

    <ul className='list-disc pl-5 space-y-2 text-gray-600'>
      {points.map((point, i) => (
        <li key={i}>{point}</li>
      ))}
    </ul>
  </div>
);

export default TermItem;
