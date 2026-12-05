import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Scale,
  SlidersHorizontal,
  Tractor,
  Truck,
  Users,
  Warehouse,
  X,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { AP_LOCATIONS, calculateDistanceKm } from '../data/demoData';
import { t } from '../i18n/translations';
import { ResourceCategory } from '../types';
import { ResourceCard } from '../components/ResourceCard';
import { ResourceMap } from '../components/ResourceMap';
import { SearchBarWithVoice } from '../components/SearchBarWithVoice';

const SUBTYPES: Record<ResourceCategory, string[]> = {
  machinery: [
    'All',
    'Tractor',
    'Harvester',
    'Rotavator',
    'Cultivator',
    'Seed drill',
    'Sprayer',
    'Irrigation pump',
  ],
  labour: [
    'All',
    'Sowing',
    'Transplantation',
    'Weeding',
    'Harvesting',
    'Spraying',
  ],
  storage: [
    'All',
    'Grain Warehouse',
    'Cold Storage',
    'Temporary Crop Storage',
    'Fruits & Vegetables Storage',
  ],
  transport: [
    'All',
    'Tractor Trolley',
    'Mini Truck',
    'Goods Transport Vehicle',
    'Large Transport Vehicle',
  ],
};

export const RentalModulePage: React.FC<{ category: ResourceCategory }> = ({
  category,
}) => {
  const {
    lang,
    resources,
    searchQuery,
    setSearchQuery,
    navigate,
  } = usePlatform();

  const [districtFilter, setDistrictFilter] = useState<string>('All');
  const [subTypeFilter, setSubTypeFilter] = useState<string>('All');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [availDate, setAvailDate] = useState<string>('2026-12-10');
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [machineryRateView, setMachineryRateView] = useState<
    'default' | 'hour' | 'day' | 'acre'
  >('default');

  // Labour requirement estimator
  const [workerCount, setWorkerCount] = useState<number>(10);
  const [labourDays, setLabourDays] = useState<number>(2);
  const [labourTask, setLabourTask] = useState<string>('Transplantation');

  // Storage requirement estimator
  const [storageCrop, setStorageCrop] = useState<string>('Paddy / Chilli');
  const [storageTonnes, setStorageTonnes] = useState<number>(5);
  const [storageMonths, setStorageMonths] = useState<number>(2);

  // Transport route & cost estimator
  const [pickupCity, setPickupCity] = useState<string>('Tenali');
  const [destCity, setDestCity] = useState<string>('Guntur');
  const [cargoTonnes, setCargoTonnes] = useState<number>(2);

  const estimatedDistanceKm = useMemo(
    () => calculateDistanceKm(pickupCity, destCity),
    [pickupCity, destCity]
  );

  const filteredResources = useMemo(() => {
    return resources
      .filter((r) => r.category === category && r.approvalStatus === 'approved')
      .filter((r) => {
        if (districtFilter !== 'All' && r.district !== districtFilter) return false;
        if (
          subTypeFilter !== 'All' &&
          !r.subType.toLowerCase().includes(subTypeFilter.toLowerCase()) &&
          !r.title.toLowerCase().includes(subTypeFilter.toLowerCase())
        ) {
          return false;
        }
        if (maxPrice && Number(maxPrice) > 0 && r.priceInr > Number(maxPrice)) {
          return false;
        }
        if (availDate && (availDate < r.availableFrom || availDate > r.availableTo)) {
          return false;
        }
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          return (
            r.title.toLowerCase().includes(q) ||
            r.titleTe.toLowerCase().includes(q) ||
            r.district.toLowerCase().includes(q) ||
            r.village.toLowerCase().includes(q) ||
            r.subType.toLowerCase().includes(q)
          );
        }
        return true;
      });
  }, [
    resources,
    category,
    districtFilter,
    subTypeFilter,
    maxPrice,
    availDate,
    searchQuery,
  ]);

  const comparedItems = useMemo(
    () => resources.filter((r) => compareIds.includes(r.id)),
    [resources, compareIds]
  );

  const toggleCompare = (id: string) => {
    setCompareIds((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : prev.length >= 3
          ? [...prev.slice(1), id]
          : [...prev, id]
    );
  };

  const meta = {
    machinery: {
      title: t(lang, 'catMachinery'),
      desc: t(lang, 'catMachineryDesc'),
      icon: <Tractor className="w-6 h-6 text-[#14532D]" />,
    },
    labour: {
      title: t(lang, 'catLabour'),
      desc: t(lang, 'catLabourDesc'),
      icon: <Users className="w-6 h-6 text-[#14532D]" />,
    },
    storage: {
      title: t(lang, 'catStorage'),
      desc: t(lang, 'catStorageDesc'),
      icon: <Warehouse className="w-6 h-6 text-[#14532D]" />,
    },
    transport: {
      title: t(lang, 'catTransport'),
      desc: t(lang, 'catTransportDesc'),
      icon: <Truck className="w-6 h-6 text-[#14532D]" />,
    },
  }[category];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header & Category Switch */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-3 rounded-xl bg-[#EDF4EE] border border-[#DCE6DC]">
            {meta.icon}
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#111C14]">
              {meta.title}
            </h1>
            <p className="text-sm text-[#4A5D4E] mt-1">{meta.desc}</p>
          </div>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#EDF4EE] border border-[#DCE6DC] rounded-lg overflow-x-auto">
          {(['machinery', 'labour', 'storage', 'transport'] as ResourceCategory[]).map(
            (cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSubTypeFilter('All');
                  navigate(`rental-${cat}`);
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md capitalize whitespace-nowrap cursor-pointer ${
                  category === cat
                    ? 'bg-[#14532D] text-white'
                    : 'text-[#1E2F23] hover:bg-white'
                }`}
              >
                {cat}
              </button>
            )
          )}
        </div>
      </div>

      {/* Category-Specific Planning Calculators */}
      {category === 'labour' && (
        <div className="bg-white border border-[#DCE6DC] rounded-2xl p-6 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold text-[#111C14] mb-1">
              Agricultural Task
            </label>
            <select
              value={labourTask}
              onChange={(e) => {
                setLabourTask(e.target.value);
                setSubTypeFilter(e.target.value);
              }}
              className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg bg-white"
            >
              {SUBTYPES.labour.filter((s) => s !== 'All').map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#111C14] mb-1">
              Number of Workers
            </label>
            <input
              type="number"
              min={1}
              max={60}
              value={workerCount}
              onChange={(e) => setWorkerCount(Number(e.target.value) || 1)}
              className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg font-mono tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#111C14] mb-1">
              Duration (Days)
            </label>
            <input
              type="number"
              min={1}
              max={30}
              value={labourDays}
              onChange={(e) => setLabourDays(Number(e.target.value) || 1)}
              className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg font-mono tabular-nums"
            />
          </div>
          <div className="bg-[#EDF4EE] rounded-xl p-3 border border-[#DCE6DC]">
            <div className="text-xs text-[#4A5D4E]">Expected Payment Est.</div>
            <div className="text-lg font-bold font-mono tabular-nums text-[#14532D]">
              ₹{(workerCount * labourDays * 550).toLocaleString('en-IN')}
            </div>
          </div>
        </div>
      )}

      {category === 'storage' && (
        <div className="bg-white border border-[#DCE6DC] rounded-2xl p-6 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold text-[#111C14] mb-1">
              Crop Type
            </label>
            <input
              type="text"
              value={storageCrop}
              onChange={(e) => setStorageCrop(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#111C14] mb-1">
              Quantity (Tonnes)
            </label>
            <input
              type="number"
              min={1}
              max={500}
              value={storageTonnes}
              onChange={(e) => setStorageTonnes(Number(e.target.value) || 1)}
              className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg font-mono tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#111C14] mb-1">
              Duration (Months)
            </label>
            <input
              type="number"
              min={1}
              max={12}
              value={storageMonths}
              onChange={(e) => setStorageMonths(Number(e.target.value) || 1)}
              className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg font-mono tabular-nums"
            />
          </div>
          <div className="bg-[#EDF4EE] rounded-xl p-3 border border-[#DCE6DC]">
            <div className="text-xs text-[#4A5D4E]">Cold Storage Est.</div>
            <div className="text-lg font-bold font-mono tabular-nums text-[#14532D]">
              ₹{(storageTonnes * storageMonths * 950).toLocaleString('en-IN')}
            </div>
          </div>
        </div>
      )}

      {category === 'transport' && (
        <div className="space-y-4">
          <div className="bg-white border border-[#DCE6DC] rounded-2xl p-6 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div>
              <label className="block text-xs font-semibold text-[#111C14] mb-1">
                Pickup Location
              </label>
              <select
                value={pickupCity}
                onChange={(e) => setPickupCity(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg bg-white"
              >
                {Object.keys(AP_LOCATIONS).map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111C14] mb-1">
                Destination Mandi / Hub
              </label>
              <select
                value={destCity}
                onChange={(e) => setDestCity(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg bg-white"
              >
                {Object.keys(AP_LOCATIONS).map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111C14] mb-1">
                Crop Quantity (Tonnes)
              </label>
              <input
                type="number"
                min={0.5}
                step="0.5"
                value={cargoTonnes}
                onChange={(e) => setCargoTonnes(Number(e.target.value) || 1)}
                className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg font-mono tabular-nums"
              />
            </div>
            <div className="bg-[#EDF4EE] rounded-xl p-3 border border-[#DCE6DC]">
              <div className="text-xs text-[#4A5D4E]">
                Est. Route ({estimatedDistanceKm} km)
              </div>
              <div className="text-lg font-bold font-mono tabular-nums text-[#14532D]">
                ₹{(450 + estimatedDistanceKm * (cargoTonnes > 4 ? 45 : 28)).toLocaleString('en-IN')}
              </div>
            </div>
          </div>

          <ResourceMap
            resources={filteredResources}
            onSelectResource={(id) => navigate('resource-details', id)}
            routeFrom={{
              lat: AP_LOCATIONS[pickupCity]?.lat || 16.2379,
              lng: AP_LOCATIONS[pickupCity]?.lng || 80.6444,
              label: pickupCity,
            }}
            routeTo={{
              lat: AP_LOCATIONS[destCity]?.lat || 16.3067,
              lng: AP_LOCATIONS[destCity]?.lng || 80.4365,
              label: destCity,
            }}
            heightClass="h-[260px]"
          />
        </div>
      )}

      {/* Search & Filter Controls */}
      <div className="bg-white border border-[#DCE6DC] rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-5">
            <SearchBarWithVoice value={searchQuery} onChange={setSearchQuery} />
          </div>
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-[#4A5D4E] mb-1">
                {t(lang, 'districtFilter')}
              </label>
              <select
                value={districtFilter}
                onChange={(e) => setDistrictFilter(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg bg-white"
              >
                <option value="All">{t(lang, 'allDistricts')}</option>
                {Object.keys(AP_LOCATIONS).map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#4A5D4E] mb-1">
                {t(lang, 'maxPrice')}
              </label>
              <input
                type="number"
                placeholder="Any"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#4A5D4E] mb-1">
                <Calendar className="w-3 h-3 inline mr-1" />
                {t(lang, 'availabilityDate')}
              </label>
              <input
                type="date"
                value={availDate}
                onChange={(e) => setAvailDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg"
              />
            </div>
          </div>
        </div>

        {/* Subtype Chips + Machinery Rate Mode */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#DCE6DC]">
          <div className="flex flex-wrap items-center gap-1.5">
            <SlidersHorizontal className="w-4 h-4 text-[#4A5D4E] mr-1" />
            {SUBTYPES[category].map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setSubTypeFilter(sub)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer transition-colors ${
                  subTypeFilter === sub
                    ? 'bg-[#14532D] text-white'
                    : 'bg-[#F8FAF7] text-[#1E2F23] border border-[#DCE6DC] hover:bg-[#EDF4EE]'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>

          {category === 'machinery' && (
            <div className="flex items-center gap-1 p-1 bg-[#F8FAF7] border border-[#DCE6DC] rounded-lg text-xs">
              {(['default', 'hour', 'day', 'acre'] as const).map((unit) => (
                <button
                  key={unit}
                  type="button"
                  onClick={() => setMachineryRateView(unit)}
                  className={`px-2.5 py-1 rounded-md font-medium capitalize cursor-pointer ${
                    machineryRateView === unit
                      ? 'bg-[#14532D] text-white'
                      : 'text-[#4A5D4E]'
                  }`}
                >
                  {unit === 'default' ? 'Standard' : `Per ${unit}`}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Side-by-Side Comparison Drawer */}
      {comparedItems.length > 0 && (
        <div className="bg-white border border-[#14532D] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#14532D] inline-flex items-center gap-2">
              <Scale className="w-4 h-4" />
              Side-by-Side Rental Cost & Specs Comparison ({comparedItems.length}/3)
            </h2>
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="text-xs text-[#4A5D4E] hover:text-[#111C14] inline-flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              Clear
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#EDF4EE] text-xs text-[#111C14]">
                <tr>
                  <th className="text-left px-3 py-2">Resource</th>
                  <th className="text-left px-3 py-2">District</th>
                  <th className="text-left px-3 py-2">Provider Trust</th>
                  <th className="text-right px-3 py-2">Rate</th>
                  <th className="text-left px-3 py-2">Capacity</th>
                  <th className="text-right px-3 py-2">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE6DC]">
                {comparedItems.map((item) => (
                  <tr key={item.id}>
                    <td className="px-3 py-2.5 font-semibold text-[#111C14]">
                      {lang === 'te' ? item.titleTe : item.title}
                    </td>
                    <td className="px-3 py-2.5 text-[#4A5D4E]">{item.district}</td>
                    <td className="px-3 py-2.5 text-xs">
                      {item.providerVerified ? 'Verified Provider' : 'Pending'}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums font-bold text-[#14532D]">
                      ₹{item.priceInr.toLocaleString('en-IN')}/{item.pricingUnit}
                    </td>
                    <td className="px-3 py-2.5 text-xs text-[#4A5D4E]">
                      {item.capacityLabel}
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => navigate('resource-details', item.id)}
                        className="px-3 py-1 bg-[#14532D] text-white text-xs font-semibold rounded-md cursor-pointer"
                      >
                        {t(lang, 'bookNow')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Results Grid */}
      {filteredResources.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredResources.map((item) => {
            const displayItem =
              category === 'machinery' && machineryRateView !== 'default'
                ? {
                    ...item,
                    pricingUnit: machineryRateView,
                    priceInr:
                      machineryRateView === 'hour'
                        ? item.perHourPriceInr || item.priceInr
                        : machineryRateView === 'day'
                          ? item.perDayPriceInr || item.priceInr * 6
                          : item.perAcrePriceInr || item.priceInr * 2,
                  }
                : item;
            return (
              <ResourceCard
                key={item.id}
                resource={displayItem}
                isCompared={compareIds.includes(item.id)}
                onToggleCompare={toggleCompare}
              />
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-[#DCE6DC] rounded-2xl p-10 text-center space-y-3">
          <p className="text-sm text-[#4A5D4E]">{t(lang, 'noResults')}</p>
          <button
            type="button"
            onClick={() => {
              setDistrictFilter('All');
              setSubTypeFilter('All');
              setMaxPrice('');
              setSearchQuery('');
            }}
            className="px-4 py-2 bg-[#14532D] text-white text-xs font-semibold rounded-lg cursor-pointer"
          >
            {t(lang, 'clearFilters')}
          </button>
        </div>
      )}
    </div>
  );
};
