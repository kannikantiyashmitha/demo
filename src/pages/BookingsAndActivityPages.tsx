import React, { useState } from 'react';
import {
  Bell,
  CheckCircle2,
  Mail,
  MapPin,
  MessageSquareWarning,
  Phone,
  RotateCcw,
  Star,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { AP_LOCATIONS } from '../data/demoData';
import { getStatusLabel, t } from '../i18n/translations';
import { Complaint } from '../types';

export const BookingsPage: React.FC<{ historyOnly?: boolean }> = ({
  historyOnly = false,
}) => {
  const { lang, currentUser, bookings, updateBookingStatus, navigate } =
    usePlatform();

  const myUid = currentUser?.uid || 'demo_farmer_ramesh';
  const relevantBookings =
    currentUser?.role === 'admin'
      ? bookings
      : currentUser?.role === 'provider'
        ? bookings.filter((b) => b.providerId === myUid)
        : bookings.filter((b) => b.farmerId === myUid);

  const filtered = relevantBookings.filter((b) =>
    historyOnly
      ? ['Completed', 'Cancelled', 'Rejected'].includes(b.status)
      : !['Completed', 'Cancelled', 'Rejected'].includes(b.status)
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#111C14]">
            {historyOnly
              ? lang === 'te'
                ? 'బుకింగ్ చరిత్ర'
                : 'Booking History'
              : lang === 'te'
                ? 'బుకింగ్ నిర్వహణ'
                : 'Booking Management'}
          </h1>
          <p className="text-sm text-[#4A5D4E] mt-1">
            {historyOnly
              ? 'Completed, cancelled, and rejected bookings with review access.'
              : 'Track active rental requests across Pending → Accepted → Confirmed → In Progress → Completed.'}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#EDF4EE] border border-[#DCE6DC] rounded-lg">
          <button
            type="button"
            onClick={() => navigate('bookings')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
              !historyOnly ? 'bg-[#14532D] text-white' : 'text-[#1E2F23]'
            }`}
          >
            Active ({relevantBookings.length - filtered.length < 0 ? 0 : relevantBookings.filter((b) => !['Completed', 'Cancelled', 'Rejected'].includes(b.status)).length})
          </button>
          <button
            type="button"
            onClick={() => navigate('booking-history')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
              historyOnly ? 'bg-[#14532D] text-white' : 'text-[#1E2F23]'
            }`}
          >
            History ({relevantBookings.filter((b) => ['Completed', 'Cancelled', 'Rejected'].includes(b.status)).length})
          </button>
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="space-y-4">
          {filtered.map((b) => (
            <div
              key={b.id}
              className="bg-white border border-[#DCE6DC] rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#4A5D4E]">
                  <span className="font-mono">#{b.id.slice(-8)}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {b.isDemo
                      ? t(lang, 'demoBookingLabel')
                      : t(lang, 'liveBookingLabel')}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {b.date} · {b.timeSlot}
                  </span>
                </div>
                <h2 className="text-base font-bold text-[#111C14]">
                  {b.resourceTitle}
                </h2>
                <div className="text-xs text-[#4A5D4E]">
                  Provider: {b.providerName} · Farmer: {b.farmerName} ({b.farmerVillage}) ·{' '}
                  {b.unitLabel}
                </div>
                {b.pickupLocation && b.destinationLocation && (
                  <div className="text-xs text-[#14532D] font-medium">
                    Route: {b.pickupLocation} → {b.destinationLocation} ({b.distanceKm} km)
                  </div>
                )}
              </div>

              <div className="flex flex-col sm:items-end gap-2 shrink-0">
                <div className="text-lg font-bold font-mono tabular-nums text-[#14532D]">
                  ₹{b.estimatedCostInr.toLocaleString('en-IN')}
                </div>
                <div className="text-xs font-semibold text-[#15803D]">
                  {getStatusLabel(lang, b.status)}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {['Pending', 'Accepted', 'Confirmed'].includes(b.status) &&
                    currentUser?.role !== 'provider' && (
                      <button
                        type="button"
                        onClick={() => updateBookingStatus(b.id, 'Cancelled')}
                        className="px-3 py-1.5 text-xs font-semibold text-[#B45309] border border-[#DCE6DC] rounded-lg hover:bg-amber-50 cursor-pointer"
                      >
                        {t(lang, 'cancelBooking')}
                      </button>
                    )}

                  {currentUser?.role === 'provider' && b.status === 'Pending' && (
                    <>
                      <button
                        type="button"
                        onClick={() => updateBookingStatus(b.id, 'Accepted')}
                        className="px-3 py-1.5 text-xs font-semibold bg-[#14532D] text-white rounded-lg cursor-pointer"
                      >
                        {t(lang, 'acceptRequest')}
                      </button>
                      <button
                        type="button"
                        onClick={() => updateBookingStatus(b.id, 'Rejected')}
                        className="px-3 py-1.5 text-xs font-semibold text-red-700 border border-[#DCE6DC] rounded-lg cursor-pointer"
                      >
                        {t(lang, 'rejectRequest')}
                      </button>
                    </>
                  )}

                  {b.status === 'Completed' && (
                    <button
                      type="button"
                      onClick={() => navigate('reviews-complaints')}
                      className="px-3 py-1.5 text-xs font-semibold bg-[#EDF4EE] text-[#14532D] rounded-lg cursor-pointer"
                    >
                      Write Review
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-[#DCE6DC] rounded-2xl p-10 text-center space-y-3">
          <p className="text-sm text-[#4A5D4E]">
            {historyOnly
              ? 'No completed or cancelled bookings found.'
              : 'No active bookings right now.'}
          </p>
          <button
            type="button"
            onClick={() => navigate('rental-machinery')}
            className="px-4 py-2 bg-[#14532D] text-white text-xs font-semibold rounded-lg cursor-pointer"
          >
            Explore Resources
          </button>
        </div>
      )}
    </div>
  );
};

export const ProfilePage: React.FC = () => {
  const {
    currentUser,
    farmerProfile,
    providerProfiles,
    saveFarmerProfile,
    saveProviderProfile,
    resetDemoWorkspace,
  } = usePlatform();

  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const [fullName, setFullName] = useState(farmerProfile.fullName);
  const [phone, setPhone] = useState(farmerProfile.phone);
  const [village, setVillage] = useState(farmerProfile.village);
  const [district, setDistrict] = useState(farmerProfile.district);
  const [landAreaAcres, setLandAreaAcres] = useState(
    String(farmerProfile.landAreaAcres)
  );
  const [primaryCrop, setPrimaryCrop] = useState(farmerProfile.primaryCrop);

  const activeProvider =
    providerProfiles.find((p) => p.uid === currentUser?.uid) ||
    providerProfiles[0];
  const [businessName, setBusinessName] = useState(activeProvider.businessName);
  const [ownerName, setOwnerName] = useState(activeProvider.ownerName);
  const [address, setAddress] = useState(activeProvider.address);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (currentUser?.role === 'provider') {
      await saveProviderProfile({
        businessName,
        ownerName,
        phone,
        address,
        village,
        district,
        identityDocType: activeProvider.identityDocType,
        identityNumberMasked: activeProvider.identityNumberMasked,
      });
    } else {
      await saveFarmerProfile({
        fullName,
        phone,
        village,
        district,
        landAreaAcres: Number(landAreaAcres) || 2,
        primaryCrop,
      });
    }
    setSavedMsg('Profile changes saved successfully.');
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#111C14]">User Profile</h1>
          <p className="text-sm text-[#4A5D4E]">
            Role: <span className="capitalize font-semibold">{currentUser?.role || 'farmer'}</span> ·{' '}
            {currentUser?.email || 'Demo Session'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            resetDemoWorkspace();
            setSavedMsg('Demo workspace restored to initial Andhra Pradesh dataset.');
          }}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#4A5D4E] bg-white border border-[#DCE6DC] rounded-lg hover:bg-[#EDF4EE] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Demo Data
        </button>
      </div>

      {savedMsg && (
        <div className="p-3.5 rounded-xl bg-[#EDF4EE] border border-[#15803D]/30 text-sm text-[#14532D] font-medium">
          {savedMsg}
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="bg-white border border-[#DCE6DC] rounded-2xl p-6 space-y-4"
      >
        {currentUser?.role === 'provider' ? (
          <>
            <div>
              <label className="block text-xs font-semibold text-[#111C14] mb-1">
                Business Name
              </label>
              <input
                type="text"
                required
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111C14] mb-1">
                Owner Name
              </label>
              <input
                type="text"
                required
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111C14] mb-1">
                Address
              </label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg"
              />
            </div>
          </>
        ) : (
          <>
            <div>
              <label className="block text-xs font-semibold text-[#111C14] mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#111C14] mb-1">
                  Land Area (Acres)
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  required
                  value={landAreaAcres}
                  onChange={(e) => setLandAreaAcres(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#111C14] mb-1">
                  Primary Crop
                </label>
                <input
                  type="text"
                  required
                  value={primaryCrop}
                  onChange={(e) => setPrimaryCrop(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg"
                />
              </div>
            </div>
          </>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#111C14] mb-1">
              Phone
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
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
        </div>

        <button
          type="submit"
          className="px-5 py-2.5 bg-[#14532D] text-white text-sm font-semibold rounded-xl hover:bg-[#166534] cursor-pointer"
        >
          Save Profile
        </button>
      </form>
    </div>
  );
};

export const NotificationsPage: React.FC = () => {
  const { lang, notifications, markNotificationRead } = usePlatform();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <h1 className="text-2xl font-bold text-[#111C14] inline-flex items-center gap-2">
        <Bell className="w-6 h-6 text-[#14532D]" />
        {t(lang, 'notifications')}
      </h1>

      <div className="bg-white border border-[#DCE6DC] rounded-2xl divide-y divide-[#DCE6DC]">
        {notifications.length > 0 ? (
          notifications.map((n) => (
            <div
              key={n.id}
              className={`p-5 flex items-start justify-between gap-4 ${
                !n.read ? 'bg-[#F8FAF7]' : ''
              }`}
            >
              <div className="space-y-1">
                <div className="text-xs text-[#4A5D4E] capitalize">
                  {n.type} · {new Date(n.createdAt).toLocaleDateString()}
                </div>
                <div className="font-bold text-sm text-[#111C14]">
                  {lang === 'te' ? n.titleTe : n.title}
                </div>
                <p className="text-sm text-[#4A5D4E]">
                  {lang === 'te' ? n.messageTe : n.message}
                </p>
              </div>
              {!n.read && (
                <button
                  type="button"
                  onClick={() => markNotificationRead(n.id)}
                  className="px-3 py-1.5 text-xs font-semibold text-[#14532D] bg-white border border-[#DCE6DC] rounded-lg shrink-0 cursor-pointer"
                >
                  Mark Read
                </button>
              )}
            </div>
          ))
        ) : (
          <div className="p-8 text-center text-sm text-[#4A5D4E]">
            No notifications yet.
          </div>
        )}
      </div>
    </div>
  );
};

export const ReviewsComplaintsPage: React.FC = () => {
  const {
    lang,
    bookings,
    reviews,
    complaints,
    submitReview,
    submitComplaint,
  } = usePlatform();

  const completedBookings = bookings.filter((b) => b.status === 'Completed');

  const [selectedBookingId, setSelectedBookingId] = useState(
    completedBookings[0]?.id || ''
  );
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [revMsg, setRevMsg] = useState<string | null>(null);

  const [cmpCategory, setCmpCategory] =
    useState<Complaint['category']>('pricing');
  const [cmpDesc, setCmpDesc] = useState('');
  const [cmpMsg, setCmpMsg] = useState<string | null>(null);

  const handleReview = async (e: React.FormEvent) => {
    e.preventDefault();
    const b = completedBookings.find((x) => x.id === selectedBookingId);
    if (!b) {
      setRevMsg('Only completed bookings can be reviewed.');
      return;
    }
    await submitReview({ booking: b, rating, comment });
    setComment('');
    setRevMsg('Thank you! Your verified booking review has been published.');
  };

  const handleComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cmpDesc.trim().length < 10) {
      setCmpMsg('Please describe the issue in at least 10 characters.');
      return;
    }
    await submitComplaint({ category: cmpCategory, description: cmpDesc });
    setCmpDesc('');
    setCmpMsg('Complaint logged and routed to Agrisahay administrators.');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <h1 className="text-2xl sm:text-3xl font-bold text-[#111C14]">
        Reviews & Complaints Center
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Submit Verified Review */}
        <form
          onSubmit={handleReview}
          className="bg-white border border-[#DCE6DC] rounded-2xl p-6 space-y-4"
        >
          <h2 className="text-lg font-bold text-[#111C14] inline-flex items-center gap-2">
            <Star className="w-5 h-5 text-[#B45309]" />
            {t(lang, 'submitReview')}
          </h2>
          {revMsg && (
            <div className="p-3 rounded-lg bg-[#EDF4EE] text-xs text-[#14532D] font-medium">
              {revMsg}
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold text-[#111C14] mb-1">
              Select Completed Booking
            </label>
            <select
              value={selectedBookingId}
              onChange={(e) => setSelectedBookingId(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg bg-white"
            >
              {completedBookings.length > 0 ? (
                completedBookings.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.resourceTitle} ({b.date})
                  </option>
                ))
              ) : (
                <option value="">No completed bookings available</option>
              )}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#111C14] mb-1">
              Rating (1 to 5)
            </label>
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg bg-white"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} Stars
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#111C14] mb-1">
              Your Experience
            </label>
            <textarea
              rows={3}
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share machinery condition, timeliness, or storage quality..."
              className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg"
            />
          </div>
          <button
            type="submit"
            disabled={completedBookings.length === 0}
            className="px-4 py-2.5 bg-[#14532D] text-white text-sm font-semibold rounded-xl cursor-pointer disabled:opacity-50"
          >
            {t(lang, 'submitReview')}
          </button>
        </form>

        {/* File Complaint */}
        <form
          onSubmit={handleComplaint}
          className="bg-white border border-[#DCE6DC] rounded-2xl p-6 space-y-4"
        >
          <h2 className="text-lg font-bold text-[#111C14] inline-flex items-center gap-2">
            <MessageSquareWarning className="w-5 h-5 text-[#B45309]" />
            {t(lang, 'fileComplaint')}
          </h2>
          {cmpMsg && (
            <div className="p-3 rounded-lg bg-[#EDF4EE] text-xs text-[#14532D] font-medium">
              {cmpMsg}
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold text-[#111C14] mb-1">
              Issue Category
            </label>
            <select
              value={cmpCategory}
              onChange={(e) =>
                setCmpCategory(e.target.value as Complaint['category'])
              }
              className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg bg-white"
            >
              <option value="pricing">Pricing Discrepancy</option>
              <option value="equipment">Machinery Breakdown / Quality</option>
              <option value="delay">Late Arrival / Delay</option>
              <option value="labour">Labour Crew Shortage</option>
              <option value="storage">Storage Moisture / Temp Issue</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#111C14] mb-1">
              Issue Description
            </label>
            <textarea
              rows={3}
              required
              value={cmpDesc}
              onChange={(e) => setCmpDesc(e.target.value)}
              placeholder="Provide booking date, provider name, and details..."
              className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 bg-[#B45309] text-white text-sm font-semibold rounded-xl cursor-pointer"
          >
            Submit Complaint
          </button>
        </form>
      </div>

      {/* Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white border border-[#DCE6DC] rounded-2xl p-6 space-y-3">
          <h3 className="text-base font-bold text-[#111C14]">
            Recent Farmer Reviews ({reviews.length})
          </h3>
          {reviews.map((r) => (
            <div
              key={r.id}
              className="p-3.5 rounded-xl bg-[#F8FAF7] border border-[#DCE6DC] text-sm space-y-1"
            >
              <div className="flex justify-between text-xs font-semibold">
                <span>{r.farmerName}</span>
                <span className="text-[#B45309] font-mono">★ {r.rating}/5</span>
              </div>
              <p className="text-[#4A5D4E]">{r.comment}</p>
            </div>
          ))}
        </div>

        <div className="bg-white border border-[#DCE6DC] rounded-2xl p-6 space-y-3">
          <h3 className="text-base font-bold text-[#111C14]">
            Submitted Complaints ({complaints.length})
          </h3>
          {complaints.map((c) => (
            <div
              key={c.id}
              className="p-3.5 rounded-xl bg-[#F8FAF7] border border-[#DCE6DC] text-sm space-y-1"
            >
              <div className="flex justify-between text-xs font-semibold">
                <span className="capitalize">{c.category}</span>
                <span className="text-[#B45309]">{c.status}</span>
              </div>
              <p className="text-[#4A5D4E]">{c.description}</p>
              {c.adminNote && (
                <p className="text-xs text-[#14532D] font-medium">
                  Admin Note: {c.adminNote}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const AboutContactPage: React.FC = () => {
  const { lang } = usePlatform();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim()) return;
    setSent(true);
    setName('');
    setPhone('');
    setMessage('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      <section className="bg-white border border-[#DCE6DC] rounded-2xl p-8 space-y-6">
        <div className="max-w-3xl space-y-2">
          <div className="text-xs font-semibold text-[#15803D]">
            Agrisahay · {t(lang, 'tagline')}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#111C14]">
            {t(lang, 'aboutTitle')}
          </h1>
          <p className="text-sm text-[#4A5D4E] leading-relaxed">
            Smallholder farmers across Andhra Pradesh face fragmented access to heavy farm machinery, seasonal labour, scientific post-harvest storage, and affordable mandi transport. Agrisahay unifies all four categories with proportional shared-cost booking and bilingual Telugu/English access.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 pt-2">
          {[
            {
              num: '01.',
              title: 'Inadequate Storage Facilities',
              desc: 'Direct booking for dry grain warehouses and 2°C–8°C cold storage chambers with live capacity visibility.',
            },
            {
              num: '02.',
              title: 'Lack of Transportation',
              desc: 'Distance-estimated tractor trolleys, mini trucks, and heavy produce vehicles mapped to AP mandis.',
            },
            {
              num: '03.',
              title: 'Agricultural Labour Shortages',
              desc: 'Verified sowing, transplantation, weeding, harvesting, and spraying crews booked by worker count and days.',
            },
            {
              num: '04.',
              title: 'Small Landholdings & Machinery Cost',
              desc: 'Smart Shared Rental groups pool neighbouring 1–3 acre plots so farmers split tractor costs fairly.',
            },
          ].map((item) => (
            <div
              key={item.num}
              className="p-5 rounded-xl bg-[#F8FAF7] border border-[#DCE6DC] space-y-2"
            >
              <div className="text-xs font-mono font-bold text-[#15803D]">
                {item.num}
              </div>
              <h2 className="text-sm font-bold text-[#111C14]">{item.title}</h2>
              <p className="text-xs text-[#4A5D4E] leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 bg-white border border-[#DCE6DC] rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#111C14]">
            Regional Andhra Pradesh Hubs
          </h2>
          <div className="space-y-3 text-sm text-[#4A5D4E]">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#14532D] mt-0.5 shrink-0" />
              <span>
                <strong>Krishna-Guntur Corridor:</strong> Vijayawada, Guntur, Tenali, Eluru & Machilipatnam Rythu Hubs
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#14532D] shrink-0" />
              <span className="font-mono">+91 863 220 4455 (Telugu & English Desk)</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#14532D] shrink-0" />
              <span>support@agrisahay.in</span>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleContact}
          className="lg:col-span-7 bg-white border border-[#DCE6DC] rounded-2xl p-6 space-y-4"
        >
          <h2 className="text-lg font-bold text-[#111C14]">
            {t(lang, 'contactTitle')}
          </h2>
          {sent && (
            <div className="p-3 rounded-lg bg-[#EDF4EE] text-xs font-semibold text-[#14532D] inline-flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Message received! Our regional coordinator will call you shortly.
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              placeholder="Your Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="px-3 py-2.5 text-sm border border-[#DCE6DC] rounded-lg"
            />
            <input
              type="tel"
              required
              placeholder="Phone Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="px-3 py-2.5 text-sm border border-[#DCE6DC] rounded-lg"
            />
          </div>
          <textarea
            rows={3}
            required
            placeholder="Ask about farmer onboarding, FPO machinery listing, or cold storage partnerships..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full px-3 py-2.5 text-sm border border-[#DCE6DC] rounded-lg"
          />
          <button
            type="submit"
            className="px-5 py-2.5 bg-[#14532D] text-white text-sm font-semibold rounded-xl cursor-pointer"
          >
            Send Inquiry
          </button>
        </form>
      </section>
    </div>
  );
};
