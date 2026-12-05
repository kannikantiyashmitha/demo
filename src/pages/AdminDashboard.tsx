import React, { useMemo, useState } from 'react';
import { CheckCircle2, ShieldCheck, XCircle } from 'lucide-react';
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
import { t } from '../i18n/translations';

export const AdminDashboard: React.FC = () => {
  const {
    lang,
    resources,
    bookings,
    providerProfiles,
    verificationRequests,
    complaints,
    adminApproveResource,
    adminVerifyProvider,
    adminUpdateComplaint,
  } = usePlatform();

  const [adminNotes, setAdminNotes] = useState<Record<string, string>>({});

  const districtStats = useMemo(() => {
    const counts: Record<string, { district: string; listings: number; bookings: number }> = {};
    resources.forEach((r) => {
      if (!counts[r.district]) {
        counts[r.district] = { district: r.district, listings: 0, bookings: 0 };
      }
      counts[r.district].listings += 1;
    });
    bookings.forEach((b) => {
      const dist =
        Object.keys(counts).find((d) =>
          b.farmerVillage.toLowerCase().includes(d.toLowerCase())
        ) || 'Tenali';
      if (!counts[dist]) counts[dist] = { district: dist, listings: 0, bookings: 0 };
      counts[dist].bookings += 1;
    });
    return Object.values(counts);
  }, [resources, bookings]);

  const pendingVerifications = verificationRequests.filter(
    (v) => v.status === 'pending'
  );
  const pendingResources = resources.filter((r) => r.approvalStatus === 'pending');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] mb-1">
          <ShieldCheck className="w-4 h-4" />
          Platform Governance & Trust Verification
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#111C14]">
          {t(lang, 'adminPortal')}
        </h1>
      </div>

      {/* Platform Statistics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white border border-[#DCE6DC] rounded-xl p-5">
          <div className="text-xs text-[#4A5D4E]">Registered Providers</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#111C14] mt-1">
            {providerProfiles.length}
          </div>
        </div>
        <div className="bg-white border border-[#DCE6DC] rounded-xl p-5">
          <div className="text-xs text-[#4A5D4E]">Total Listings</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#14532D] mt-1">
            {resources.length}
          </div>
        </div>
        <div className="bg-white border border-[#DCE6DC] rounded-xl p-5">
          <div className="text-xs text-[#4A5D4E]">Total Bookings</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#111C14] mt-1">
            {bookings.length}
          </div>
        </div>
        <div className="bg-white border border-[#DCE6DC] rounded-xl p-5">
          <div className="text-xs text-[#4A5D4E]">Open / Active Complaints</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#B45309] mt-1">
            {complaints.filter((c) => c.status !== 'Resolved').length}
          </div>
        </div>
      </div>

      {/* Analytics Chart + Verification Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-6 bg-white border border-[#DCE6DC] rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#111C14]">
            Listings & Bookings by AP District
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={districtStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DCE6DC" />
                <XAxis dataKey="district" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="listings" name="Resources" fill="#14532D" radius={[4, 4, 0, 0]} />
                <Bar dataKey="bookings" name="Bookings" fill="#15803D" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Provider Verification Queue */}
        <div className="lg:col-span-6 bg-white border border-[#DCE6DC] rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#111C14]">
            Provider Identity Verification Queue ({pendingVerifications.length})
          </h2>
          {pendingVerifications.length > 0 ? (
            <div className="divide-y divide-[#DCE6DC]">
              {pendingVerifications.map((req) => (
                <div key={req.id} className="py-3.5 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-bold text-sm text-[#111C14]">
                        {req.businessName}
                      </div>
                      <div className="text-xs text-[#4A5D4E]">
                        Owner: {req.ownerName} · {req.district} · {req.phone}
                      </div>
                      <div className="text-xs font-mono text-[#14532D] mt-0.5">
                        {req.documentType}: {req.documentMasked}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          adminVerifyProvider(req.id, req.providerId, 'approved')
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#14532D] text-white text-xs font-semibold rounded-lg cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {t(lang, 'verifyProvider')}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          adminVerifyProvider(req.id, req.providerId, 'rejected')
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-white text-red-700 border border-[#DCE6DC] text-xs font-semibold rounded-lg cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#4A5D4E]">
              All submitted provider verification requests have been processed.
            </p>
          )}
        </div>
      </div>

      {/* Resource Approvals */}
      <div className="bg-white border border-[#DCE6DC] rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#111C14]">
          Pending Resource Listing Approvals ({pendingResources.length})
        </h2>
        {pendingResources.length > 0 ? (
          <div className="divide-y divide-[#DCE6DC]">
            {pendingResources.map((r) => (
              <div
                key={r.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="font-bold text-sm text-[#111C14]">
                    {r.title}
                  </div>
                  <div className="text-xs text-[#4A5D4E]">
                    {r.providerName} · {r.category}/{r.subType} · {r.district} · ₹
                    {r.priceInr}/{r.pricingUnit}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => adminApproveResource(r.id, 'approved')}
                    className="px-3.5 py-1.5 bg-[#14532D] text-white text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    {t(lang, 'approveListing')}
                  </button>
                  <button
                    type="button"
                    onClick={() => adminApproveResource(r.id, 'rejected')}
                    className="px-3.5 py-1.5 bg-white text-red-700 border border-[#DCE6DC] text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    {t(lang, 'rejectListing')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-[#4A5D4E]">
            No pending resource listings awaiting review.
          </p>
        )}
      </div>

      {/* Complaints Moderation */}
      <div className="bg-white border border-[#DCE6DC] rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#111C14]">
          Reported Complaints & Disputes ({complaints.length})
        </h2>
        <div className="divide-y divide-[#DCE6DC]">
          {complaints.map((c) => (
            <div key={c.id} className="py-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#111C14]">
                  {c.reporterName} · Category: {c.category}
                </span>
                <span className="font-semibold text-[#B45309]">{c.status}</span>
              </div>
              <p className="text-sm text-[#4A5D4E]">{c.description}</p>
              <div className="flex flex-col sm:flex-row gap-2 pt-1">
                <input
                  type="text"
                  placeholder="Admin resolution note..."
                  value={adminNotes[c.id] ?? c.adminNote ?? ''}
                  onChange={(e) =>
                    setAdminNotes((prev) => ({ ...prev, [c.id]: e.target.value }))
                  }
                  className="flex-1 px-3 py-1.5 text-xs border border-[#DCE6DC] rounded-lg"
                />
                <button
                  type="button"
                  onClick={() =>
                    adminUpdateComplaint(
                      c.id,
                      'Investigating',
                      adminNotes[c.id] ?? c.adminNote ?? ''
                    )
                  }
                  className="px-3 py-1.5 bg-[#EDF4EE] text-[#14532D] text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Mark Investigating
                </button>
                <button
                  type="button"
                  onClick={() =>
                    adminUpdateComplaint(
                      c.id,
                      'Resolved',
                      adminNotes[c.id] ?? c.adminNote ?? 'Resolved by admin'
                    )
                  }
                  className="px-3 py-1.5 bg-[#14532D] text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Resolve Complaint
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
