import React, { useMemo } from 'react';
import {
  ArrowRight,
  Bot,
  CalendarClock,
  ShieldCheck,
  Sprout,
  Tractor,
  Truck,
  Users,
  Warehouse,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { t } from '../i18n/translations';
import { ASSETS } from '../data/demoData';
import { PageRoute, ResourceCategory } from '../types';
import { SearchBarWithVoice } from '../components/SearchBarWithVoice';
import { ResourceCard } from '../components/ResourceCard';
import { ResourceMap } from '../components/ResourceMap';
import { ImageWithFallback } from '../components/ImageWithFallback';

export const LandingPage: React.FC = () => {
  const {
    lang,
    navigate,
    resources,
    searchQuery,
    setSearchQuery,
    sharedGroups,
  } = usePlatform();

  const approvedResources = useMemo(
    () =>
      resources
        .filter((r) => r.approvalStatus === 'approved')
        .filter((r) => {
          if (!searchQuery.trim()) return true;
          const q = searchQuery.toLowerCase();
          return (
            r.title.toLowerCase().includes(q) ||
            r.titleTe.toLowerCase().includes(q) ||
            r.district.toLowerCase().includes(q) ||
            r.subType.toLowerCase().includes(q) ||
            r.category.toLowerCase().includes(q)
          );
        }),
    [resources, searchQuery]
  );

  const categories: {
    key: ResourceCategory;
    route: PageRoute;
    titleKey: string;
    descKey: string;
    image: string;
    icon: React.ReactNode;
    count: number;
  }[] = [
    {
      key: 'machinery',
      route: 'rental-machinery',
      titleKey: 'catMachinery',
      descKey: 'catMachineryDesc',
      image: ASSETS.machinery,
      icon: <Tractor className="w-5 h-5 text-[#14532D]" />,
      count: resources.filter((r) => r.category === 'machinery' && r.approvalStatus === 'approved').length,
    },
    {
      key: 'labour',
      route: 'rental-labour',
      titleKey: 'catLabour',
      descKey: 'catLabourDesc',
      image: ASSETS.labour,
      icon: <Users className="w-5 h-5 text-[#14532D]" />,
      count: resources.filter((r) => r.category === 'labour' && r.approvalStatus === 'approved').length,
    },
    {
      key: 'storage',
      route: 'rental-storage',
      titleKey: 'catStorage',
      descKey: 'catStorageDesc',
      image: ASSETS.storage,
      icon: <Warehouse className="w-5 h-5 text-[#14532D]" />,
      count: resources.filter((r) => r.category === 'storage' && r.approvalStatus === 'approved').length,
    },
    {
      key: 'transport',
      route: 'rental-transport',
      titleKey: 'catTransport',
      descKey: 'catTransportDesc',
      image: ASSETS.transport,
      icon: <Truck className="w-5 h-5 text-[#14532D]" />,
      count: resources.filter((r) => r.category === 'transport' && r.approvalStatus === 'approved').length,
    },
  ];

  const spotlightGroup = sharedGroups[0];

  return (
    <div className="space-y-16 pb-12">
      {/* Hero Split Section */}
      <section className="bg-white border-b border-[#DCE6DC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              <div className="text-sm font-semibold text-[#15803D]">
                {t(lang, 'brand')} · {t(lang, 'tagline')}
              </div>

              <h1
                className="font-display font-bold text-[#111C14] tracking-tight leading-[1.12]"
                style={{
                  fontSize: 'clamp(2.1rem, 3.8vw, 3.4rem)',
                  textWrap: 'balance',
                }}
              >
                {t(lang, 'heroHeadline')}
              </h1>

              <p className="text-base text-[#4A5D4E] leading-relaxed max-w-2xl">
                {t(lang, 'heroBody')}
              </p>

              <SearchBarWithVoice
                value={searchQuery}
                onChange={setSearchQuery}
                onSubmit={() => navigate('rental-machinery')}
              />

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => navigate('rental-machinery')}
                  className="inline-flex items-center gap-2 px-5 py-3 bg-[#14532D] text-white text-sm font-semibold rounded-xl hover:bg-[#166534] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {t(lang, 'heroCtaPrimary')}
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('shared-rental')}
                  className="inline-flex items-center gap-2 px-5 py-3 bg-[#EDF4EE] text-[#14532D] text-sm font-semibold rounded-xl border border-[#DCE6DC] hover:bg-[#DCE6DC]/60 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {t(lang, 'heroCtaSecondary')}
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="h-full min-h-[280px] rounded-2xl overflow-hidden border border-[#DCE6DC] bg-[#EDF4EE]">
                <ImageWithFallback
                  src={ASSETS.hero}
                  alt="Andhra Pradesh irrigated rice farmland with agricultural tractor"
                  className="w-full h-full lg:h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Full-width KPI / Proof Strip below Hero */}
          <div className="mt-10 pt-8 border-t border-[#DCE6DC] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <div className="text-2xl font-bold font-mono tabular-nums text-[#14532D]">
                04
              </div>
              <div className="text-sm font-semibold text-[#111C14] mt-0.5">
                {t(lang, 'statProblemsSolved')}
              </div>
              <div className="text-xs text-[#4A5D4E] mt-0.5">
                Machinery · Labour · Storage · Transport
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold font-mono tabular-nums text-[#14532D]">
                05
              </div>
              <div className="text-sm font-semibold text-[#111C14] mt-0.5">
                {t(lang, 'statDistricts')}
              </div>
              <div className="text-xs text-[#4A5D4E] mt-0.5">
                Vijayawada · Guntur · Tenali · Eluru · Machilipatnam
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold font-mono tabular-nums text-[#14532D]">
                45%
              </div>
              <div className="text-sm font-semibold text-[#111C14] mt-0.5">
                {t(lang, 'statSavings')}
              </div>
              <div className="text-xs text-[#4A5D4E] mt-0.5">
                Proportional per-acre cost sharing
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold font-mono tabular-nums text-[#14532D]">
                2
              </div>
              <div className="text-sm font-semibold text-[#111C14] mt-0.5">
                {lang === 'te' ? 'తెలుగు & English సహాయం' : 'Bilingual + Voice Search'}
              </div>
              <div className="text-xs text-[#4A5D4E] mt-0.5">
                Built for farmer accessibility
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Four Rental Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#111C14] tracking-tight">
              {lang === 'te'
                ? 'నాలుగు ప్రధాన వ్యవసాయ అద్దె సేవలు'
                : 'Four Integrated Rental Modules'}
            </h2>
            <p className="text-sm text-[#4A5D4E] mt-1">
              {lang === 'te'
                ? 'యంత్రాలు, కూలీలు, గోదాములు మరియు రవాణా — అన్నీ ఒకే వేదికపై.'
                : 'Book verified machinery, skilled labour squads, cold & grain storage, or mandi transport from one unified portal.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat) => (
            <button
              key={cat.key}
              type="button"
              onClick={() => navigate(cat.route)}
              className="group text-left bg-white border border-[#DCE6DC] rounded-xl overflow-hidden hover:border-[#14532D] transition-colors cursor-pointer flex flex-col"
            >
              <div className="overflow-hidden">
                <ImageWithFallback
                  src={cat.image}
                  alt={t(lang, cat.titleKey)}
                  className="w-full h-44 object-cover group-hover:scale-[1.02] transition-transform duration-200"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="p-2 rounded-lg bg-[#EDF4EE] inline-flex">
                      {cat.icon}
                    </span>
                    <span className="text-xs font-mono tabular-nums text-[#4A5D4E]">
                      {cat.count} {lang === 'te' ? 'అందుబాటులో' : 'listings'}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#111C14] mb-1.5">
                    {t(lang, cat.titleKey)}
                  </h3>
                  <p className="text-sm text-[#4A5D4E] leading-relaxed">
                    {t(lang, cat.descKey)}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#DCE6DC]/70 inline-flex items-center gap-1.5 text-xs font-semibold text-[#14532D]">
                  <span>{lang === 'te' ? 'విభాగం తెరవండి' : 'Open Module'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Smart Shared Rental Spotlight */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-white border border-[#DCE6DC] rounded-2xl p-6 sm:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-4">
              <div className="text-xs font-semibold text-[#15803D]">
                {lang === 'te'
                  ? 'చిన్న మరియు సన్నకారు రైతుల కోసం ప్రత్యేక సదుపాయం'
                  : 'Designed for Smallholder Landholdings'}
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#111C14] tracking-tight">
                {t(lang, 'sharedTitle')}
              </h2>
              <p className="text-sm text-[#4A5D4E] leading-relaxed">
                {t(lang, 'sharedSubtitle')}
              </p>

              <div className="grid grid-cols-3 gap-4 pt-2 border-t border-[#DCE6DC]">
                <div>
                  <div className="text-xs text-[#4A5D4E]">Farmer A</div>
                  <div className="text-lg font-bold font-mono tabular-nums text-[#111C14]">
                    2 Acres
                  </div>
                  <div className="text-xs text-[#15803D] font-mono tabular-nums">
                    ₹2,200 share
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#4A5D4E]">Farmer B</div>
                  <div className="text-lg font-bold font-mono tabular-nums text-[#111C14]">
                    3 Acres
                  </div>
                  <div className="text-xs text-[#15803D] font-mono tabular-nums">
                    ₹3,300 share
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#4A5D4E]">Farmer C</div>
                  <div className="text-lg font-bold font-mono tabular-nums text-[#111C14]">
                    2 Acres
                  </div>
                  <div className="text-xs text-[#15803D] font-mono tabular-nums">
                    ₹2,200 share
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => navigate('shared-rental')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#14532D] text-white text-sm font-semibold rounded-lg hover:bg-[#166534] transition-colors cursor-pointer"
                >
                  {lang === 'te'
                    ? 'షేర్డ్ గ్రూప్‌లను చూడండి'
                    : 'Open Shared Rental Planner'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 bg-[#F8FAF7] border border-[#DCE6DC] rounded-xl p-6 space-y-4">
              {spotlightGroup && (
                <>
                  <div className="flex items-center justify-between text-xs text-[#4A5D4E]">
                    <span>
                      {spotlightGroup.village}, {spotlightGroup.district} ·{' '}
                      {spotlightGroup.targetDate}
                    </span>
                    <span className="font-semibold text-[#14532D]">
                      {spotlightGroup.status} · Demo Group
                    </span>
                  </div>
                  <div className="text-lg font-bold text-[#111C14]">
                    {spotlightGroup.machineryType} ({spotlightGroup.totalAcres} Acres Combined)
                  </div>
                  <div className="space-y-2 text-sm">
                    {spotlightGroup.participants.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between py-2 border-b border-[#DCE6DC]/70 last:border-0"
                      >
                        <span className="text-[#111C14] font-medium">
                          {p.farmerName} ({p.acres} ac)
                        </span>
                        <span className="font-mono tabular-nums font-semibold text-[#14532D]">
                          ₹{p.shareInr.toLocaleString('en-IN')}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="pt-2 flex items-center justify-between text-xs font-medium text-[#4A5D4E]">
                    <span>Group Rate: ₹{spotlightGroup.costPerAcreInr}/acre</span>
                    <span className="text-[#15803D]">
                      Solo avg: ₹1,650/acre (33% saved)
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Marketplace + Interactive Map */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#111C14] tracking-tight">
              {lang === 'te'
                ? 'ఆంధ్రప్రదేశ్ ప్రాంతీయ వనరుల మ్యాప్ & జాబితాలు'
                : 'Verified & Demo Resources Across Andhra Pradesh'}
            </h2>
            <p className="text-sm text-[#4A5D4E] mt-1">
              {lang === 'te'
                ? 'విజయవాడ, గుంటూరు, తెనాలి, ఏలూరు మరియు మచిలీపట్నం కేంద్రాలు.'
                : 'Click any marker on OpenStreetMap or browse approved machinery, labour, storage, and transport below.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('rental-machinery')}
            className="text-sm font-semibold text-[#14532D] hover:underline cursor-pointer whitespace-nowrap"
          >
            {lang === 'te' ? 'అన్ని వనరులు చూడండి →' : 'View Full Catalog →'}
          </button>
        </div>

        <ResourceMap
          resources={approvedResources}
          onSelectResource={(id) => navigate('resource-details', id)}
          heightClass="h-[340px]"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {approvedResources.slice(0, 6).map((res) => (
            <ResourceCard key={res.id} resource={res} />
          ))}
        </div>
      </section>

      {/* Role Portals + AI Tools */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-[#DCE6DC] rounded-xl p-6 flex flex-col justify-between">
            <div>
              <Sprout className="w-6 h-6 text-[#14532D] mb-3" />
              <h3 className="text-lg font-bold text-[#111C14] mb-1.5">
                {t(lang, 'farmerPortal')}
              </h3>
              <p className="text-sm text-[#4A5D4E] leading-relaxed mb-5">
                Register your village & acreage, compare transparent prices, request shared tractors, and track bookings live.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('auth-farmer')}
              className="w-full py-2.5 bg-[#14532D] text-white text-sm font-semibold rounded-lg hover:bg-[#166534] transition-colors cursor-pointer"
            >
              {lang === 'te' ? 'రైతు పోర్టల్ తెరవండి' : 'Continue as Farmer'}
            </button>
          </div>

          <div className="bg-white border border-[#DCE6DC] rounded-xl p-6 flex flex-col justify-between">
            <div>
              <ShieldCheck className="w-6 h-6 text-[#14532D] mb-3" />
              <h3 className="text-lg font-bold text-[#111C14] mb-1.5">
                {t(lang, 'providerPortal')}
              </h3>
              <p className="text-sm text-[#4A5D4E] leading-relaxed mb-5">
                List tractors, harvesters, labour teams, cold storage, or transport vehicles and manage confirmed earnings.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('auth-provider')}
              className="w-full py-2.5 bg-[#EDF4EE] text-[#14532D] border border-[#DCE6DC] text-sm font-semibold rounded-lg hover:bg-[#DCE6DC]/60 transition-colors cursor-pointer"
            >
              {lang === 'te' ? 'యజమాని పోర్టల్ తెరవండి' : 'Continue as Provider'}
            </button>
          </div>

          <div className="bg-white border border-[#DCE6DC] rounded-xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Bot className="w-6 h-6 text-[#14532D]" />
                <CalendarClock className="w-5 h-5 text-[#15803D]" />
              </div>
              <h3 className="text-lg font-bold text-[#111C14] mb-1.5">
                {lang === 'te'
                  ? 'AI పంట ప్రణాళిక & సూచనలు'
                  : 'AI Resource Advisor & Farm Planner'}
              </h3>
              <p className="text-sm text-[#4A5D4E] leading-relaxed mb-5">
                Generate tailored machinery, labour, storage, and transport schedules powered by Gemini AI in English or Telugu.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => navigate('ai-recommend')}
                className="flex-1 py-2.5 bg-[#14532D] text-white text-xs font-semibold rounded-lg hover:bg-[#166534] transition-colors cursor-pointer"
              >
                {lang === 'te' ? 'AI సూచనలు' : 'AI Advisor'}
              </button>
              <button
                type="button"
                onClick={() => navigate('ai-planner')}
                className="flex-1 py-2.5 bg-[#EDF4EE] text-[#14532D] border border-[#DCE6DC] text-xs font-semibold rounded-lg hover:bg-[#DCE6DC]/60 transition-colors cursor-pointer"
              >
                {lang === 'te' ? 'పంట ప్రణాళిక' : 'Farm Planner'}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
