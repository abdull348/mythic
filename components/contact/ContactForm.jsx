export default function ContactForm() {
  return (
    <div className='bg-white rounded-2xl shadow-lg border border-gray-200 p-4 md:p-10 mb-5'>
      <div className='max-w-2xl mx-auto'>
        <div className='text-center mb-8'>
          <h2 className='text-3xl font-bold text-gray-900 mb-3'>
            Send us a Message
          </h2>
          <p className='text-gray-600'>We’ll get back to you within 24 hours</p>
        </div>

        <form className='space-y-6'>
          <div className='grid md:grid-cols-2 gap-6'>
            <div>
              <label className='block text-sm font-medium text-gray-700 mb-2'>
                Name
              </label>
              <input
                type='text'
                placeholder='John'
                className='w-full px-4 py-2 rounded-md text-gray-600 border border-gray-300 focus:outline-none focus:ring-1 focus:ring-blue-500'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 mb-2'>
                Email
              </label>
              <input
                type='email'
                placeholder='john@example.com'
                className='w-full px-4 py-2 rounded-md text-gray-600 border border-gray-300 focus:outline-none focus:ring-1 focus:ring-blue-500'
              />
            </div>
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 mb-2'>
              Subject
            </label>
            <select className='w-full px-4 py-2 rounded-md text-gray-600 border border-gray-300 focus:outline-none focus:ring-1 focus:ring-blue-500'>
              <option>General Inquiry</option>
              <option>Technical Support</option>
              <option>Partnership</option>
              <option>TOPS Rental</option>
              <option>Account Issues</option>
            </select>
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 mb-2'>
              Message
            </label>
            <textarea
              rows={6}
              placeholder='Tell us how we can help you...'
              className='w-full px-4 py-2 rounded-md text-gray-600 border border-gray-300 focus:outline-none focus:ring-1 focus:ring-blue-500'
            />
          </div>

          <button
            type='submit'
            className='w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-2 px-6 rounded-md font-medium hover:from-blue-700 hover:to-blue-800 transition-colors duration-300'
          >
            Send Message
          </button>
        </form>
      </div>
    </div>
  );
}
