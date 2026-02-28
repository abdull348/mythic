export default function ContactInfoCard({
  icon: Icon,
  title,
  details,
  description,
}) {
  return (
    <div className='bg-white p-6 rounded-2xl border border-gray-200 text-center shadow-sm hover:shadow-md transition-shadow duration-300'>
      <div className='w-10 h-10 md:w-12 md:h-12 bg-blue-50 rounded-lg flex items-center justify-center mx-auto mb-4'>
        <Icon className='h-5 w-5 md:h-6 md:w-6 text-blue-600' />
      </div>
      <h3 className='text-lg font-semibold text-gray-900 mb-2'>{title}</h3>
      <div className='space-y-1 mb-3'>
        {details.map((detail, idx) => (
          <div key={idx} className='text-gray-600 font-medium'>
            {detail}
          </div>
        ))}
      </div>
      <p className='text-sm text-gray-500'>{description}</p>
    </div>
  );
}
