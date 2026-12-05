import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Plus,
  ShieldCheck,
  Star,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { usePlatform } from '../context/PlatformContext';
import { AP_LOCATIONS, ASSETS } from '../data/demoData';
import { getStatusLabel, t } from '../i18n/translations';
import { PricingUnit, ResourceCategory } from '../types';

export const ProviderDashboard: React.FC = () => {
  const {
    lang,
    currentUser,
    providerProfiles,
    resources,
    bookings,
    reviews,
    addResourceListing,
    updateBookingStatus,
  } = usePlatform();

  const myProviderId = currentUser?.uid || 'demo_provider_srinivas';
  const myProfile =
    providerProfiles.find((p) => p.uid === myProviderId) || providerProfiles[0];

  const myResources = resources.filter((r) => r.providerId === myProviderId);
  const myBookings = bookings.filter((b) => b.providerId === myProviderId);
  const myReviews = reviews.filter((rev) => rev.providerId === myProviderId);

  const totalEarnings = useMemo(
    () =>
      myBookings
        .filter((b) => ['Confirmed', 'In Progress', 'Completed'].includes(b.status))
        .reduce((sum, b) => sum + b.estimatedCostInr, 0),
    [myBookings]
  );

  const chartData = useMemo(() => {
    const byCat: Record<string, number> = {
      machinery: 0,
      labour: 0,
      storage: 0,
      transport: 0,
    };
    myBookings.forEach((b) => {
      if (b.status !== 'Rejected' && b.status !== 'Cancelled') {
        byCat[b.category] = (byCat[b.category] || 0) + b.estimatedCostInr;
      }
    });
    return Object.entries(byCat).map(([name, revenue]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      revenue,
    }));
  }, [myBookings]);

  // Add listing form
  const [showAdd, setShowAdd] = useState(false);
  const [category, setCategory] = useState<ResourceCategory>('machinery');
  const [subType, setSubType] = useState('Tractor');
  const [title, setTitle] = useState('');
  const [titleTe, setTitleTe] = useState('');
  const [description, setDescription] = useState('');
  const [district, setDistrict] = useState('Tenali');
  const [village, setVillage] = useState('Angalakuduru');
  const [pricingUnit, setPricingUnit] = useState<PricingUnit>('hour');
  const [priceInr, setPriceInr] = useState('800');
  const [capacityLabel, setCapacityLabel] = useState('50 HP · Ready for field');
  const [availableFrom, setAvailableFrom] = useState('2026-12-05');
  const [availableTo, setAvailableTo] = useState('2027-04-30');
  const [imageUrl, setImageUrl] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 300 * 1024) {
      setFeedback('Please choose an image under 300 KB, or leave blank to use category photo.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || description.trim().length < 10) {
      setFeedback('Please provide a title and description (min 10 chars).');
      return;
    }
    await addResourceListing({
      category,
      subType,
      title,
      titleTe: titleTe || title,
      description,
      descriptionTe: description,
      district,
      village,
      pricingUnit,
      priceInr: Number(priceInr) || 500,
      capacityLabel,
      availableFrom,
      availableTo,
      imageUrl: imageUrl || ASSETS[category],
    });
    setTitle('');
    setTitleTe('');
    setDescription('');
    setImageUrl('');
    setShowAdd(false);
    setFeedback(
      'Resource submitted for Administrator approval. Once approved, it will appear in the farmer marketplace.'
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header */}
      <div className="bg-white border border-[#DCE6DC] rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium mb-1">
            {myProfile?.verificationStatus === 'verified' ? (
              <span className="inline-flex items-center gap-1 text-[#15803D]">
                <ShieldCheck className="w-4 h-4" />
                {t(lang, 'verifiedProvider')}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[#B45309]">
                <Clock className="w-4 h-4" />
                {t(lang, 'unverifiedProvider')}
              </span>
            )}
            <span aria-hidden="true">·</span>
            <span className="text-[#4A5D4E]">
              {myProfile?.village}, {myProfile?.district}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-[#111C14]">
            {currentUser?.displayName || myProfile?.businessName}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd((prev) => !prev)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#14532D] text-white text-sm font-semibold rounded-xl hover:bg-[#166534] cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          {t(lang, 'addResource')}
        </button>
      </div>

      {feedback && (
        <div className="p-4 rounded-xl bg-[#EDF4EE] border border-[#15803D]/30 text-sm text-[#14532D]">
          {feedback}
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-5">
        <div className="bg-white border border-[#DCE6DC] rounded-xl p-5">
          <div className="text-xs text-[#4A5D4E]">Active Listings</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#111C14] mt-1">
            {myResources.length}
          </div>
        </div>
        <div className="bg-white border border-[#DCE6DC] rounded-xl p-5">
          <div className="text-xs text-[#4A5D4E]">Pending Requests</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#B45309] mt-1">
            {myBookings.filter((b) => b.status === 'Pending').length}
          </div>
        </div>
        <div className="bg-white border border-[#DCE6DC] rounded-xl p-5">
          <div className="text-xs text-[#4A5D4E]">Confirmed / Completed Value</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#14532D] mt-1">
            ₹{totalEarnings.toLocaleString('en-IN')}
          </div>
        </div>
        <div className="bg-white border border-[#DCE6DC] rounded-xl p-5">
          <div className="text-xs text-[#4A5D4E]">Customer Rating</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#111C14] mt-1 inline-flex items-center gap-1.5">
            <Star className="w-5 h-5 text-[#B45309] fill-[#B45309]" />
            {myProfile?.ratingAvg.toFixed(1) || '4.8'}
          </div>
        </div>
      </div>

      {/* Add Resource Form */}
      {showAdd && (
        <form
          onSubmit={handleAddResource}
          className="bg-white border border-[#DCE6DC] rounded-2xl p-6 space-y-4"
        >
          <h2 className="text-lg font-bold text-[#111C14]">
            {t(lang, 'addResource')}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#111C14] mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ResourceCategory)}
                className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg bg-white"
              >
                <option value="machinery">Agricultural Machinery</option>
                <option value="labour">Agricultural Labour</option>
                <option value="storage">Storage Facility</option>
                <option value="transport">Transportation Vehicle</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111C14] mb-1">
                Resource Type (Subtype)
              </label>
              <input
                type="text"
                required
                value={subType}
                onChange={(e) => setSubType(e.target.value)}
                placeholder="Tractor, Harvester, Cold Storage, Mini Truck..."
                className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111C14] mb-1">
                District
              </label>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg bg-white"
              >
                {Object.keys(AP_LOCATIONS).map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111C14] mb-1">
                Title (English)
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="E.g., Swaraj 744 FE Tractor"
                className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111C14] mb-1">
                Title (Telugu - Optional)
              </label>
              <input
                type="text"
                value={titleTe}
                onChange={(e) => setTitleTe(e.target.value)}
                placeholder="స్వరాజ్ 744 ట్రాక్టర్"
                className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111C14] mb-1">
                Village
              </label>
              <input
                type="text"
                required
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111C14] mb-1">
                Rental Price (₹)
              </label>
              <input
                type="number"
                required
                min={1}
                value={priceInr}
                onChange={(e) => setPriceInr(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111C14] mb-1">
                Pricing Unit
              </label>
              <select
                value={pricingUnit}
                onChange={(e) => setPricingUnit(e.target.value as PricingUnit)}
                className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg bg-white"
              >
                <option value="hour">Per Hour</option>
                <option value="day">Per Day</option>
                <option value="acre">Per Acre</option>
                <option value="month">Per Month</option>
                <option value="km">Per Km</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111C14] mb-1">
                Capacity / Specs
              </label>
              <input
                type="text"
                required
                value={capacityLabel}
                onChange={(e) => setCapacityLabel(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111C14] mb-1">
                Available From
              </label>
              <input
                type="date"
                required
                value={availableFrom}
                onChange={(e) => setAvailableFrom(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111C14] mb-1">
                Available To
              </label>
              <input
                type="date"
                required
                value={availableTo}
                onChange={(e) => setAvailableTo(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111C14] mb-1">
                Upload Photograph (Optional)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="w-full text-xs text-[#4A5D4E] py-1.5"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#111C14] mb-1">
              Detailed Description
            </label>
            <textarea
              rows={2}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe horsepower, attachment included, driver availability, or storage conditions..."
              className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg"
            />
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="px-4 py-2 text-sm text-[#4A5D4E] hover:bg-[#EDF4EE] rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-[#14532D] text-white text-sm font-semibold rounded-lg hover:bg-[#166534] cursor-pointer"
            >
              Submit Resource
            </button>
          </div>
        </form>
      )}

      {/* Booking Requests & Revenue Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-white border border-[#DCE6DC] rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#111C14]">
            Incoming & Ongoing Booking Requests ({myBookings.length})
          </h2>
          {myBookings.length > 0 ? (
            <div className="divide-y divide-[#DCE6DC]">
              {myBookings.map((b) => (
                <div key={b.id} className="py-4 space-y-2.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="text-xs text-[#4A5D4E]">
                        {b.farmerName} ({b.farmerVillage}) · {b.date} · {b.timeSlot}
                      </div>
                      <div className="font-bold text-sm text-[#111C14] mt-0.5">
                        {b.resourceTitle}
                      </div>
                      <div className="text-xs text-[#4A5D4E]">
                        {b.unitLabel} · {b.isDemo ? 'Demo Booking' : 'Live Booking'}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono tabular-nums font-bold text-[#14532D]">
                        ₹{b.estimatedCostInr.toLocaleString('en-IN')}
                      </div>
                      <div className="text-xs font-semibold text-[#15803D]">
                        {getStatusLabel(lang, b.status)}
                      </div>
                    </div>
                  </div>

                  {/* Provider Workflow Buttons */}
                  <div className="flex flex-wrap items-center gap-2">
                    {b.status === 'Pending' && (
                      <>
                        <button
                          type="button"
                          onClick={() => updateBookingStatus(b.id, 'Accepted')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#14532D] text-white text-xs font-semibold rounded-lg cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {t(lang, 'acceptRequest')}
                        </button>
                        <button
                          type="button"
                          onClick={() => updateBookingStatus(b.id, 'Rejected')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-white text-red-700 border border-[#DCE6DC] text-xs font-semibold rounded-lg cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          {t(lang, 'rejectRequest')}
                        </button>
                      </>
                    )}
                    {b.status === 'Accepted' && (
                      <button
                        type="button"
                        onClick={() => updateBookingStatus(b.id, 'Confirmed')}
                        className="px-3 py-1.5 bg-[#14532D] text-white text-xs font-semibold rounded-lg cursor-pointer"
                      >
                        {t(lang, 'markConfirmed')}
                      </button>
                    )}
                    {b.status === 'Confirmed' && (
                      <button
                        type="button"
                        onClick={() => updateBookingStatus(b.id, 'In Progress')}
                        className="px-3 py-1.5 bg-[#15803D] text-white text-xs font-semibold rounded-lg cursor-pointer"
                      >
                        {t(lang, 'markInProgress')}
                      </button>
                    )}
                    {b.status === 'In Progress' && (
                      <button
                        type="button"
                        onClick={() => updateBookingStatus(b.id, 'Completed')}
                        className="px-3 py-1.5 bg-[#14532D] text-white text-xs font-semibold rounded-lg cursor-pointer"
                      >
                        {t(lang, 'markCompleted')}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#4A5D4E]">No booking requests yet.</p>
          )}
        </div>

        {/* Right: Earnings Chart + Reviews */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#DCE6DC] rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-bold text-[#111C14]">
              Revenue by Category (₹)
            </h2>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#DCE6DC" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="revenue" fill="#14532D" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white border border-[#DCE6DC] rounded-2xl p-6 space-y-3">
            <h2 className="text-base font-bold text-[#111C14]">
              Recent Customer Reviews ({myReviews.length})
            </h2>
            {myReviews.length > 0 ? (
              myReviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-3 rounded-xl bg-[#F8FAF7] border border-[#DCE6DC] text-xs space-y-1"
                >
                  <div className="flex items-center justify-between font-semibold">
                    <span>{rev.farmerName}</span>
                    <span className="text-[#B45309] font-mono">★ {rev.rating}/5</span>
                  </div>
                  <p className="text-[#4A5D4E]">{rev.comment}</p>
                </div>
              ))
            ) : (
              <p className="text-xs text-[#4A5D4E]">No reviews yet.</p>
            )}
          </div>
        </div>
      </div>

      {/* My Listed Resources */}
      <div className="bg-white border border-[#DCE6DC] rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#111C14]">
          Your Listed Resources ({myResources.length})
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#EDF4EE] text-xs text-[#111C14]">
              <tr>
                <th className="text-left px-3 py-2.5">Title</th>
                <th className="text-left px-3 py-2.5">Category</th>
                <th className="text-left px-3 py-2.5">District</th>
                <th className="text-right px-3 py-2.5">Price</th>
                <th className="text-right px-3 py-2.5">Approval Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE6DC]">
              {myResources.map((r) => (
                <tr key={r.id}>
                  <td className="px-3 py-3 font-medium text-[#111C14]">{r.title}</td>
                  <td className="px-3 py-3 capitalize text-[#4A5D4E]">
                    {r.category} · {r.subType}
                  </td>
                  <td className="px-3 py-3 text-[#4A5D4E]">{r.district}</td>
                  <td className="px-3 py-3 text-right font-mono tabular-nums font-semibold text-[#14532D]">
                    ₹{r.priceInr}/{r.pricingUnit}
                  </td>
                  <td className="px-3 py-3 text-right capitalize font-semibold text-xs">
                    <span
                      className={
                        r.approvalStatus === 'approved'
                          ? 'text-[#15803D]'
                          : r.approvalStatus === 'rejected'
                            ? 'text-red-700'
                            : 'text-[#B45309]'
                      }
                    >
                      {r.approvalStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
