import React, { useState } from 'react';
import {
  Bell,
  Bot,
  CalendarCheck,
  History,
  LayoutDashboard,
  Menu,
  MessageSquareWarning,
  ShieldCheck,
  Sprout,
  Tractor,
  Truck,
  User,
  Users,
  Warehouse,
  X,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { t } from '../i18n/translations';
import { PageRoute } from '../types';

export const Navbar: React.FC = () => {
  const { lang, toggleLang, page, navigate, currentUser, notifications, logout } =
    usePlatform();
  const [mobileOpen, setMobileOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const dashboardRoute: PageRoute =
    currentUser?.role === 'admin'
      ? 'admin-dashboard'
      : currentUser?.role === 'provider'
        ? 'provider-dashboard'
        : 'farmer-dashboard';

  const handlePrimaryAction = () => {
    if (currentUser) {
      navigate(dashboardRoute);
    } else {
      navigate('auth-farmer');
    }
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[#DCE6DC]">
      {/* Strict 3-Zone Top Bar Contract */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => navigate('landing')}
          className="text-xl font-bold tracking-tight text-[#14532D] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#14532D]"
        >
          {t(lang, 'brand')}
        </button>

        {/* Zone 2: 5 concise single-line nav links + Language Switcher */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#4A5D4E]">
          <button
            type="button"
            onClick={() => navigate('rental-machinery')}
            className={`hover:text-[#14532D] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              page.startsWith('rental-') ? 'text-[#14532D] font-semibold underline' : ''
            }`}
          >
            {t(lang, 'navResources')}
          </button>
          <button
            type="button"
            onClick={() => navigate('shared-rental')}
            className={`hover:text-[#14532D] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              page === 'shared-rental' ? 'text-[#14532D] font-semibold underline' : ''
            }`}
          >
            {t(lang, 'navShared')}
          </button>
          <button
            type="button"
            onClick={() => navigate('ai-planner')}
            className={`hover:text-[#14532D] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              page === 'ai-planner' || page === 'ai-recommend'
                ? 'text-[#14532D] font-semibold underline'
                : ''
            }`}
          >
            {t(lang, 'navPlanner')}
          </button>
          <button
            type="button"
            onClick={() => navigate('about-contact')}
            className={`hover:text-[#14532D] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              page === 'about-contact' ? 'text-[#14532D] font-semibold underline' : ''
            }`}
          >
            {t(lang, 'navAbout')}
          </button>
          <button
            type="button"
            onClick={toggleLang}
            className="hover:text-[#14532D] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer font-semibold text-[#15803D]"
            aria-label="Switch language between English and Telugu"
          >
            {t(lang, 'langSwitch')}
          </button>
        </nav>

        {/* Zone 3: 1 Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handlePrimaryAction}
            className="hidden md:inline-flex items-center px-4 py-2 text-sm font-semibold text-white bg-[#14532D] rounded-lg hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {currentUser ? t(lang, 'navDashboard') : t(lang, 'navSignIn')}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 text-[#111C14] rounded-lg border border-[#DCE6DC] hover:bg-[#EDF4EE] cursor-pointer"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#DCE6DC] bg-white px-4 py-4 space-y-2">
          <button
            type="button"
            onClick={() => {
              navigate('rental-machinery');
              setMobileOpen(false);
            }}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-[#111C14] rounded-lg hover:bg-[#EDF4EE]"
          >
            {t(lang, 'navResources')}
          </button>
          <button
            type="button"
            onClick={() => {
              navigate('shared-rental');
              setMobileOpen(false);
            }}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-[#111C14] rounded-lg hover:bg-[#EDF4EE]"
          >
            {t(lang, 'navShared')}
          </button>
          <button
            type="button"
            onClick={() => {
              navigate('ai-planner');
              setMobileOpen(false);
            }}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-[#111C14] rounded-lg hover:bg-[#EDF4EE]"
          >
            {t(lang, 'navPlanner')}
          </button>
          <button
            type="button"
            onClick={() => {
              navigate('about-contact');
              setMobileOpen(false);
            }}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-[#111C14] rounded-lg hover:bg-[#EDF4EE]"
          >
            {t(lang, 'navAbout')}
          </button>
          <div className="pt-2 flex items-center gap-2 border-t border-[#DCE6DC]">
            <button
              type="button"
              onClick={toggleLang}
              className="flex-1 px-3 py-2.5 text-sm font-semibold text-[#14532D] bg-[#EDF4EE] rounded-lg"
            >
              {t(lang, 'langSwitch')}
            </button>
            <button
              type="button"
              onClick={handlePrimaryAction}
              className="flex-1 px-3 py-2.5 text-sm font-semibold text-white bg-[#14532D] rounded-lg"
            >
              {currentUser ? t(lang, 'navDashboard') : t(lang, 'navSignIn')}
            </button>
          </div>
        </div>
      )}

      {/* Secondary Workspace Sub-bar (shown when inside app pages or logged in) */}
      {(currentUser || page !== 'landing') && (
        <div className="bg-[#EDF4EE] border-t border-[#DCE6DC]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex items-center justify-between gap-4 overflow-x-auto">
            <div className="flex items-center gap-1.5 text-xs">
              {currentUser && (
                <button
                  type="button"
                  onClick={() => navigate(dashboardRoute)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                    page.endsWith('-dashboard')
                      ? 'bg-[#14532D] text-white'
                      : 'text-[#1E2F23] hover:bg-white'
                  }`}
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  {t(lang, 'navDashboard')}
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate('rental-machinery')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  page === 'rental-machinery'
                    ? 'bg-[#14532D] text-white'
                    : 'text-[#1E2F23] hover:bg-white'
                }`}
              >
                <Tractor className="w-3.5 h-3.5" />
                {lang === 'te' ? 'యంత్రాలు' : 'Machinery'}
              </button>
              <button
                type="button"
                onClick={() => navigate('rental-labour')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  page === 'rental-labour'
                    ? 'bg-[#14532D] text-white'
                    : 'text-[#1E2F23] hover:bg-white'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                {lang === 'te' ? 'కూలీలు' : 'Labour'}
              </button>
              <button
                type="button"
                onClick={() => navigate('rental-storage')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  page === 'rental-storage'
                    ? 'bg-[#14532D] text-white'
                    : 'text-[#1E2F23] hover:bg-white'
                }`}
              >
                <Warehouse className="w-3.5 h-3.5" />
                {lang === 'te' ? 'నిల్వ' : 'Storage'}
              </button>
              <button
                type="button"
                onClick={() => navigate('rental-transport')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  page === 'rental-transport'
                    ? 'bg-[#14532D] text-white'
                    : 'text-[#1E2F23] hover:bg-white'
                }`}
              >
                <Truck className="w-3.5 h-3.5" />
                {lang === 'te' ? 'రవాణా' : 'Transport'}
              </button>
              <button
                type="button"
                onClick={() => navigate('ai-recommend')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  page === 'ai-recommend'
                    ? 'bg-[#14532D] text-white'
                    : 'text-[#1E2F23] hover:bg-white'
                }`}
              >
                <Bot className="w-3.5 h-3.5" />
                {lang === 'te' ? 'AI సూచనలు' : 'AI Advisor'}
              </button>
              <button
                type="button"
                onClick={() => navigate('bookings')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  page === 'bookings'
                    ? 'bg-[#14532D] text-white'
                    : 'text-[#1E2F23] hover:bg-white'
                }`}
              >
                <CalendarCheck className="w-3.5 h-3.5" />
                {lang === 'te' ? 'బుకింగ్‌లు' : 'Bookings'}
              </button>
              <button
                type="button"
                onClick={() => navigate('booking-history')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  page === 'booking-history'
                    ? 'bg-[#14532D] text-white'
                    : 'text-[#1E2F23] hover:bg-white'
                }`}
              >
                <History className="w-3.5 h-3.5" />
                {lang === 'te' ? 'చరిత్ర' : 'History'}
              </button>
              <button
                type="button"
                onClick={() => navigate('reviews-complaints')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  page === 'reviews-complaints'
                    ? 'bg-[#14532D] text-white'
                    : 'text-[#1E2F23] hover:bg-white'
                }`}
              >
                <MessageSquareWarning className="w-3.5 h-3.5" />
                {lang === 'te' ? 'సమీక్షలు' : 'Reviews & Support'}
              </button>
            </div>

            <div className="flex items-center gap-2 shrink-0 text-xs">
              {currentUser ? (
                <>
                  <button
                    type="button"
                    onClick={() => navigate('notifications')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md font-medium whitespace-nowrap cursor-pointer ${
                      page === 'notifications'
                        ? 'bg-[#14532D] text-white'
                        : 'text-[#1E2F23] hover:bg-white'
                    }`}
                  >
                    <Bell className="w-3.5 h-3.5" />
                    <span>{unreadCount}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('profile')}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md font-medium whitespace-nowrap cursor-pointer ${
                      page === 'profile'
                        ? 'bg-[#14532D] text-white'
                        : 'text-[#1E2F23] hover:bg-white'
                    }`}
                  >
                    {currentUser.role === 'admin' ? (
                      <ShieldCheck className="w-3.5 h-3.5" />
                    ) : (
                      <User className="w-3.5 h-3.5" />
                    )}
                    <span className="max-w-[120px] truncate">
                      {currentUser.displayName}
                    </span>
                    <span className="opacity-70">
                      ({currentUser.isDemo ? 'Demo' : 'Live'})
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={logout}
                    className="px-2.5 py-1.5 rounded-md font-medium text-[#B45309] hover:bg-white whitespace-nowrap cursor-pointer"
                  >
                    {t(lang, 'navSignOut')}
                  </button>
                </>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => navigate('auth-farmer')}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md font-medium text-[#14532D] hover:bg-white whitespace-nowrap cursor-pointer"
                  >
                    <Sprout className="w-3.5 h-3.5" />
                    {lang === 'te' ? 'రైతు లాగిన్' : 'Farmer Portal'}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('auth-provider')}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md font-medium text-[#14532D] hover:bg-white whitespace-nowrap cursor-pointer"
                  >
                    {lang === 'te' ? 'యజమాని లాగిన్' : 'Provider Portal'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
