import React, { useState } from 'react';
import { Bot, CalendarClock, Loader2 } from 'lucide-react';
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
import { AP_LOCATIONS } from '../data/demoData';
import { t } from '../i18n/translations';
import { ResourceCard } from '../components/ResourceCard';

interface AiRecResponse {
  summary: string;
  costSavingTip: string;
  recommendations: {
    category: string;
    subType: string;
    priority: string;
    reason: string;
    estimatedBudgetInr: number;
    sharedRentalEligible: boolean;
    matchedResourceIds?: string[];
  }[];
}

interface AiPlanResponse {
  planTitle: string;
  totalEstimatedCostInr: number;
  potentialSharedSavingsInr: number;
  stages: {
    stageNumber: number;
    stageName: string;
    weekRange: string;
    resourceCategory: string;
    recommendedResourceType: string;
    estimatedQuantity: string;
    estimatedCostInr: number;
    agronomicTip: string;
    sharedBookingAdvice: string;
  }[];
}

export const AiRecommendPage: React.FC = () => {
  const { lang, farmerProfile, resources, navigate } = usePlatform();

  const [crop, setCrop] = useState(farmerProfile.primaryCrop || 'Paddy');
  const [acres, setAcres] = useState(String(farmerProfile.landAreaAcres || 2.5));
  const [district, setDistrict] = useState(farmerProfile.district || 'Tenali');
  const [need, setNeed] = useState(
    'Need land puddling, paddy transplantation workers, and safe grain storage after harvest.'
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AiRecResponse | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch('/api/ai/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          crop,
          landAreaAcres: Number(acres) || 2,
          district,
          village: farmerProfile.village,
          need,
          lang,
          availableResources: resources
            .filter((r) => r.approvalStatus === 'approved')
            .map((r) => ({
              id: r.id,
              category: r.category,
              subType: r.subType,
              title: r.title,
              district: r.district,
              priceInr: r.priceInr,
              pricingUnit: r.pricingUnit,
            })),
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'AI service returned an error.');
      }
      setResult(data as AiRecResponse);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to fetch AI recommendations.'
      );
    } finally {
      setLoading(false);
    }
  };

  const matchedIds = new Set(
    result?.recommendations?.flatMap((r) => r.matchedResourceIds || []) || []
  );
  const matchedListings = resources.filter((r) => matchedIds.has(r.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#111C14] inline-flex items-center gap-2.5">
            <Bot className="w-7 h-7 text-[#14532D]" />
            {t(lang, 'smartRecs')}
          </h1>
          <p className="text-sm text-[#4A5D4E] mt-1">
            Gemini AI analyzes your crop, acreage, and Andhra Pradesh hub to recommend optimal rental packages.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('ai-planner')}
          className="px-4 py-2 text-xs font-semibold text-[#14532D] bg-[#EDF4EE] border border-[#DCE6DC] rounded-lg cursor-pointer"
        >
          Switch to Farm Operation Planner →
        </button>
      </div>

      <form
        onSubmit={handleGenerate}
        className="bg-white border border-[#DCE6DC] rounded-2xl p-6 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#111C14] mb-1">
              Crop
            </label>
            <input
              type="text"
              required
              value={crop}
              onChange={(e) => setCrop(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#111C14] mb-1">
              Land Area (Acres)
            </label>
            <input
              type="number"
              step="0.5"
              min="0.5"
              required
              value={acres}
              onChange={(e) => setAcres(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg font-mono tabular-nums"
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
        <div>
          <label className="block text-xs font-semibold text-[#111C14] mb-1">
            Describe Your Current Farm Operations & Constraints
          </label>
          <textarea
            rows={2}
            required
            value={need}
            onChange={(e) => setNeed(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#14532D] text-white text-sm font-semibold rounded-xl hover:bg-[#166534] cursor-pointer disabled:opacity-60"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          {t(lang, 'generateAiRec')}
        </button>
      </form>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
          {error}
        </div>
      )}

      {result && (
        <div className="space-y-6">
          <div className="bg-white border border-[#DCE6DC] rounded-2xl p-6 space-y-3">
            <h2 className="text-lg font-bold text-[#111C14]">Advisory Summary</h2>
            <p className="text-sm text-[#1E2F23] leading-relaxed">{result.summary}</p>
            <div className="p-3.5 rounded-xl bg-[#EDF4EE] border border-[#DCE6DC] text-xs font-medium text-[#14532D]">
              Cost-Saving Insight: {result.costSavingTip}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {result.recommendations?.map((rec, idx) => (
              <div
                key={idx}
                className="bg-white border border-[#DCE6DC] rounded-xl p-5 space-y-2"
              >
                <div className="flex items-center justify-between text-xs text-[#4A5D4E]">
                  <span className="font-semibold text-[#14532D] capitalize">
                    {rec.category} · {rec.subType}
                  </span>
                  <span className="font-semibold text-[#B45309]">
                    {rec.priority} Priority
                  </span>
                </div>
                <p className="text-sm text-[#111C14] leading-relaxed">{rec.reason}</p>
                <div className="pt-2 border-t border-[#DCE6DC] flex items-center justify-between text-xs">
                  <span className="font-mono tabular-nums font-bold text-[#14532D]">
                    Est. Budget: ₹{Number(rec.estimatedBudgetInr || 0).toLocaleString('en-IN')}
                  </span>
                  {rec.sharedRentalEligible && (
                    <button
                      type="button"
                      onClick={() => navigate('shared-rental')}
                      className="font-semibold text-[#15803D] hover:underline cursor-pointer"
                    >
                      Eligible for Shared Rental →
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {matchedListings.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-[#111C14]">
                Matched Platform Listings
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {matchedListings.map((r) => (
                  <ResourceCard key={r.id} resource={r} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const AiPlannerPage: React.FC = () => {
  const { lang, farmerProfile, navigate } = usePlatform();

  const [crop, setCrop] = useState(farmerProfile.primaryCrop || 'Paddy (Samba Masuri)');
  const [soilType, setSoilType] = useState('Alluvial Clay Loam');
  const [acres, setAcres] = useState(String(farmerProfile.landAreaAcres || 3));
  const [district, setDistrict] = useState(farmerProfile.district || 'Vijayawada');
  const [sowingDate, setSowingDate] = useState('2026-12-15');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [plan, setPlan] = useState<AiPlanResponse | null>(null);

  const handlePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch('/api/ai/planner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          crop,
          soilType,
          landAreaAcres: Number(acres) || 3,
          district,
          sowingDate,
          lang,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Unable to generate operation plan.');
      }
      setPlan(data as AiPlanResponse);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to generate seasonal plan.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#111C14] inline-flex items-center gap-2.5">
            <CalendarClock className="w-7 h-7 text-[#14532D]" />
            {lang === 'te' ? 'వ్యవసాయ కార్యకలాపాల AI ప్రణాళిక' : 'Farm Operation Planner'}
          </h1>
          <p className="text-sm text-[#4A5D4E] mt-1">
            Generate a full crop-cycle schedule covering machinery, labour, storage, and harvest transport.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('ai-recommend')}
          className="px-4 py-2 text-xs font-semibold text-[#14532D] bg-[#EDF4EE] border border-[#DCE6DC] rounded-lg cursor-pointer"
        >
          Open Smart AI Advisor →
        </button>
      </div>

      <form
        onSubmit={handlePlan}
        className="bg-white border border-[#DCE6DC] rounded-2xl p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 items-end"
      >
        <div>
          <label className="block text-xs font-semibold text-[#111C14] mb-1">
            Crop
          </label>
          <input
            type="text"
            required
            value={crop}
            onChange={(e) => setCrop(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#111C14] mb-1">
            Soil Type
          </label>
          <input
            type="text"
            required
            value={soilType}
            onChange={(e) => setSoilType(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#111C14] mb-1">
            Acres
          </label>
          <input
            type="number"
            step="0.5"
            min="0.5"
            required
            value={acres}
            onChange={(e) => setAcres(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg font-mono tabular-nums"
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
            Cycle Start Date
          </label>
          <input
            type="date"
            required
            value={sowingDate}
            onChange={(e) => setSowingDate(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-[#DCE6DC] rounded-lg"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#14532D] text-white text-sm font-semibold rounded-xl hover:bg-[#166534] cursor-pointer disabled:opacity-60"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          {t(lang, 'generateAiPlan')}
        </button>
      </form>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
          {error}
        </div>
      )}

      {plan && (
        <div className="space-y-6">
          <div className="bg-white border border-[#DCE6DC] rounded-2xl p-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            <div className="md:col-span-1">
              <h2 className="text-xl font-bold text-[#111C14]">{plan.planTitle}</h2>
              <div className="mt-3 space-y-1 text-sm">
                <div className="text-[#4A5D4E]">
                  Est. Total Rental Cost:{' '}
                  <span className="font-mono tabular-nums font-bold text-[#111C14]">
                    ₹{Number(plan.totalEstimatedCostInr || 0).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="text-[#15803D] font-medium">
                  Potential Shared Rental Savings:{' '}
                  <span className="font-mono tabular-nums font-bold">
                    ₹{Number(plan.potentialSharedSavingsInr || 0).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
            <div className="md:col-span-2 h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={plan.stages || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#DCE6DC" />
                  <XAxis dataKey="weekRange" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar
                    dataKey="estimatedCostInr"
                    name="Cost (₹)"
                    fill="#14532D"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-4">
            {plan.stages?.map((st) => (
              <div
                key={st.stageNumber}
                className="bg-white border border-[#DCE6DC] rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="text-xs text-[#4A5D4E]">
                    0{st.stageNumber}. {st.weekRange} ·{' '}
                    <span className="capitalize font-semibold text-[#14532D]">
                      {st.resourceCategory}
                    </span>
                  </div>
                  <div className="text-base font-bold text-[#111C14]">
                    {st.stageName} — {st.recommendedResourceType}
                  </div>
                  <p className="text-sm text-[#4A5D4E]">{st.agronomicTip}</p>
                  <p className="text-xs text-[#15803D] font-medium">
                    Shared Tip: {st.sharedBookingAdvice}
                  </p>
                </div>

                <div className="text-left md:text-right shrink-0 space-y-2">
                  <div className="text-xs text-[#4A5D4E]">{st.estimatedQuantity}</div>
                  <div className="text-lg font-bold font-mono tabular-nums text-[#14532D]">
                    ₹{Number(st.estimatedCostInr || 0).toLocaleString('en-IN')}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const cat = ['machinery', 'labour', 'storage', 'transport'].includes(
                        st.resourceCategory
                      )
                        ? (st.resourceCategory as
                            | 'machinery'
                            | 'labour'
                            | 'storage'
                            | 'transport')
                        : 'machinery';
                      navigate(`rental-${cat}`);
                    }}
                    className="px-3 py-1.5 bg-[#EDF4EE] text-[#14532D] text-xs font-semibold rounded-lg hover:bg-[#DCE6DC] cursor-pointer"
                  >
                    Browse {st.resourceCategory} →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
