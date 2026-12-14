import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Search } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { ResilientImage } from '../components/ResilientImage';
import { SidebarNav } from '../components/SidebarNav';
import { formatQr, useApp } from '../context/AppContext';

const CATEGORIES = [
  { id: 'all', label: 'All Services' },
  { id: 'maintenance', label: 'Maintenance Plans' },
  { id: 'diagnostics', label: 'Diagnostics' },
  { id: 'mercedes_keys', label: 'Mercedes-Benz Keys' },
  { id: 'ecu_programming', label: 'ECU Programming' },
  { id: 'mechanical', label: 'Mechanical & A/C' },
];

export const ServicesPage: React.FC = () => {
  const { services, cmsPages } = useApp();
  const [category, setCategory] = useState('all');
  const [queryText, setQueryText] = useState('');

  const page = cmsPages.services_intro;
  const filtered = services
    .filter((s) => s.active)
    .filter((s) => category === 'all' || s.category === category)
    .filter(
      (s) =>
        !queryText.trim() ||
        s.title.toLowerCase().includes(queryText.toLowerCase()) ||
        s.description.toLowerCase().includes(queryText.toLowerCase())
    );

  return (
    <div>
      <PageHeader
        sectionLabel="Services & Pricing (QAR)"
        title={page.title}
        subtitle={page.subtitle}
        breadcrumbCurrent="Services"
      />

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-3">
          <SidebarNav
            title="Service Divisions"
            links={[
              { label: 'All Services', to: '/services' },
              { label: 'Mercedes-Benz Keys', to: '/mercedes-keys' },
              { label: 'Vehicle Diagnostics', to: '/diagnostics' },
              { label: 'Spare Parts Catalog', to: '/spare-parts' },
              { label: 'Monthly & Quarterly Plans', to: '/subscriptions' },
            ]}
          />
        </div>

        <div className="lg:col-span-9 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    category === cat.id
                      ? 'bg-[#0B2A4A] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                placeholder="Search services..."
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#15803D]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filtered.map((svc) => (
              <article
                key={svc.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[16/9] bg-slate-100 overflow-hidden">
                    <ResilientImage src={svc.imageUrl} alt={svc.title} />
                  </div>
                  <div className="p-6">
                    <div className="text-xs text-slate-500 mb-1.5">
                      <span>{svc.category.replace('_', ' ')}</span>
                      <span className="mx-1.5">·</span>
                      <span>
                        {svc.billingCadence === 'monthly_quarterly'
                          ? 'Monthly / Quarterly Subscription'
                          : 'Single Workshop Service'}
                      </span>
                    </div>
                    <h2 className="text-lg font-bold text-[#0B2A4A]">{svc.title}</h2>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">{svc.description}</p>
                    {svc.features && svc.features.length > 0 && (
                      <ul className="mt-4 space-y-1.5">
                        {svc.features.map((f) => (
                          <li key={f} className="flex items-start gap-2 text-xs text-slate-700">
                            <Check className="w-3.5 h-3.5 text-[#15803D] shrink-0 mt-0.5" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-lg font-bold font-mono-num text-[#0B2A4A]">
                      {formatQr(svc.priceQar)}
                    </div>
                    {svc.isProvisionalDemoPrice && (
                      <div className="text-[11px] text-slate-500">Provisional demo price (QAR)</div>
                    )}
                  </div>
                  <Link
                    to={
                      svc.billingCadence === 'monthly_quarterly'
                        ? `/subscriptions?plan=${svc.id}`
                        : `/contact?subject=${encodeURIComponent(svc.title)}`
                    }
                    className="px-4 py-2 rounded-lg bg-[#15803D] text-white text-xs font-semibold hover:bg-[#16A34A] transition-colors whitespace-nowrap"
                  >
                    {svc.billingCadence === 'monthly_quarterly' ? 'Subscribe Now' : 'Book Service'}
                  </Link>
                </div>
              </article>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-600">
              No matching services found. Try clearing your filter or contact our service desk directly.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
