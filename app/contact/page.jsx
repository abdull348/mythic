import Hero from '@/components/shared/HeroSection';
import ContactInfoGrid from '@/components/contact/ContactInfoGrid';
import ContactForm from '@/components/contact/ContactForm';

export default function ContactUs() {
  return (
    <div className='min-h-screen bg-gray-50'>
      <Hero
        image='https://images.unsplash.com/photo-1466096115517-bceecbfb6fde?q=80&w=1170&auto=format&fit=crop'
        title='Get in Touch'
        subtitle='Whether it’s AI cooperation, TOPS rental, or technical support — we’re
          here to help you make the most out of the Mythic platform.'
        height='h-[32vh]'
        overlayOpacity={0.65}
      />
      <section className='py-16'>
        <div className='max-w-6xl mx-auto px-4 sm:px-6 lg:px-8'>
          <ContactInfoGrid />
          <ContactForm />
        </div>
      </section>
    </div>
  );
}
