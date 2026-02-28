import { useState } from 'react';
import { Mail, Send, User } from 'lucide-react';

const ContactSection = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    feedback: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      setSubmitSuccess(true);
      setFormData({ username: '', email: '', feedback: '' });
    } catch (error) {
      console.error('Submission error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className='max-w-3xl mx-auto py-5 md:py-16'>
      {submitSuccess ? (
        <div className='bg-white rounded-md shadow-md p-8 text-center'>
          <div className='bg-green-100 rounded-full h-16 w-16 flex items-center justify-center mx-auto mb-6'>
            <Send className='h-8 w-8 text-green-500' />
          </div>
          <h2 className='text-2xl font-bold text-gray-900 mb-4'>Thank You!</h2>
          <p className='text-gray-600 mb-6'>
            Your feedback has been submitted successfully. We appreciate your
            time and will use your input to improve our services.
          </p>
          <button
            onClick={() => setSubmitSuccess(false)}
            className='bg-indigo-500 text-white px-6 py-2 rounded-md'
          >
            Submit Another Feedback
          </button>
        </div>
      ) : (
        <div className='bg-white rounded-md shadow-md overflow-hidden'>
          <div className='p-6 md:p-8'>
            <h2 className='text-2xl font-semibold text-gray-800 mb-6'>
              Tell us about your experience
            </h2>

            <form onSubmit={handleSubmit}>
              <InputField
                id='username'
                icon={<User className='h-5 w-5 text-gray-400' />}
                placeholder='Your username'
                label='Username'
                name='username'
                type='text'
                value={formData.username}
                onChange={handleChange}
              />
              <InputField
                id='email'
                icon={<Mail className='h-5 w-5 text-gray-400' />}
                placeholder='your.email@example.com'
                label='Email Address'
                name='email'
                type='email'
                value={formData.email}
                onChange={handleChange}
              />

              <div className='mb-8'>
                <label
                  htmlFor='feedback'
                  className='block text-sm font-medium text-gray-700 mb-2'
                >
                  Your Feedback
                </label>
                <textarea
                  id='feedback'
                  name='feedback'
                  value={formData.feedback}
                  onChange={handleChange}
                  className='w-full p-4 border text-sm text-gray-700 border-gray-300 rounded-md focus:ring-1 focus:ring-indigo-500 focus:border-transparent h-40'
                  placeholder='What did you like or what can we improve?'
                  required
                />
              </div>

              <div className='flex justify-end'>
                <button
                  type='submit'
                  disabled={isSubmitting}
                  className={`flex items-center px-6 py-2 rounded-md transition-colors ${
                    isSubmitting
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-indigo-500 text-white'
                  }`}
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
                  <Send className='ml-2 h-4 w-4' />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const InputField = ({ id, icon, label, ...props }) => (
  <div className='mb-6'>
    <label
      htmlFor={id}
      className='block text-sm font-medium text-gray-700 mb-2'
    >
      {label}
    </label>
    <div className='relative'>
      <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
        {icon}
      </div>
      <input
        id={id}
        className='pl-10 w-full p-3 border text-sm text-gray-700 border-gray-300 rounded-md focus:ring-1 focus:ring-indigo-500 focus:border-transparent'
        {...props}
        required
      />
    </div>
  </div>
);

export default ContactSection;
