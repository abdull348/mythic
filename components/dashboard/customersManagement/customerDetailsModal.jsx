import { X } from 'lucide-react';

export default function CustomerDetailsModal({ customer, fields, onClose }) {
  return (
    <div className='fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 transition-all'>
      <div className='bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto border border-gray-200 animate-fadeIn'>
        <div className='flex justify-between items-center border-b p-5 sticky top-0 bg-white z-10'>
          <h3 className='text-2xl font-semibold text-gray-800 tracking-wide'>
            Customer Details
          </h3>
          <button
            onClick={onClose}
            className='p-2 rounded-full hover:bg-gray-100 transition'
          >
            <X className='w-6 h-6 text-gray-500 hover:text-gray-700' />
          </button>
        </div>

        <div className='p-5 grid grid-cols-1 md:grid-cols-2 gap-5'>
          {Array.isArray(fields) &&
            fields.map((field) => (
              <div
                key={field}
                className='flex flex-col bg-gray-50 border border-gray-200 rounded-lg p-3 hover:shadow-md transition duration-200'
              >
                <h4 className='text-xs font-semibold text-gray-800 uppercase tracking-wide mb-1'>
                  {field.split(/(?=[A-Z])/).join(' ')}
                </h4>

                <div className='text-sm text-gray-800'>
                  {Array.isArray(customer[field]) ? (
                    <ul className='space-y-2 list-disc list-inside'>
                      {customer[field].map((item, i) => (
                        <li key={i} className='pl-1'>
                          {typeof item === 'object' ? (
                            <div className='space-y-1'>
                              {Object.entries(item).map(([key, val]) => (
                                <div key={key} className='flex gap-1'>
                                  <span className='font-medium capitalize'>
                                    {key}:
                                  </span>
                                  <span className='text-gray-700'>{val}</span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <span className='text-gray-700'>{item}</span>
                          )}
                        </li>
                      ))}
                    </ul>
                  ) : typeof customer[field] === 'object' ? (
                    <div className='space-y-1'>
                      {Object.entries(customer[field]).map(([key, val]) => (
                        <div key={key} className='flex gap-1'>
                          <span className='font-medium capitalize'>{key}:</span>
                          <span className='text-gray-700'>{val}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <span className='text-gray-700'>
                      {customer[field] || '—'}
                    </span>
                  )}
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
