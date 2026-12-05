import React, { useState } from 'react';
import { ShieldCheck, Sprout, Tractor, UserCheck } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { AP_LOCATIONS } from '../data/demoData';
import { isFirebaseConfigured } from '../lib/firebase';
import { ProviderProfile } from '../types';

export const AuthPages: React.FC<{ mode: 'farmer' | 'provider' }> = ({
  mode,
}) => {
  const { lang, navigate, loginWithGoogle, loginDemo } = usePlatform();

  const [tab, setTab] = useState<'login' | 'register'>('register');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Farmer fields
  const [fullName, setFullName] = useState('Siva Prasad Reddy');
  const [phone, setPhone] = useState('+91 98480 22334');
  const [village, setVillage] = useState('Kollipara');
  const [district, setDistrict] = useState('Tenali');
  const [landAreaAcres, setLandAreaAcres] = useState('2.5');
  const [primaryCrop, setPrimaryCrop] = useState('Paddy (BPT 5204)');

  // Provider fields
  const [businessName, setBusinessName] = useState('Godavari Agri Rentals');
  const [ownerName, setOwnerName] = useState('Venkata Ramana K.');
  const [address, setAddress] = useState('Main Road, Near Rythu Bazar');
  const [identityDocType, setIdentityDocType] =
    useState<ProviderProfile['identityDocType']>('Aadhaar');
  const [identityNumberMasked, setIdentityNumberMasked] =
    useState('XXXX-XXXX-4589');

  const districts = Object.keys(AP_LOCATIONS);

  const handleGoogleAuth = async () => {
    setError(null);
    setBusy(true);
    try {
      if (mode === 'farmer') {
        await loginWithGoogle('farmer', {
          fullName,
          phone,
          village,
          district,
          landAreaAcres: Number(landAreaAcres) || 2,
          primaryCrop,
        });
      } else {
        await loginWithGoogle('provider', {
          businessName,
          ownerName,
          phone,
          address,
          village,
          district,
          identityDocType,
          identityNumberMasked,
        });
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Google Sign-In cancelled or blocked. You can use Demo Mode below.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleDemoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (mode === 'farmer') {
      if (!fullName.trim() || !phone.trim() || !village.trim()) {
        setError('Please fill in your name, phone, and village.');
        return;
      }
      loginDemo('farmer', {
        fullName,
        phone,
        village,
        district,
        landAreaAcres: Number(landAreaAcres) || 2.5,
        primaryCrop,
      });
    } else {
      if (!businessName.trim() || !ownerName.trim() || !phone.trim()) {
        setError('Please enter business name, owner name, and phone number.');
        return;
      }
      loginDemo('provider', {
        businessName,
        ownerName,
        phone,
        address,
        village,
        district,
        identityDocType,
        identityNumberMasked,
      });
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      {/* Role Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#111C14]">
            {mode === 'farmer'
              ? lang === 'te'
                ? 'రైతు నమోదు & లాగిన్'
                : 'Farmer Registration & Login'
              : lang === 'te'
                ? 'వనరుల యజమాని నమోదు & లాగిన్'
                : 'Resource Provider Registration & Login'}
          </h1>
          <p className="text-sm text-[#4A5D4E] mt-1">
            {lang === 'te'
              ? 'లైవ్ ఫైర్‌స్టోర్ కోసం Google తో లాగిన్ అవ్వండి లేదా డెమో మోడ్ ఉపయోగించండి.'
              : 'Sign in with Google for live Firebase Firestore persistence, or launch Instant Demo Mode.'}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#EDF4EE] border border-[#DCE6DC] rounded-lg">
          <button
            type="button"
            onClick={() => navigate('auth-farmer')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
              mode === 'farmer'
                ? 'bg-[#14532D] text-white'
                : 'text-[#1E2F23] hover:bg-white'
            }`}
          >
            {lang === 'te' ? 'రైతు' : 'Farmer'}
          </button>
          <button
            type="button"
            onClick={() => navigate('auth-provider')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
              mode === 'provider'
                ? 'bg-[#14532D] text-white'
                : 'text-[#1E2F23] hover:bg-white'
            }`}
          >
            {lang === 'te' ? 'యజమాని' : 'Provider'}
          </button>
          <button
            type="button"
            onClick={() => loginDemo('admin')}
            className="px-3 py-1.5 text-xs font-semibold rounded-md text-[#14532D] hover:bg-white cursor-pointer"
          >
            {lang === 'te' ? 'అడ్మిన్ డెమో' : 'Admin Demo'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Auth Form */}
        <div className="lg:col-span-7 bg-white border border-[#DCE6DC] rounded-2xl p-6 sm:p-8">
          <div className="flex items-center gap-2 mb-6 border-b border-[#DCE6DC] pb-4">
            <button
              type="button"
              onClick={() => setTab('register')}
              className={`px-4 py-2 text-sm font-semibold rounded-lg cursor-pointer ${
                tab === 'register'
                  ? 'bg-[#14532D] text-white'
                  : 'text-[#4A5D4E] hover:bg-[#EDF4EE]'
              }`}
            >
              {mode === 'farmer'
                ? lang === 'te'
                  ? 'రైతు ప్రొఫైల్ నమోదు'
                  : 'Create Profile & Register'
                : lang === 'te'
                  ? 'యజమాని నమోదు (KYC)'
                  : 'Provider Registration (KYC)'}
            </button>
            <button
              type="button"
              onClick={() => setTab('login')}
              className={`px-4 py-2 text-sm font-semibold rounded-lg cursor-pointer ${
                tab === 'login'
                  ? 'bg-[#14532D] text-white'
                  : 'text-[#4A5D4E] hover:bg-[#EDF4EE]'
              }`}
            >
              {lang === 'te' ? 'త్వరిత లాగిన్' : 'Quick Sign In'}
            </button>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
              {error}
            </div>
          )}

          {tab === 'register' ? (
            <form onSubmit={handleDemoSubmit} className="space-y-4">
              {mode === 'farmer' ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#111C14] mb-1">
                        {lang === 'te' ? 'పూర్తి పేరు' : 'Full Name'}
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full px-3 py-2.5 text-sm border border-[#DCE6DC] rounded-lg focus:outline-none focus:border-[#14532D]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#111C14] mb-1">
                        {lang === 'te' ? 'ఫోన్ నంబర్' : 'Phone Number'}
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full px-3 py-2.5 text-sm border border-[#DCE6DC] rounded-lg focus:outline-none focus:border-[#14532D]"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#111C14] mb-1">
                        {lang === 'te' ? 'గ్రామం' : 'Village'}
                      </label>
                      <input
                        type="text"
                        required
                        value={village}
                        onChange={(e) => setVillage(e.target.value)}
                        className="w-full px-3 py-2.5 text-sm border border-[#DCE6DC] rounded-lg focus:outline-none focus:border-[#14532D]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#111C14] mb-1">
                        {lang === 'te' ? 'జిల్లా / కేంద్రం' : 'District / Hub'}
                      </label>
                      <select
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        className="w-full px-3 py-2.5 text-sm border border-[#DCE6DC] rounded-lg bg-white focus:outline-none focus:border-[#14532D]"
                      >
                        {districts.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#111C14] mb-1">
                        {lang === 'te' ? 'భూమి విస్తీర్ణం (ఎకరాలు)' : 'Land Area (Acres)'}
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        min="0.5"
                        required
                        value={landAreaAcres}
                        onChange={(e) => setLandAreaAcres(e.target.value)}
                        className="w-full px-3 py-2.5 text-sm border border-[#DCE6DC] rounded-lg focus:outline-none focus:border-[#14532D]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#111C14] mb-1">
                        {lang === 'te' ? 'ప్రధాన పంట' : 'Primary Crop'}
                      </label>
                      <input
                        type="text"
                        required
                        value={primaryCrop}
                        onChange={(e) => setPrimaryCrop(e.target.value)}
                        className="w-full px-3 py-2.5 text-sm border border-[#DCE6DC] rounded-lg focus:outline-none focus:border-[#14532D]"
                      />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#111C14] mb-1">
                        {lang === 'te' ? 'సంస్థ / వ్యాపార పేరు' : 'Business / Hub Name'}
                      </label>
                      <input
                        type="text"
                        required
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        className="w-full px-3 py-2.5 text-sm border border-[#DCE6DC] rounded-lg focus:outline-none focus:border-[#14532D]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#111C14] mb-1">
                        {lang === 'te' ? 'యజమాని పేరు' : 'Owner Name'}
                      </label>
                      <input
                        type="text"
                        required
                        value={ownerName}
                        onChange={(e) => setOwnerName(e.target.value)}
                        className="w-full px-3 py-2.5 text-sm border border-[#DCE6DC] rounded-lg focus:outline-none focus:border-[#14532D]"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#111C14] mb-1">
                        {lang === 'te' ? 'ఫోన్ నంబర్' : 'Phone Number'}
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full px-3 py-2.5 text-sm border border-[#DCE6DC] rounded-lg focus:outline-none focus:border-[#14532D]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#111C14] mb-1">
                        {lang === 'te' ? 'జిల్లా' : 'District'}
                      </label>
                      <select
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        className="w-full px-3 py-2.5 text-sm border border-[#DCE6DC] rounded-lg bg-white focus:outline-none focus:border-[#14532D]"
                      >
                        {districts.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#111C14] mb-1">
                      {lang === 'te' ? 'పూర్తి చిరునామా' : 'Address & Village'}
                    </label>
                    <input
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm border border-[#DCE6DC] rounded-lg focus:outline-none focus:border-[#14532D]"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#111C14] mb-1">
                        {lang === 'te' ? 'గుర్తింపు పత్రం' : 'Identity Verification Document'}
                      </label>
                      <select
                        value={identityDocType}
                        onChange={(e) =>
                          setIdentityDocType(
                            e.target.value as ProviderProfile['identityDocType']
                          )
                        }
                        className="w-full px-3 py-2.5 text-sm border border-[#DCE6DC] rounded-lg bg-white focus:outline-none focus:border-[#14532D]"
                      >
                        <option value="Aadhaar">Aadhaar (Masked)</option>
                        <option value="PAN">PAN Card</option>
                        <option value="VoterID">Voter ID</option>
                        <option value="FPO_Cert">FPO Certificate</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#111C14] mb-1">
                        {lang === 'te' ? 'పత్రం నంబర్ (మాస్క్ చేయబడినది)' : 'Masked ID Number'}
                      </label>
                      <input
                        type="text"
                        required
                        value={identityNumberMasked}
                        onChange={(e) => setIdentityNumberMasked(e.target.value)}
                        className="w-full px-3 py-2.5 text-sm border border-[#DCE6DC] rounded-lg focus:outline-none focus:border-[#14532D]"
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="pt-3 flex flex-col sm:flex-row gap-3">
                {isFirebaseConfigured && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleGoogleAuth}
                    className="flex-1 py-3 px-4 bg-[#14532D] text-white text-sm font-semibold rounded-xl hover:bg-[#166534] transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {busy
                      ? 'Connecting...'
                      : lang === 'te'
                        ? 'Google తో నమోదు (లైవ్ ఫైర్‌స్టోర్)'
                        : 'Register with Google (Live Firestore)'}
                  </button>
                )}
                <button
                  type="submit"
                  className="flex-1 py-3 px-4 bg-[#EDF4EE] text-[#14532D] border border-[#DCE6DC] text-sm font-semibold rounded-xl hover:bg-[#DCE6DC]/60 transition-colors cursor-pointer"
                >
                  {lang === 'te'
                    ? 'డెమో ఖాతాగా కొనసాగండి'
                    : 'Save & Enter Demo Mode'}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-[#4A5D4E]">
                {lang === 'te'
                  ? 'మీ Google ఖాతాతో సైన్ ఇన్ చేయండి లేదా తక్షణ డెమో ఖాతాను ఎంచుకోండి.'
                  : 'Sign in immediately with your Google account (Live Firestore) or launch a pre-populated Andhra Pradesh demo session.'}
              </p>
              {isFirebaseConfigured && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleGoogleAuth}
                  className="w-full py-3 px-4 bg-[#14532D] text-white text-sm font-semibold rounded-xl hover:bg-[#166534] transition-colors cursor-pointer"
                >
                  {busy
                    ? 'Signing in...'
                    : lang === 'te'
                      ? 'Google తో లాగిన్ అవ్వండి'
                      : `Sign In with Google as ${mode === 'farmer' ? 'Farmer' : 'Provider'}`}
                </button>
              )}
              <button
                type="button"
                onClick={() => loginDemo(mode)}
                className="w-full py-3 px-4 bg-[#EDF4EE] text-[#14532D] border border-[#DCE6DC] text-sm font-semibold rounded-xl hover:bg-[#DCE6DC]/60 transition-colors cursor-pointer"
              >
                {mode === 'farmer'
                  ? 'Enter Demo Farmer (Ramesh Babu K. · Tenali)'
                  : 'Enter Demo Provider (Srinivasa Agro Hub · Verified)'}
              </button>
            </div>
          )}
        </div>

        {/* Role Benefits & Trust Info */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-[#DCE6DC] rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2.5 text-[#14532D]">
              {mode === 'farmer' ? (
                <Sprout className="w-5 h-5" />
              ) : (
                <Tractor className="w-5 h-5" />
              )}
              <h2 className="text-base font-bold text-[#111C14]">
                {mode === 'farmer'
                  ? 'Live vs. Demo Booking Transparency'
                  : 'Provider Verification Workflow'}
              </h2>
            </div>
            <p className="text-sm text-[#4A5D4E] leading-relaxed">
              {mode === 'farmer'
                ? 'Bookings made with a Google account persist to Firebase Firestore as Live Bookings. Demo Mode bookings persist locally in your browser and are clearly marked as Demo Bookings.'
                : 'New provider accounts start with Verification Pending status until an administrator approves your KYC document. Unverified providers are never shown as verified.'}
            </p>

            <div className="pt-3 border-t border-[#DCE6DC] space-y-2.5 text-xs text-[#4A5D4E]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#15803D] shrink-0" />
                <span>Role-based Firestore security rules enforced</span>
              </div>
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-[#15803D] shrink-0" />
                <span>
                  Quick Admin Console access available via the Admin Demo switch above
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
