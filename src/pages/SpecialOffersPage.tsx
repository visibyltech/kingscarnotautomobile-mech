import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Tag } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { ResilientImage } from '../components/ResilientImage';
import { formatQr, useApp } from '../context/AppContext';

export const SpecialOffersPage: React.FC = () => {
  const { newsOffers } = useApp();
  const offers = newsOffers.filter((item) => item.active && item.kind === 'offer');

  return (
    <div>
      <PageHeader
        sectionLabel="Seasonal Packages & Promotions"
        title="Special Offers"
        subtitle="Exclusive Qatari Riyal (QR) service bundles and quarterly maintenance incentives available across Qatar and Nigeria."
        breadcrumbCurrent="Special Offers"
      />

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {offers.map((offer) => (
            <article
              key={offer.id}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[16/9] bg-slate-100 overflow-hidden">
                  <ResilientImage src={offer.imageUrl} alt={offer.title} />
                </div>
                <div className="p-6 sm:p-7">
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mb-2">
                    {offer.discountBadge && (
                      <span className="inline-flex items-center gap-1 font-semibold text-[#15803D]">
                        <Tag className="w-3.5 h-3.5" />
                        {offer.discountBadge}
                      </span>
                    )}
                    {offer.validUntil && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        Valid until {offer.validUntil}
                      </span>
                    )}
                  </div>
                  <h2 className="text-xl font-bold text-[#0B2A4A]">{offer.title}</h2>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">{offer.body}</p>
                </div>
              </div>

              <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-4">
                <div>
                  {typeof offer.priceQar === 'number' && offer.priceQar > 0 ? (
                    <div className="text-xl font-bold font-mono-num text-[#0B2A4A]">
                      {formatQr(offer.priceQar)}
                    </div>
                  ) : (
                    <div className="text-sm font-semibold text-[#0B2A4A]">Workshop Package</div>
                  )}
                  <div className="text-[11px] text-slate-500">Provisional QAR offer pricing</div>
                </div>
                <Link
                  to={
                    offer.category.toLowerCase().includes('maintenance')
                      ? '/subscriptions'
                      : `/contact?subject=${encodeURIComponent(offer.title)}`
                  }
                  className="px-5 py-2.5 rounded-lg bg-[#15803D] text-white text-xs font-semibold hover:bg-[#16A34A] transition-colors whitespace-nowrap"
                >
                  Claim Offer
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};
