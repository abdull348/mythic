'use client';
import { useEffect, useState } from 'react';
import { Search, Globe, ChevronDown, X } from 'lucide-react';

const GoogleTranslate = ({ onLanguageChange }) => {
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentLanguage, setCurrentLanguage] = useState('English');
  const [isInitialized, setIsInitialized] = useState(false);
  const [windowWidth, setWindowWidth] = useState(1920);

  const languageMap = {
    en: 'English',
    fr: 'Français',
    de: 'Deutsch',
    es: 'Español',
    it: 'Italiano',
    pt: 'Português',
    ru: 'Русский',
    nl: 'Nederlands',
    pl: 'Polski',
    ro: 'Română',
    sv: 'Svenska',
  };

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const savedLang = localStorage.getItem('selectedLang');
    const browserLang = navigator.language.slice(0, 2);
    const defaultLang =
      savedLang || (languageMap[browserLang] ? browserLang : 'en');

    setCurrentLanguage(languageMap[defaultLang] || 'English');
    if (onLanguageChange) onLanguageChange(defaultLang);
  }, []);

  useEffect(() => {
    const removeBanner = () => {
      const banner = document.querySelector('.goog-te-banner-frame');
      if (banner) banner.remove();
      document
        .querySelectorAll('.goog-tooltip')
        .forEach((tooltip) => tooltip.remove());
    };

    if (!document.getElementById('google-translate-script')) {
      const script = document.createElement('script');
      script.id = 'google-translate-script';
      script.src =
        '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
      script.async = true;

      script.onload = () => {
        const hideBanner = setInterval(() => {
          removeBanner();
          const style = document.createElement('style');
          style.innerHTML = `
            .goog-te-banner-frame, .skiptranslate, .goog-te-gadget, 
            .goog-te-combo, .goog-logo-link, #goog-gt-tt, 
            .goog-te-balloon-frame, .goog-te-menu-value span, 
            .goog-te-menu-frame {
              display: none !important;
              visibility: hidden !important;
              height: 0 !important;
              width: 0 !important;
              overflow: hidden !important;
              position: absolute !important;
            }
            body {
              top: 0 !important;
            }
          `;
          document.head.appendChild(style);
          clearInterval(hideBanner);
        }, 100);
      };
      document.body.appendChild(script);
    }

    window.googleTranslateElementInit = () => {
      new window.google.translate.TranslateElement(
        {
          pageLanguage: 'en',
          includedLanguages: Object.keys(languageMap).join(','),
          layout:
            window.google.translate.TranslateElement.InlineLayout.HORIZONTAL,
          autoDisplay: false,
        },
        'google_translate_element'
      );
      setIsInitialized(true);
    };

    return () => {
      removeBanner();
    };
  }, []);

  const triggerGoogleTranslate = (langCode) => {
    const select = document.querySelector('.goog-te-combo');
    if (select) {
      select.value = langCode;
      const event = new Event('change', { bubbles: true });
      select.dispatchEvent(event);

      setCurrentLanguage(languageMap[langCode] || 'English');
      localStorage.setItem('selectedLang', langCode);
      if (onLanguageChange) onLanguageChange(langCode);
      setShowDropdown(false);
      setSearchTerm('');
    }
  };

  const filteredLanguages = Object.entries(languageMap).filter(([code, name]) =>
    name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className='relative'>
      <div id='google_translate_element' className='hidden' />
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className='flex items-center justify-center gap-2 px-3 py-2 cursor-pointer pr-0 sm:pr-3'
      >
        <Globe className='w-4 h-4 text-blue-950 sm:order-none order-2' />
        {windowWidth >= 1480 && (
          <>
            <span className='text-sm font-medium text-blue-950 hidden sm:inline'>
              {currentLanguage}
            </span>
            <ChevronDown className='w-4 h-4 text-blue-950 hidden sm:inline' />
          </>
        )}
      </button>

      {showDropdown && (
        <div className='absolute right-0 z-50 mt-2 w-56 origin-top-right rounded-md bg-white border border-gray-400 shadow-lg focus:outline-none'>
          <div className='p-2 border-b border-gray-500'>
            <div className='relative'>
              <div className='absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none'>
                <Search className='w-4 h-4 text-gray-600' />
              </div>
              <input
                type='text'
                className='w-full py-2 pl-10 pr-4 text-sm text-gray-600 border-none rounded-md'
                placeholder='Search languages...'
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                autoFocus
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className='absolute inset-y-0 right-0 flex items-center pr-3 text-gray-600'
                >
                  <X className='w-4 h-4' />
                </button>
              )}
            </div>
          </div>

          <div className='py-1 max-h-60 overflow-y-auto'>
            {filteredLanguages.length > 0 ? (
              filteredLanguages.map(([code, name]) => (
                <button
                  key={code}
                  onClick={() => triggerGoogleTranslate(code)}
                  className={`flex w-full items-center px-4 py-2 text-sm text-left ${
                    currentLanguage === name
                      ? 'bg-blue-500 text-white'
                      : 'text-gray-600 hover:bg-blue-300'
                  }`}
                >
                  <span className='truncate'>{name}</span>
                </button>
              ))
            ) : (
              <div className='px-4 py-2 text-sm text-gray-400'>
                No languages found
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default GoogleTranslate;
