'use client';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  Home,
  Play,
  Cpu,
  Rocket,
  Twitter,
  Facebook,
  Linkedin,
  Mail,
  Globe,
  Shield,
} from 'lucide-react';

const Footer = () => {
  const pathname = usePathname();

  const mobileNav = [
    { icon: Home, label: 'Home', href: '/', active: true },
    { icon: Play, label: 'Training', href: '/training', active: false },
    { icon: Rocket, label: 'Project', href: '/projects', active: false },
    { icon: Cpu, label: 'Market', href: '/gpu', active: false },
  ];

  const isGpuPage = pathname === '/gpu' || pathname.startsWith('/gpu/');

  const footerSections = [
    {
      title: 'Platform',
      links: [
        { label: 'AI Driven Trading', href: '/trading' },
        { label: 'GPU Rental', href: '/gpu' },
        { label: 'Training Hub', href: '/training' },
        { label: 'Projects', href: '/projects' },
      ],
    },
    {
      title: 'Community',
      links: [
        { label: 'Global Network', href: '/about' },
        { label: 'Success Stories', href: '/events' },
        { label: 'Help Center', href: '/customer-services' },
        {
          label: 'Careers',
          href: 'https://www.linkedin.com/company/mythic-ai',
        },
      ],
    },
    {
      title: 'Company',
      links: [
        { label: 'About Us', href: '/about' },
        { label: 'Terms & Conditions', href: '/terms-conditions' },
        { label: 'Customer Support', href: '/customer-services' },
        { label: 'Contact Us', href: '/contact' },
      ],
    },
  ];

  const socialIcons = [
    { href: 'https://x.com/mythicinc', Icon: Twitter, name: 'Twitter' },
    {
      href: 'https://www.facebook.com/mythicinc/',
      Icon: Facebook,
      name: 'Facebook',
    },
    {
      href: 'https://www.linkedin.com/company/mythic-ai',
      Icon: Linkedin,
      name: 'LinkedIn',
    },
  ];

  const features = [
    { icon: Globe, text: '150+ Countries' },
    { icon: Shield, text: 'Enterprise Security' },
    { icon: Mail, text: '24/7 Support' },
  ];

  return (
    <footer className='bg-white border-t border-gray-100 mt-auto'>
      <div className='hidden sm:block'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 mt-8'>
          <div className='grid grid-cols-1 lg:grid-cols-12 gap-12'>
            <div className='lg:col-span-5'>
              <div className='flex items-center space-x-3 mb-2'>
                <Link href='/'>
                  <Image
                    src='/register_black.png'
                    alt='Mythic AI Cooperation Platform'
                    width={320}
                    height={320}
                    className='w-30 h-auto'
                    priority
                  />
                </Link>
              </div>

              <h3 className='text-lg font-semibold text-gray-900 mb-3'>
                AI Model Application Platform
              </h3>
              <p className='text-gray-600 leading-relaxed mb-6 max-w-md'>
                Participate in AI model Training, Automated Trading Models, and
                computing power Rentals to empower global contributors and drive
                the advancement of artificial intelligence applications.
              </p>
            </div>

            <div className='lg:col-span-7'>
              <div className='grid grid-cols-1 sm:grid-cols-3 gap-8'>
                {footerSections.map((section) => (
                  <div key={section.title}>
                    <h4 className='text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4'>
                      {section.title}
                    </h4>
                    <ul className='space-y-2'>
                      {section.links.map((link) => (
                        <li key={link.label}>
                          <Link
                            href={link.href}
                            className='group inline-flex items-center text-gray-600 hover:text-blue-600 transition-all duration-300 text-sm cursor-pointer'
                          >
                            {link.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className='pt-8 border-t border-gray-100'>
            <div className='flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0'>
              <div className='flex flex-col md:flex-row items-center space-y-2 md:space-y-0 md:space-x-6'>
                <p className='text-gray-600 text-sm'>
                  © {new Date().getFullYear()} Mythic. All rights reserved.
                </p>
              </div>

              <div className='flex space-x-6'>
                {socialIcons.map(({ href, Icon, name }) => (
                  <Link
                    key={name}
                    href={href}
                    target='_blank'
                    rel='noopener noreferrer'
                    className='w-5 h-5 bg-gray-50 rounded-lg flex items-center justify-center text-gray-600 hover:text-blue-600 transition-all duration-300'
                    aria-label={name}
                  >
                    <Icon className='w-5 h-5' />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className='fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-gray-200 sm:hidden'>
        <div className='px-4 py-1'>
          <div className='flex items-center justify-around'>
            {mobileNav.map(({ icon: Icon, label, href }) => {
              const isActive = href === '/gpu' ? isGpuPage : pathname === href;
              return (
                <Link
                  key={label}
                  href={href}
                  className={`flex flex-col items-center py-1 px-3 rounded-lg transition-all duration-300 ${
                    isActive
                      ? 'text-blue-600 bg-blue-50'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <Icon className='w-4 h-4 mb-1' />
                  <span className='text-xs font-medium'>{label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
