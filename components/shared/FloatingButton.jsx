'use client';
import { Menu } from 'lucide-react';
import { useState } from 'react';
import SidebarMenu from '../home/sidebar';

export default function FloatingMenuButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className='fixed top-3 sm:top-20 left-3 sm:left-6 z-50 bg-white text-gray-900 p-1 md:p-2 rounded-full hover:bg-gray-100 transition-all'
      >
        <Menu className='w-5 h-5' />
      </button>

      <SidebarMenu isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}
