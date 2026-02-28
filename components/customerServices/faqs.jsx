import { useState } from 'react';
import { Zap, Cpu, Clock, Shield, ChevronDown } from 'lucide-react';

const faqData = [
  {
    question: 'How do I rent a GPU for my AI project?',
    answer:
      'Select your desired GPU model from our inventory, choose your rental duration, and complete payment. Your GPU instance will be provisioned immediately.',
    icon: <Zap className='h-5 w-5 text-indigo-500' />,
  },
  {
    question: 'What happens if my GPU crashes during computation?',
    answer:
      'Our systems automatically save checkpoints every 15 minutes. You can resume your work from the last checkpoint with no data loss.',
    icon: <Cpu className='h-5 w-5 text-indigo-500' />,
  },
  {
    question: 'Can I extend my rental period?',
    answer:
      'Yes, you can extend active rentals from your dashboard up to 24 hours before expiration. Extensions are prorated based on remaining time.',
    icon: <Clock className='h-5 w-5 text-indigo-500' />,
  },
  {
    question: 'Is my data secure on your GPUs?',
    answer:
      'We use military-grade encryption for all data in transit and at rest. All instances are wiped completely after each rental period ends.',
    icon: <Shield className='h-5 w-5 text-indigo-500' />,
  },
];

const FAQItem = ({ question, answer, icon, isOpen, onToggle }) => {
  return (
    <div className='border border-gray-200 rounded-md overflow-hidden'>
      <button
        onClick={onToggle}
        className='w-full p-4 text-left flex items-center justify-between hover:bg-gray-50'
      >
        <div className='flex items-center'>
          <span className='mr-3'>{icon}</span>
          <span className='font-medium text-gray-900'>{question}</span>
        </div>
        <ChevronDown
          className={`h-5 w-5 text-gray-500 transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>
      {isOpen && <div className='p-4 bg-gray-50 text-gray-700'>{answer}</div>}
    </div>
  );
};

const FAQSection = () => {
  const [openIndex, setOpenIndex] = useState(null);

  const handleToggle = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className='py-5 md:py-16 mb-15'>
      <h2 className='text-2xl md:text-3xl font-bold text-gray-900 mb-4 md:mb-8 text-center'>
        Frequently Asked Questions
      </h2>
      <div className='space-y-4 max-w-4xl mx-auto'>
        {faqData.map((faq, index) => (
          <FAQItem
            key={index}
            question={faq.question}
            answer={faq.answer}
            icon={faq.icon}
            isOpen={openIndex === index}
            onToggle={() => handleToggle(index)}
          />
        ))}
      </div>
    </div>
  );
};

export default FAQSection;
