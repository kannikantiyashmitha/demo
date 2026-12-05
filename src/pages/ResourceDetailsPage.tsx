import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { AP_LOCATIONS, calculateDistanceKm } from '../data/demoData';
import { t } from '../i18n/translations';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { ResourceMap } from '../components/ResourceMap';

export const ResourceDetailsPage: React.FC = () => {
  const {
    lang,
    selectedResourceId,
    resources,
    reviews,
    farmerProfile,
    currentUser,
    createBooking,
    navigate,
  } = usePlatform();

  const resource = useMemo(
    () => resources.find((r) => r.id === selectedResourceId) || resources[0],
    [resources, selectedResourceId]
  );

  const resourceReviews = useMemo(
    () => reviews.filter((rev) => rev.resourceId === resource?.id),
    [reviews, resource]
  );

  const [date, setDate] = useState('2026-12-10');
  const [timeSlot, setTimeSlot] = useState('06:30 AM – 11:30 AM');
  const [quantity, setQuantity] = useState<number>(
    resource?.category === 'labour' ? 10 : resource?.category === 'storage' ? 4 : 3
  );
  const [cropType, setCropType] = useState(
    farmerProfile.primaryCrop || 'Paddy (BPT 5204)'
  );
  const [pickupLocation, setPickupLocation] = useState(
    farmerProfile.district || 'Tenali'
  );
  const [destinationLocation, setDestinationLocation] = useState('Guntur');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!resource) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <p className="text-sm text-[#4A5D4E]">No resource selected.</p>
      </div>
    );
  }

  const distanceKm =
    resource.category === 'transport'
      ? calculateDistanceKm(pickupLocation, destinationLocation)
      : 0;

  const estimatedCost =
    resource.category === 'transport'
      ? Math.round(450 + distanceKm * resource.priceInr * Math.max(1, quantity * 0.5))
      : Math.round(resource.priceInr * quantity);

  const unitLabel =
    resource.category === 'transport'
      ? `${quantity} tonnes (${distanceKm} km)`
      : `${quantity} ${resource.pricingUnit}(s)`;

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const booking = await createBooking({
        resource,
        date,
        timeSlot,
        quantity,
        unitLabel,
        estimatedCostInr: estimatedCost,
        pickupLocation:
          resource.category === 'transport' ? pickupLocation : undefined,
        destinationLocation:
          resource.category === 'transport' ? destinationLocation : undefined,
        distanceKm: resource.category === 'transport' ? distanceKm : undefined,
        cropType,
        notes,
      });
      setSubmittedId(booking.id);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to submit booking request.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <button
        type="button"
        onClick={() => navigate(`rental-${resource.category}`)}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#14532D] hover:underline cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to {resource.category} catalog
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Resource Info, Map & Reviews */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-[#DCE6DC] rounded-2xl overflow-hidden">
            <ImageWithFallback
              src={resource.imageUrl}
              alt={resource.title}
              className="w-full h-72 object-cover"
            />
            <div className="p-6 space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#4A5D4E]">
                <span className="font-semibold text-[#14532D] capitalize">
                  {resource.category} · {resource.subType}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {resource.village}, {resource.district}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {resource.isDemo
                    ? t(lang, 'demoDataLabel')
                    : t(lang, 'liveDataLabel')}
                </span>
              </div>

              <h1 className="text-2xl font-bold text-[#111C14]">
                {lang === 'te' ? resource.titleTe : resource.title}
              </h1>

              <p className="text-sm text-[#4A5D4E] leading-relaxed">
                {lang === 'te' ? resource.descriptionTe : resource.description}
              </p>

              {/* Provider Details */}
              <div className="pt-4 border-t border-[#DCE6DC] grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                <div>
                  <div className="text-xs text-[#4A5D4E]">Provider</div>
                  <div className="font-semibold text-[#111C14] mt-0.5">
                    {resource.providerName}
                  </div>
                  <div
                    className={`inline-flex items-center gap-1 text-xs mt-1 font-medium ${
                      resource.providerVerified
                        ? 'text-[#15803D]'
                        : 'text-[#B45309]'
                    }`}
                  >
                    {resource.providerVerified ? (
                      <ShieldCheck className="w-3.5 h-3.5" />
                    ) : (
                      <Clock className="w-3.5 h-3.5" />
                    )}
                    {resource.providerVerified
                      ? t(lang, 'verifiedProvider')
                      : t(lang, 'unverifiedProvider')}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#4A5D4E]">Specifications</div>
                  <div className="font-semibold text-[#111C14] mt-0.5">
                    {resource.capacityLabel}
                  </div>
                  {resource.storageTemp && (
                    <div className="text-xs text-[#15803D] mt-1">
                      Temp: {resource.storageTemp}
                    </div>
                  )}
                </div>
                <div>
                  <div className="text-xs text-[#4A5D4E]">Availability Window</div>
                  <div className="font-mono tabular-nums text-xs text-[#111C14] mt-1">
                    {resource.availableFrom} to {resource.availableTo}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <ResourceMap
            resources={[resource]}
            selectedId={resource.id}
            heightClass="h-[260px]"
          />

          {/* Reviews Section */}
          <div className="bg-white border border-[#DCE6DC] rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#111C14]">
              Verified Farmer Reviews ({resourceReviews.length})
            </h2>
            {resourceReviews.length > 0 ? (
              <div className="divide-y divide-[#DCE6DC]">
                {resourceReviews.map((rev) => (
                  <div key={rev.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-[#111C14]">
                        {rev.farmerName}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[#B45309] font-semibold">
                        <Star className="w-3.5 h-3.5 fill-[#B45309]" />
                        {rev.rating}/5
                      </span>
                    </div>
                    <p className="text-sm text-[#4A5D4E]">{rev.comment}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#4A5D4E]">
                No reviews recorded yet for this listing.
              </p>
            )}
          </div>
        </div>

        {/* Right: Booking Request Form */}
        <div className="lg:col-span-5 bg-white border border-[#DCE6DC] rounded-2xl p-6 space-y-5 sticky top-24">
          <div className="border-b border-[#DCE6DC] pb-4">
            <div className="text-xs text-[#4A5D4E]">
              {currentUser && !currentUser.isDemo && !resource.isDemo
                ? t(lang, 'liveBookingLabel')
                : t(lang, 'demoBookingLabel')}
            </div>
            <div className="text-2xl font-bold font-mono tabular-nums text-[#14532D] mt-1">
              ₹{resource.priceInr.toLocaleString('en-IN')}
              <span className="text-sm font-normal text-[#4A5D4E]">
                {' '}
                / {resource.pricingUnit}
              </span>
            </div>
          </div>

          {submittedId ? (
            <div className="p-5 rounded-xl bg-[#EDF4EE] border border-[#15803D]/30 space-y-3">
              <div className="flex items-center gap-2 text-[#14532D] font-bold">
                <CheckCircle2 className="w-5 h-5" />
                Booking Request Submitted!
              </div>
              <p className="text-sm text-[#1E2F23]">
                Reference ID: <span className="font-mono">{submittedId}</span>. Status is{' '}
                <strong>Pending</strong> provider confirmation.
              </p>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => navigate('bookings')}
                  className="px-4 py-2 bg-[#14532D] text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Track Booking Status
                </button>
                <button
                  type="button"
                  onClick={() => setSubmittedId(null)}
                  className="px-4 py-2 bg-white text-[#14532D] border border-[#DCE6DC] text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Book Another Slot
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleBook} className="space-y-4">
              {error && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#111C14] mb-1">
                    <Calendar className="w-3.5 h-3.5 inline mr-1" />
                    Preferred Date
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#111C14] mb-1">
                    Time Slot
                  </label>
                  <select
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg bg-white"
                  >
                    <option value="06:30 AM – 11:30 AM">06:30 AM – 11:30 AM</option>
                    <option value="12:00 PM – 05:00 PM">12:00 PM – 05:00 PM</option>
                    <option value="Full Day (06 AM – 06 PM)">Full Day (06 AM – 06 PM)</option>
                  </select>
                </div>
              </div>

              {resource.category === 'transport' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#111C14] mb-1">
                      Pickup Hub
                    </label>
                    <select
                      value={pickupLocation}
                      onChange={(e) => setPickupLocation(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg bg-white"
                    >
                      {Object.keys(AP_LOCATIONS).map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#111C14] mb-1">
                      Destination
                    </label>
                    <select
                      value={destinationLocation}
                      onChange={(e) => setDestinationLocation(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg bg-white"
                    >
                      {Object.keys(AP_LOCATIONS).map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#111C14] mb-1">
                    {resource.category === 'labour'
                      ? 'Workers Required'
                      : resource.category === 'storage' ||
                          resource.category === 'transport'
                        ? 'Crop Quantity (Tonnes)'
                        : `Quantity (${resource.pricingUnit}s)`}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value) || 1)}
                    className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#111C14] mb-1">
                    Crop Type
                  </label>
                  <input
                    type="text"
                    value={cropType}
                    onChange={(e) => setCropType(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#111C14] mb-1">
                  Field Notes / Special Requirements
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="E.g., canal-side field access, moisture level, loading help..."
                  className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg"
                />
              </div>

              <div className="p-4 rounded-xl bg-[#F8FAF7] border border-[#DCE6DC] flex items-center justify-between">
                <div>
                  <div className="text-xs text-[#4A5D4E]">
                    {t(lang, 'estimatedCost')}
                  </div>
                  <div className="text-xs text-[#4A5D4E] mt-0.5">{unitLabel}</div>
                </div>
                <div className="text-xl font-bold font-mono tabular-nums text-[#14532D]">
                  ₹{estimatedCost.toLocaleString('en-IN')}
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 bg-[#14532D] text-white text-sm font-semibold rounded-xl hover:bg-[#166534] transition-colors cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'Submitting...' : t(lang, 'submitBooking')}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
