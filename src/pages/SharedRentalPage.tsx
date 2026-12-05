import React, { useState } from 'react';
import {
  CheckCircle2,
  Plus,
  ShieldCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { AP_LOCATIONS } from '../data/demoData';
import { t } from '../i18n/translations';

export const SharedRentalPage: React.FC = () => {
  const {
    lang,
    sharedGroups,
    resources,
    currentUser,
    farmerProfile,
    joinSharedGroup,
    respondSharedProposal,
    createSharedGroup,
    navigate,
  } = usePlatform();

  const [joinAcresMap, setJoinAcresMap] = useState<Record<string, string>>({});
  const [selectedProviderByGroup, setSelectedProviderByGroup] = useState<
    Record<string, string>
  >({});
  const [feedback, setFeedback] = useState<string | null>(null);

  // Create new group form state
  const [showCreate, setShowCreate] = useState(false);
  const [district, setDistrict] = useState(farmerProfile.district || 'Tenali');
  const [village, setVillage] = useState(farmerProfile.village || 'Kollipara');
  const [machineryType, setMachineryType] = useState('Tractor + Rotavator');
  const [targetDate, setTargetDate] = useState('2026-12-14');
  const [timeSlot, setTimeSlot] = useState('06:30 AM – 02:30 PM');
  const [myAcres, setMyAcres] = useState(String(farmerProfile.landAreaAcres || 2));

  // Eligible machinery resources for top-3 provider comparison
  const machineryResources = resources.filter(
    (r) => r.category === 'machinery' && r.approvalStatus === 'approved'
  );

  const handleJoin = async (groupId: string) => {
    const acres = Number(joinAcresMap[groupId] || farmerProfile.landAreaAcres || 2);
    await joinSharedGroup(groupId, acres);
    setFeedback(
      lang === 'te'
        ? 'మీరు భాగస్వామ్య అద్దె గ్రూప్‌లో చేరారు! ఖర్చు విభజన నవీకరించబడింది.'
        : 'Joined shared rental group! Proportional cost breakdown updated.'
    );
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await createSharedGroup({
      district,
      village,
      machineryType,
      targetDate,
      timeSlot,
      acres: Number(myAcres) || 2,
    });
    setShowCreate(false);
    setFeedback(
      lang === 'te'
        ? 'కొత్త భాగస్వామ్య యంత్ర అద్దె గ్రూప్ సృష్టించబడింది.'
        : 'Created new shared machinery group for nearby farmers to join.'
    );
  };

  const activeUserId = currentUser?.uid || 'demo_farmer_ramesh';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#111C14]">
            {t(lang, 'sharedTitle')}
          </h1>
          <p className="text-sm text-[#4A5D4E] mt-1 max-w-2xl">
            {t(lang, 'sharedSubtitle')}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate((prev) => !prev)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#14532D] text-white text-sm font-semibold rounded-xl hover:bg-[#166534] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          {lang === 'te' ? 'కొత్త షేర్డ్ గ్రూప్ ప్రారంభించండి' : 'Start Shared Request'}
        </button>
      </div>

      {feedback && (
        <div className="p-4 rounded-xl bg-[#EDF4EE] border border-[#15803D]/30 text-sm text-[#14532D] font-medium">
          {feedback}
        </div>
      )}

      {/* Create Shared Group Form */}
      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="bg-white border border-[#DCE6DC] rounded-2xl p-6 space-y-4"
        >
          <h2 className="text-lg font-bold text-[#111C14]">
            {lang === 'te'
              ? 'కొత్త భాగస్వామ్య యంత్ర అభ్యర్థన'
              : 'Create Compatible Machinery Request'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
                Machinery Needed
              </label>
              <select
                value={machineryType}
                onChange={(e) => setMachineryType(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg bg-white"
              >
                <option value="Tractor + Rotavator">Tractor + Rotavator</option>
                <option value="Combine Harvester">Combine Harvester</option>
                <option value="Seed Drill + Cultivator">Seed Drill + Cultivator</option>
                <option value="Power Boom Sprayer">Power Boom Sprayer</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111C14] mb-1">
                Target Date
              </label>
              <input
                type="date"
                required
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111C14] mb-1">
                Time Slot
              </label>
              <input
                type="text"
                required
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111C14] mb-1">
                Your Land Area (Acres)
              </label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                required
                value={myAcres}
                onChange={(e) => setMyAcres(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="px-4 py-2 text-sm font-medium text-[#4A5D4E] hover:bg-[#EDF4EE] rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-[#14532D] text-white text-sm font-semibold rounded-lg hover:bg-[#166534] cursor-pointer"
            >
              Publish Shared Group
            </button>
          </div>
        </form>
      )}

      {/* Groups List */}
      <div className="space-y-8">
        {sharedGroups.map((group) => {
          const topThreeProviders = machineryResources
            .filter((r) =>
              group.machineryType.toLowerCase().includes('harvester')
                ? r.subType === 'Harvester'
                : r.subType === 'Tractor' || r.subType === 'Rotavator'
            )
            .slice(0, 3);

          const chosenProviderId =
            selectedProviderByGroup[group.id] ||
            group.selectedResourceId ||
            topThreeProviders[0]?.id;

          const activeRes =
            machineryResources.find((r) => r.id === chosenProviderId) ||
            topThreeProviders[0];

          const effectivePerAcre = activeRes
            ? activeRes.perAcrePriceInr || activeRes.priceInr
            : group.costPerAcreInr;

          // Apply 18% bulk shared discount when combined acreage >= 5 acres
          const discountedPerAcre =
            group.totalAcres >= 5
              ? Math.round(effectivePerAcre * 0.82)
              : effectivePerAcre;

          const soloBaselinePerAcre = Math.round(effectivePerAcre * 1.15);
          const totalGroupCost = Math.round(group.totalAcres * discountedPerAcre);
          const myParticipant = group.participants.find(
            (p) => p.farmerId === activeUserId
          );

          return (
            <section
              key={group.id}
              className="bg-white border border-[#DCE6DC] rounded-2xl overflow-hidden"
            >
              {/* Group Top Summary */}
              <div className="p-6 border-b border-[#DCE6DC] bg-[#F8FAF7] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#4A5D4E] mb-1">
                    <span className="font-semibold text-[#14532D]">
                      {group.district} · {group.village}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{group.targetDate}</span>
                    <span aria-hidden="true">·</span>
                    <span>{group.timeSlot}</span>
                    <span aria-hidden="true">·</span>
                    <span>{group.isDemo ? t(lang, 'demoDataLabel') : t(lang, 'liveDataLabel')}</span>
                  </div>
                  <h2 className="text-xl font-bold text-[#111C14]">
                    {group.machineryType} — {group.status}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-6">
                  <div>
                    <div className="text-xs text-[#4A5D4E]">Combined Land</div>
                    <div className="text-lg font-bold font-mono tabular-nums text-[#111C14]">
                      {group.totalAcres} Acres ({group.participants.length} Farmers)
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[#4A5D4E]">Shared Group Total</div>
                    <div className="text-lg font-bold font-mono tabular-nums text-[#14532D]">
                      ₹{totalGroupCost.toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[#4A5D4E]">Effective Rate</div>
                    <div className="text-lg font-bold font-mono tabular-nums text-[#15803D]">
                      ₹{discountedPerAcre.toLocaleString('en-IN')}/acre
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left: Proportional Acreage Breakdown Table */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#111C14] inline-flex items-center gap-2">
                      <Users className="w-4 h-4 text-[#14532D]" />
                      {lang === 'te'
                        ? 'ఎకరాల వారీగా ఖర్చు విభజన'
                        : 'Proportional Cost Breakdown by Land Area'}
                    </h3>
                    {group.totalAcres >= 5 && (
                      <span className="text-xs font-semibold text-[#15803D]">
                        18% Bulk Acreage Discount Active
                      </span>
                    )}
                  </div>

                  <div className="overflow-x-auto border border-[#DCE6DC] rounded-xl">
                    <table className="w-full text-sm">
                      <thead className="bg-[#EDF4EE] text-[#111C14] text-xs">
                        <tr>
                          <th className="text-left px-4 py-2.5 font-semibold">Farmer</th>
                          <th className="text-right px-4 py-2.5 font-semibold">Acres</th>
                          <th className="text-right px-4 py-2.5 font-semibold">Share %</th>
                          <th className="text-right px-4 py-2.5 font-semibold">Shared Cost</th>
                          <th className="text-right px-4 py-2.5 font-semibold">Solo Est.</th>
                          <th className="text-right px-4 py-2.5 font-semibold">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#DCE6DC]">
                        {group.participants.map((p) => {
                          const sharePct = Math.round(
                            (p.acres / Math.max(1, group.totalAcres)) * 100
                          );
                          const sharedFee = Math.round(p.acres * discountedPerAcre);
                          const soloFee = Math.round(p.acres * soloBaselinePerAcre);
                          return (
                            <tr key={p.id} className="hover:bg-[#F8FAF7]">
                              <td className="px-4 py-3 font-medium text-[#111C14]">
                                <div>{p.farmerName}</div>
                                <div className="text-xs text-[#4A5D4E]">{p.village}</div>
                              </td>
                              <td className="px-4 py-3 text-right font-mono tabular-nums">
                                {p.acres}
                              </td>
                              <td className="px-4 py-3 text-right font-mono tabular-nums text-[#4A5D4E]">
                                {sharePct}%
                              </td>
                              <td className="px-4 py-3 text-right font-mono tabular-nums font-bold text-[#14532D]">
                                ₹{sharedFee.toLocaleString('en-IN')}
                              </td>
                              <td className="px-4 py-3 text-right font-mono tabular-nums text-[#4A5D4E] line-through">
                                ₹{soloFee.toLocaleString('en-IN')}
                              </td>
                              <td className="px-4 py-3 text-right text-xs font-semibold capitalize">
                                <span
                                  className={
                                    p.decision === 'accepted'
                                      ? 'text-[#15803D]'
                                      : p.decision === 'rejected'
                                        ? 'text-red-700'
                                        : 'text-[#B45309]'
                                  }
                                >
                                  {p.decision}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Join or Accept/Reject Action Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    {!myParticipant ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          step="0.5"
                          min="0.5"
                          value={
                            joinAcresMap[group.id] ??
                            String(farmerProfile.landAreaAcres || 2)
                          }
                          onChange={(e) =>
                            setJoinAcresMap((prev) => ({
                              ...prev,
                              [group.id]: e.target.value,
                            }))
                          }
                          className="w-24 px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg font-mono tabular-nums"
                          aria-label="Your acres to add"
                        />
                        <span className="text-xs text-[#4A5D4E]">acres</span>
                        <button
                          type="button"
                          onClick={() => handleJoin(group.id)}
                          className="px-4 py-2 bg-[#14532D] text-white text-xs font-semibold rounded-lg hover:bg-[#166534] cursor-pointer"
                        >
                          {lang === 'te' ? 'గ్రూప్‌లో చేరండి' : 'Join This Shared Group'}
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            respondSharedProposal(
                              group.id,
                              'accepted',
                              chosenProviderId
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#14532D] text-white text-xs font-semibold rounded-lg hover:bg-[#166534] cursor-pointer"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          {t(lang, 'acceptProposal')}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            respondSharedProposal(
                              group.id,
                              'rejected',
                              chosenProviderId
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-4 py-2 bg-white text-[#B45309] border border-[#DCE6DC] text-xs font-semibold rounded-lg hover:bg-amber-50 cursor-pointer"
                        >
                          <XCircle className="w-4 h-4" />
                          {t(lang, 'rejectProposal')}
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right: Compare Up to 3 Verified Providers */}
                <div className="lg:col-span-5 space-y-3">
                  <h3 className="text-sm font-bold text-[#111C14]">
                    {t(lang, 'compareProviders')}
                  </h3>
                  <div className="space-y-2.5">
                    {topThreeProviders.length > 0 ? (
                      topThreeProviders.map((prov) => {
                        const isPicked = prov.id === chosenProviderId;
                        const rate = prov.perAcrePriceInr || prov.priceInr;
                        const discRate =
                          group.totalAcres >= 5 ? Math.round(rate * 0.82) : rate;
                        return (
                          <div
                            key={prov.id}
                            className={`p-4 rounded-xl border transition-colors ${
                              isPicked
                                ? 'border-[#14532D] bg-[#EDF4EE]'
                                : 'border-[#DCE6DC] bg-white'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <div className="text-sm font-bold text-[#111C14]">
                                  {prov.providerName}
                                </div>
                                <div className="text-xs text-[#4A5D4E] mt-0.5">
                                  {prov.title} · {prov.district}
                                </div>
                                <div className="inline-flex items-center gap-1 text-xs text-[#15803D] font-medium mt-1">
                                  <ShieldCheck className="w-3.5 h-3.5" />
                                  {prov.providerVerified
                                    ? t(lang, 'verifiedProvider')
                                    : t(lang, 'unverifiedProvider')}
                                </div>
                              </div>
                              <div className="text-right shrink-0">
                                <div className="text-base font-bold font-mono tabular-nums text-[#14532D]">
                                  ₹{discRate}/ac
                                </div>
                                <div className="text-[11px] text-[#4A5D4E]">
                                  ★ {prov.ratingAvg.toFixed(1)}
                                </div>
                              </div>
                            </div>
                            <div className="mt-3 flex items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setSelectedProviderByGroup((prev) => ({
                                    ...prev,
                                    [group.id]: prov.id,
                                  }))
                                }
                                className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                                  isPicked
                                    ? 'bg-[#14532D] text-white'
                                    : 'bg-[#F8FAF7] text-[#14532D] border border-[#DCE6DC]'
                                }`}
                              >
                                {isPicked ? 'Selected Provider' : 'Select Quote'}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  navigate('resource-details', prov.id)
                                }
                                className="text-xs font-medium text-[#14532D] hover:underline cursor-pointer"
                              >
                                {t(lang, 'viewDetails')}
                              </button>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="p-4 rounded-xl border border-[#DCE6DC] text-xs text-[#4A5D4E]">
                        Matching nearby verified machinery providers...
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
