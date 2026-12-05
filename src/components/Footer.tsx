import React from 'react';
import { usePlatform } from '../context/PlatformContext';
import { t } from '../i18n/translations';

export const Footer: React.FC = () => {
  const { lang, navigate } = usePlatform();

  return (
    <footer className="bg-white border-t border-[#DCE6DC] mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-[#DCE6DC]">
          <div className="md:col-span-2">
            <div className="text-lg font-bold text-[#14532D] mb-2">
              {t(lang, 'brand')}
            </div>
            <p className="text-sm text-[#4A5D4E] max-w-md leading-relaxed">
              {t(lang, 'tagline')} {t(lang, 'subtitle')}
            </p>
            <p className="text-xs text-[#4A5D4E] mt-3">
              Vijayawada · Guntur · Tenali · Eluru · Machilipatnam (Andhra Pradesh)
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#111C14] mb-3">
              {lang === 'te' ? 'అద్దె విభాగాలు' : 'Rental Modules'}
            </h3>
            <ul className="space-y-2 text-sm text-[#4A5D4E]">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('rental-machinery')}
                  className="hover:text-[#14532D] cursor-pointer"
                >
                  {t(lang, 'catMachinery')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('rental-labour')}
                  className="hover:text-[#14532D] cursor-pointer"
                >
                  {t(lang, 'catLabour')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('rental-storage')}
                  className="hover:text-[#14532D] cursor-pointer"
                >
                  {t(lang, 'catStorage')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('rental-transport')}
                  className="hover:text-[#14532D] cursor-pointer"
                >
                  {t(lang, 'catTransport')}
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#111C14] mb-3">
              {lang === 'te' ? 'వేదిక' : 'Platform'}
            </h3>
            <ul className="space-y-2 text-sm text-[#4A5D4E]">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('shared-rental')}
                  className="hover:text-[#14532D] cursor-pointer"
                >
                  {t(lang, 'navShared')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('ai-recommend')}
                  className="hover:text-[#14532D] cursor-pointer"
                >
                  {t(lang, 'smartRecs')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('auth-provider')}
                  className="hover:text-[#14532D] cursor-pointer"
                >
                  {t(lang, 'providerPortal')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('about-contact')}
                  className="hover:text-[#14532D] cursor-pointer"
                >
                  {t(lang, 'navAbout')}
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#4A5D4E]">
          <span>
            &copy; 2026 Agrisahay Agricultural Resource Network. All rights reserved.
          </span>
          <span>
            Sample Andhra Pradesh listings are clearly marked as Demo Data.
          </span>
        </div>
      </div>
    </footer>
  );
};
