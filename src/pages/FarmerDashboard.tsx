import React from 'react';
import {
  ArrowRight,
  Bell,
  Bot,
  CalendarCheck,
  History,
  Tractor,
  Truck,
  Users,
  Warehouse,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { ASSETS } from '../data/demoData';
import { getStatusLabel, t } from '../i18n/translations';
import { SearchBarWithVoice } from '../components/SearchBarWithVoice';
import { ResourceCard } from '../components/ResourceCard';
import { ImageWithFallback } from '../components/ImageWithFallback';

export const FarmerDashboard: React.FC = () => {
  const {
    lang,
    currentUser,
    farmerProfile,
    resources,
    bookings,
    sharedGroups,
    notifications,
    searchQuery,
    setSearchQuery,
    navigate,
  } = usePlatform();

  const myFarmerId = currentUser?.uid || 'demo_farmer_ramesh';
  const myBookings = bookings.filter((b) => b.farmerId === myFarmerId);
  const upcoming = myBookings.filter(
    (b) => !['Completed', 'Cancelled', 'Rejected'].includes(b.status)
  );
  const history = myBookings.filter((b) =>
    ['Completed', 'Cancelled', 'Rejected'].includes(b.status)
  );

  const nearbyResources = resources
    .filter((r) => r.approvalStatus === 'approved')
    .sort((a, b) =>
      a.district === farmerProfile.district ? -1 : b.district === farmerProfile.district ? 1 : 0
    )
    .slice(0, 3);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      {/* Welcome & Search Header */}
      <div className="bg-white border border-[#DCE6DC] rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-[#15803D]">
            {farmerProfile.village}, {farmerProfile.district} ·{' '}
            <span className="font-mono tabular-nums">
              {farmerProfile.landAreaAcres} Acres
            </span>{' '}
            · {farmerProfile.primaryCrop}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#111C14]">
            {t(lang, 'welcomeFarmer')}, {currentUser?.displayName || farmerProfile.fullName}
          </h1>
          <p className="text-sm text-[#4A5D4E]">
            {currentUser?.isDemo
              ? 'Demo Farmer Session · Demo bookings persist locally and are labeled clearly.'
              : 'Live Firebase Session · Bookings sync directly with Firestore.'}
          </p>
        </div>

        <div className="w-full lg:max-w-md">
          <SearchBarWithVoice
            value={searchQuery}
            onChange={setSearchQuery}
            onSubmit={() => navigate('rental-machinery')}
          />
        </div>
      </div>

      {/* Four Category Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          {
            route: 'rental-machinery' as const,
            title: t(lang, 'catMachinery'),
            img: ASSETS.machinery,
            icon: <Tractor className="w-4 h-4 text-[#14532D]" />,
          },
          {
            route: 'rental-labour' as const,
            title: t(lang, 'catLabour'),
            img: ASSETS.labour,
            icon: <Users className="w-4 h-4 text-[#14532D]" />,
          },
          {
            route: 'rental-storage' as const,
            title: t(lang, 'catStorage'),
            img: ASSETS.storage,
            icon: <Warehouse className="w-4 h-4 text-[#14532D]" />,
          },
          {
            route: 'rental-transport' as const,
            title: t(lang, 'catTransport'),
            img: ASSETS.transport,
            icon: <Truck className="w-4 h-4 text-[#14532D]" />,
          },
        ].map((cat) => (
          <button
            key={cat.route}
            type="button"
            onClick={() => navigate(cat.route)}
            className="bg-white border border-[#DCE6DC] rounded-xl overflow-hidden text-left hover:border-[#14532D] transition-colors cursor-pointer"
          >
            <ImageWithFallback
              src={cat.img}
              alt={cat.title}
              className="w-full h-32 object-cover"
            />
            <div className="p-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-bold text-sm text-[#111C14]">
                {cat.icon}
                <span>{cat.title}</span>
              </div>
              <ArrowRight className="w-4 h-4 text-[#14532D]" />
            </div>
          </button>
        ))}
      </section>

      {/* Main Grid: Upcoming Bookings, Shared Opportunities, AI Recommendations, Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-8">
          {/* Upcoming Bookings */}
          <div className="bg-white border border-[#DCE6DC] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#111C14] inline-flex items-center gap-2">
                <CalendarCheck className="w-5 h-5 text-[#14532D]" />
                {t(lang, 'upcomingBookings')} ({upcoming.length})
              </h2>
              <button
                type="button"
                onClick={() => navigate('bookings')}
                className="text-xs font-semibold text-[#14532D] hover:underline cursor-pointer"
              >
                Manage All →
              </button>
            </div>
            {upcoming.length > 0 ? (
              <div className="divide-y divide-[#DCE6DC]">
                {upcoming.map((b) => (
                  <div
                    key={b.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs text-[#4A5D4E]">
                        {b.date} · {b.timeSlot} ·{' '}
                        {b.isDemo
                          ? t(lang, 'demoBookingLabel')
                          : t(lang, 'liveBookingLabel')}
                      </div>
                      <div className="font-bold text-sm text-[#111C14] mt-0.5">
                        {b.resourceTitle}
                      </div>
                      <div className="text-xs text-[#4A5D4E]">
                        {b.providerName} · {b.unitLabel}
                      </div>
                    </div>
                    <div className="text-left sm:text-right">
                      <div className="font-mono tabular-nums font-bold text-sm text-[#14532D]">
                        ₹{b.estimatedCostInr.toLocaleString('en-IN')}
                      </div>
                      <div className="text-xs font-semibold text-[#15803D] mt-0.5">
                        {getStatusLabel(lang, b.status)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#4A5D4E]">
                No active bookings yet. Browse machinery, labour, storage, or transport above.
              </p>
            )}
          </div>

          {/* Shared Rental Opportunities */}
          <div className="bg-white border border-[#DCE6DC] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#111C14]">
                {t(lang, 'sharedOpportunities')}
              </h2>
              <button
                type="button"
                onClick={() => navigate('shared-rental')}
                className="text-xs font-semibold text-[#14532D] hover:underline cursor-pointer"
              >
                Open Shared Module →
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {sharedGroups.slice(0, 2).map((grp) => (
                <div
                  key={grp.id}
                  className="p-4 rounded-xl bg-[#F8FAF7] border border-[#DCE6DC] space-y-2"
                >
                  <div className="text-xs text-[#4A5D4E]">
                    {grp.village}, {grp.district} · {grp.targetDate}
                  </div>
                  <div className="font-bold text-sm text-[#111C14]">
                    {grp.machineryType}
                  </div>
                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="font-mono tabular-nums text-[#14532D] font-semibold">
                      ₹{grp.costPerAcreInr}/acre · {grp.totalAcres} ac total
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate('shared-rental')}
                      className="font-semibold text-[#14532D] hover:underline cursor-pointer"
                    >
                      Review Share
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Booking History */}
          <div className="bg-white border border-[#DCE6DC] rounded-2xl p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#111C14] inline-flex items-center gap-2">
                <History className="w-5 h-5 text-[#14532D]" />
                {t(lang, 'recentHistory')}
              </h2>
              <button
                type="button"
                onClick={() => navigate('booking-history')}
                className="text-xs font-semibold text-[#14532D] hover:underline cursor-pointer"
              >
                Full History →
              </button>
            </div>
            {history.length > 0 ? (
              history.slice(0, 3).map((h) => (
                <div
                  key={h.id}
                  className="flex items-center justify-between py-2.5 border-b border-[#DCE6DC]/70 last:border-0 text-sm"
                >
                  <div>
                    <div className="font-semibold text-[#111C14]">{h.resourceTitle}</div>
                    <div className="text-xs text-[#4A5D4E]">
                      {h.date} · {getStatusLabel(lang, h.status)}
                    </div>
                  </div>
                  <div className="font-mono tabular-nums font-bold text-[#14532D]">
                    ₹{h.estimatedCostInr.toLocaleString('en-IN')}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-[#4A5D4E]">No completed bookings yet.</p>
            )}
          </div>
        </div>

        {/* Right Sidebar: Smart AI Recommendations & Notifications */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-[#14532D] text-white rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5" />
              <h2 className="text-base font-bold">{t(lang, 'smartRecs')}</h2>
            </div>
            <p className="text-xs text-white/85 leading-relaxed">
              Based on your {farmerProfile.landAreaAcres} acres of {farmerProfile.primaryCrop} in{' '}
              {farmerProfile.district}, Gemini AI can match optimal tractors, labour squads, and seasonal stages.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => navigate('ai-recommend')}
                className="flex-1 py-2.5 bg-white text-[#14532D] text-xs font-bold rounded-lg hover:bg-[#EDF4EE] cursor-pointer"
              >
                Get AI Advice
              </button>
              <button
                type="button"
                onClick={() => navigate('ai-planner')}
                className="flex-1 py-2.5 bg-[#15803D] text-white text-xs font-bold rounded-lg hover:bg-[#166534] cursor-pointer"
              >
                Farm Planner
              </button>
            </div>
          </div>

          <div className="bg-white border border-[#DCE6DC] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#111C14] inline-flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#14532D]" />
                {t(lang, 'notifications')}
              </h2>
              <button
                type="button"
                onClick={() => navigate('notifications')}
                className="text-xs font-semibold text-[#14532D] hover:underline cursor-pointer"
              >
                View All
              </button>
            </div>
            <div className="space-y-3">
              {notifications.slice(0, 3).map((n) => (
                <div
                  key={n.id}
                  className="p-3 rounded-xl bg-[#F8FAF7] border border-[#DCE6DC] text-xs space-y-1"
                >
                  <div className="font-bold text-[#111C14]">
                    {lang === 'te' ? n.titleTe : n.title}
                  </div>
                  <div className="text-[#4A5D4E]">
                    {lang === 'te' ? n.messageTe : n.message}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Nearby Resources */}
      <section className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-[#111C14]">
            {t(lang, 'nearbyResources')} ({farmerProfile.district})
          </h2>
          <button
            type="button"
            onClick={() => navigate('rental-machinery')}
            className="text-xs font-semibold text-[#14532D] hover:underline cursor-pointer"
          >
            Browse All Resources →
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {nearbyResources.map((r) => (
            <ResourceCard key={r.id} resource={r} />
          ))}
        </div>
      </section>
    </div>
  );
};
