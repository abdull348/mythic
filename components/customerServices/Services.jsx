import React from 'react';
import { Headset, Mail, MessageSquare, ChevronRight } from 'lucide-react';
import Hero from '../shared/HeroSection';

const Services = () => {
  return (
    <>
      <Hero
        image='https://images.unsplash.com/photo-1709715357479-591f9971fb05?q=80&w=1171&auto=format&fit=crop'
        title='GPU Rental Support Center'
        subtitle='Get help with your GPU rentals, technical issues, and account management'
        height='h-[32vh]'
        overlayOpacity={0.65}
      />
      <div className='grid grid-cols-1 max-w-7xl mx-auto text-center md:grid-cols-3 gap-8 py-4 md:py-10'>
        <ContactCard
          icon={<MessageSquare className='h-8 w-8' />}
          title='Live Chat'
          description='Instant help from our support team'
          actionText='Start Chat'
          actionLink='#'
          bgColor='bg-indigo-50'
          textColor='text-indigo-600'
        />
        <ContactCard
          icon={<Mail className='h-8 w-8' />}
          title='Email Support'
          description='Response within 24 hours'
          actionText='Send Email'
          actionLink='mailto:support@mythicgpu.org'
          bgColor='bg-blue-50'
          textColor='text-blue-600'
        />
        <ContactCard
          icon={<Headset className='h-8 w-8' />}
          title='Emergency Support'
          description='24/7 for critical GPU issues'
          actionText='Call Now'
          actionLink='tel:+18005551234'
          bgColor='bg-amber-50'
          textColor='text-amber-600'
        />
      </div>
    </>
  );
};

const ContactCard = ({
  icon,
  title,
  description,
  actionText,
  actionLink,
  bgColor,
  textColor,
}) => (
  <div
    className={`${bgColor} rounded-md p-6 flex flex-col items-center text-center`}
  >
    <div className={`${textColor} mb-4`}>{icon}</div>
    <h3 className='text-xl font-semibold text-gray-900 mb-2'>{title}</h3>
    <p className='text-gray-600 mb-6'>{description}</p>
    <a
      href={actionLink}
      className={`${textColor} font-medium hover:underline flex items-center`}
    >
      {actionText}
      <ChevronRight className='ml-1 h-4 w-4' />
    </a>
  </div>
);

export default Services;
