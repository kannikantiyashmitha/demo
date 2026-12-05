import React from 'react';
import { Clock, MapPin, ShieldCheck, Star } from 'lucide-react';
import { Resource } from '../types';
import { usePlatform } from '../context/PlatformContext';
import { t } from '../i18n/translations';
import { ImageWithFallback } from './ImageWithFallback';

interface ResourceCardProps {
  resource: Resource;
  isCompared?: boolean;
  onToggleCompare?: (id: string) => void;
}

export const ResourceCard: React.FC<ResourceCardProps> = ({
  resource,
  isCompared,
  onToggleCompare,
}) => {
  const { lang, navigate } = usePlatform();

  const title = lang === 'te' ? resource.titleTe : resource.title;
  const description = lang === 'te' ? resource.descriptionTe : resource.description;

  return (
    <article className="bg-white border border-[#DCE6DC] rounded-xl overflow-hidden flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5">
      <div>
        <div className="relative">
          <ImageWithFallback
            src={resource.imageUrl}
            alt={title}
            className="w-full h-44 object-cover"
          />
        </div>

        <div className="p-5">
          {/* Unboxed inline metadata per Zero-Pill rule */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#4A5D4E] mb-2">
            <span className="font-medium text-[#14532D] capitalize">
              {resource.subType}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              {resource.village}, {resource.district}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {resource.isDemo ? t(lang, 'demoDataLabel') : t(lang, 'liveDataLabel')}
            </span>
          </div>

          <h3 className="text-base font-bold text-[#111C14] leading-snug mb-1.5 line-clamp-2">
            {title}
          </h3>

          <p className="text-sm text-[#4A5D4E] line-clamp-2 mb-3 leading-relaxed">
            {description}
          </p>

          {/* Provider Verification & Rating Row */}
          <div className="flex items-center justify-between gap-2 text-xs pt-2 border-t border-[#DCE6DC]/70">
            <span
              className={`inline-flex items-center gap-1 font-medium ${
                resource.providerVerified ? 'text-[#15803D]' : 'text-[#B45309]'
              }`}
            >
              {resource.providerVerified ? (
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <Clock className="w-3.5 h-3.5 shrink-0" />
              )}
              {resource.providerVerified
                ? t(lang, 'verifiedProvider')
                : t(lang, 'unverifiedProvider')}
            </span>

            <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[#111C14] font-medium">
              <Star className="w-3.5 h-3.5 text-[#B45309] fill-[#B45309]" />
              {resource.ratingAvg > 0 ? resource.ratingAvg.toFixed(1) : 'New'}
              <span className="text-[#4A5D4E]">({resource.reviewCount})</span>
            </span>
          </div>
        </div>
      </div>

      <div className="px-5 py-3.5 bg-[#F8FAF7] border-t border-[#DCE6DC] flex items-center justify-between gap-3">
        <div>
          <div className="text-lg font-bold font-mono tabular-nums text-[#14532D]">
            ₹{resource.priceInr.toLocaleString('en-IN')}
            <span className="text-xs font-normal text-[#4A5D4E]">
              /{resource.pricingUnit}
            </span>
          </div>
          <div className="text-[11px] text-[#4A5D4E] truncate max-w-[150px]">
            {resource.capacityLabel}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onToggleCompare && (
            <button
              type="button"
              onClick={() => onToggleCompare(resource.id)}
              className={`px-2.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                isCompared
                  ? 'bg-[#14532D] text-white border-[#14532D]'
                  : 'bg-white text-[#1E2F23] border-[#DCE6DC] hover:bg-[#EDF4EE]'
              }`}
            >
              {t(lang, 'compareSelect')}
            </button>
          )}
          <button
            type="button"
            onClick={() => navigate('resource-details', resource.id)}
            className="px-3.5 py-2 text-xs font-semibold text-white bg-[#14532D] rounded-lg hover:bg-[#166534] transition-colors cursor-pointer whitespace-nowrap"
          >
            {t(lang, 'bookNow')}
          </button>
        </div>
      </div>
    </article>
  );
};
