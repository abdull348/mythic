import {
  FAQSection,
  HelpfulResources,
  ContactSection,
  Services,
} from '@/components/customerServices';

const CustomerServicePage = () => {
  return (
    <div className='min-h-screen bg-gradient-to-b from-gray-50 to-white'>
      <Services />
      <div className='max-w-7xl mx-auto px-4 py-4 md:py-10'>
        <ContactSection />
        <FAQSection />
        <HelpfulResources />
      </div>
    </div>
  );
};

export default CustomerServicePage;
