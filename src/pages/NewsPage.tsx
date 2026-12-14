import React, { useState } from 'react';
import { X } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { ResilientImage } from '../components/ResilientImage';
import { SidebarNav } from '../components/SidebarNav';
import { useApp } from '../context/AppContext';
import type { NewsOffer } from '../types';

export const NewsPage: React.FC = () => {
  const { newsOffers } = useApp();
  const [selectedArticle, setSelectedArticle] = useState<NewsOffer | null>(null);
  const newsItems = newsOffers.filter((item) => item.active && item.kind === 'news');

  return (
    <div>
      <PageHeader
        sectionLabel="Company Bulletins & Engineering Updates"
        title="News and Updates"
        subtitle="Latest diagnostic software upgrades, Mercedes-Benz security capabilities, and workshop announcements across Qatar and Nigeria."
        breadcrumbCurrent="News and Updates"
      />

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-3">
          <SidebarNav
            title="Updates & Media"
            links={[
              { label: 'News and Updates', to: '/news' },
              { label: 'Special Offers', to: '/special-offers' },
              { label: 'Media Centre', to: '/media-centre' },
              { label: 'Technical Resources', to: '/technical-resources' },
              { label: 'FAQ', to: '/faq' },
            ]}
          />
        </div>

        <div className="lg:col-span-9 grid grid-cols-1 md:grid-cols-2 gap-6">
          {newsItems.map((item) => (
            <article
              key={item.id}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[16/9] bg-slate-100 overflow-hidden">
                  <ResilientImage src={item.imageUrl} alt={item.title} />
                </div>
                <div className="p-6">
                  <div className="text-xs text-slate-500 mb-2">
                    <span>{item.category}</span>
                    <span className="mx-1.5">·</span>
                    <span>{item.publishedAt}</span>
                  </div>
                  <h2 className="text-lg font-bold text-[#0B2A4A]">{item.title}</h2>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">{item.summary}</p>
                </div>
              </div>
              <div className="px-6 py-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedArticle(item)}
                  className="text-xs font-semibold text-[#15803D] hover:underline"
                >
                  Read Full Update →
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {selectedArticle && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-8 shadow-xl">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <div className="text-xs text-[#15803D] font-semibold">
                  {selectedArticle.category} · {selectedArticle.publishedAt}
                </div>
                <h3 className="text-xl font-bold text-[#0B2A4A] mt-1">{selectedArticle.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedArticle(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {selectedArticle.imageUrl && (
              <div className="aspect-[16/9] rounded-lg overflow-hidden mb-5">
                <ResilientImage src={selectedArticle.imageUrl} alt={selectedArticle.title} />
              </div>
            )}
            <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {selectedArticle.body}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
