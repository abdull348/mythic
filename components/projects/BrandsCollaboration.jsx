import { motion } from 'framer-motion';

export const BrandsCollaboration = () => {
  const brands = [
    {
      name: 'Google',
      logo: 'https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg',
    },
    {
      name: 'Apple',
      logo: 'https://www.transparentpng.com/download/apple-logo/d9RxbG-apple-logo-free-png.png',
    },
    {
      name: 'Microsoft',
      logo: 'https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg',
    },
    {
      name: 'Amazon',
      logo: 'https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg',
    },
    {
      name: 'Meta',
      logo: 'https://upload.wikimedia.org/wikipedia/commons/7/7b/Meta_Platforms_Inc._logo.svg',
    },
    {
      name: 'Netflix',
      logo: 'https://upload.wikimedia.org/wikipedia/commons/0/08/Netflix_2015_logo.svg',
    },
    {
      name: 'Adobe',
      logo: 'https://www.edigitalagency.com.au/wp-content/uploads/Adobe-icon-red-png-large-size.png',
    },
    {
      name: 'IBM',
      logo: 'https://upload.wikimedia.org/wikipedia/commons/5/51/IBM_logo.svg',
    },
    {
      name: 'Airbnb',
      logo: 'https://cdn.freelogovectors.net/wp-content/uploads/2023/05/airbnb_logo-freelogovectors.net_.png',
    },
    {
      name: 'Spotify',
      logo: 'https://upload.wikimedia.org/wikipedia/commons/8/84/Spotify_icon.svg',
    },
    {
      name: 'Walmart',
      logo: 'https://www.theadvertisingclub.org/wp-content/uploads/2022/12/Walmart-Logo-PNG-Transparent.png-scaled.webp',
    },
    {
      name: 'Uber',
      logo: 'https://freelogopng.com/images/all_img/1659761297uber-icon.png',
    },
  ];

  return (
    <section className='relative bg-white py-20 px-6 overflow-hidden'>
      <div className='max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 p-2 md:p-5 gap-12 items-center'>
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className='space-y-5'
        >
          <h2 className='text-3xl md:text-5xl font-semibold leading-tight text-gray-900'>
            Trusted by Global
            <span className='block bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent'>
              Industry Leaders
            </span>
          </h2>

          <p className='text-gray-600 text-lg max-w-md'>
            Powering modern innovation through reliable computing collaboration
            and seamless integration.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 gap-6'
        >
          {brands.map((brand, index) => (
            <motion.div
              key={index}
              whileHover={{ scale: 1.05 }}
              className='p-4 flex items-center justify-center'
            >
              <img
                src={brand.logo}
                alt={brand.name}
                className='h-6 sm:h-8 object-contain'
              />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};
