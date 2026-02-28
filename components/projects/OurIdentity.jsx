import { motion } from 'framer-motion';

export default function IdentityFunctionsSection() {
  const items = [
    {
      title: 'Executive Team',
      description:
        'Leads execution, allocates computing resources, and ensures seamless team coordination.',
      image:
        'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=800&q=60',
    },
    {
      title: 'Customer Service',
      description:
        'Supports users, resolves issues, maintains platform quality, and manages communication.',
      image:
        'https://images.unsplash.com/photo-1600880292089-90a7e086ee0c?auto=format&fit=crop&w=800&q=60',
    },
    {
      title: 'Demand Side',
      description:
        'Submits requests, defines requirements, funds development, and reviews deliverables.',
      image:
        'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=800&q=60',
    },
  ];

  return (
    <section className='w-full py-20 bg-white'>
      <div className='max-w-7xl mx-auto px-4'>
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className='text-center text-3xl md:text-4xl text-gray-900 font-semibold mb-12'
        >
          Key Teams that Strengthen our Foundation
        </motion.h2>

        <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 p-0 md:p-7 gap-7'>
          {items.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.15 }}
              className='bg-white shadow-md rounded-2xl overflow-hidden border border-gray-100 transition-all'
            >
              <div className='h-38 w-full overflow-hidden'>
                <img
                  src={item.image}
                  alt={item.title}
                  className='h-full w-full object-cover hover:scale-103 transition-transform duration-500'
                />
              </div>

              <div className='p-6'>
                <h3 className='text-xl text-gray-800 font-semibold mb-2'>
                  {item.title}
                </h3>
                <p className='text-gray-600 leading-relaxed'>
                  {item.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
