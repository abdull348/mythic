import { Mail, Phone, MapPin } from 'lucide-react';
import ContactInfoCard from './ContactInfoCard';

export default function ContactInfoGrid() {
  const contactInfo = [
    {
      icon: Mail,
      title: 'Email Us',
      details: ['contact@devprimo.com'],
      description: 'Get in touch for support or partnerships',
    },
    {
      icon: Phone,
      title: 'Call Us',
      details: ['+1 (531) 377-9132'],
      description: 'Available 24/7 for urgent matters',
    },
    {
      icon: MapPin,
      title: 'Visit Us',
      details: [
        '1905A Kramer Lane, Suite 200, Austin, TX, United States, Texas',
      ],
    },
  ];

  return (
    <div className='grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16'>
      {contactInfo.map((info, index) => (
        <ContactInfoCard key={index} {...info} />
      ))}
    </div>
  );
}
