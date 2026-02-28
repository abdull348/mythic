import React from 'react';

export default function Hero({
  image,
  title,
  subtitle,
  height = 'h-[32vh]',
  overlayOpacity = 0.65,
  className = '',
}) {
  const overlayStyle = { backgroundColor: `rgba(0,0,0,${overlayOpacity})` };

  return (
    <section
      className={`relative ${height} flex items-center justify-center ${className}`}
    >
      <div
        className='absolute inset-0 bg-cover bg-center'
        style={{
          backgroundImage: `url('${image}')`,
        }}
        aria-hidden='true'
      />

      <div className='absolute inset-0' style={overlayStyle}>
        <div className='max-w-3xl mx-auto px-6 text-center flex items-center justify-center h-full'>
          <div>
            <h1 className='text-3xl md:text-4xl font-semibold text-gray-200 mb-4 leading-tight'>
              {title}
            </h1>
            <p className='text-md text-gray-300 font-medium max-w-2xl mx-auto'>
              {subtitle}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
