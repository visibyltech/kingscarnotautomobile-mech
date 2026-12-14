import React, { useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { SidebarNav } from '../components/SidebarNav';
import { useApp } from '../context/AppContext';

export const FaqPage: React.FC = () => {
  const { faqs } = useApp();
  const [selectedCat, setSelectedCat] = useState('All');
  const [openId, setOpenId] = useState<string | null>(null);

  const activeFaqs = faqs.filter((f) => f.active);
  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    activeFaqs.forEach((f) => set.add(f.category));
    return Array.from(set);
  }, [activeFaqs]);

  const filtered = activeFaqs.filter(
    (f) => selectedCat === 'All' || f.category === selectedCat
  );

  return (
    <div>
      <PageHeader
        sectionLabel="Knowledge Base"
        title="Frequently Asked Questions"
        subtitle="Answers covering Mercedes-Benz key programming, OEM diagnostics, monthly & quarterly maintenance subscriptions, and QAR billing."
        breadcrumbCurrent="FAQ"
      />

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-3">
          <SidebarNav
            title="Support Topics"
            links={[
              { label: 'FAQ', to: '/faq' },
              { label: 'Maintenance Subscriptions', to: '/subscriptions' },
              { label: 'Mercedes-Benz Keys', to: '/mercedes-keys' },
              { label: 'Technical Resources', to: '/technical-resources' },
              { label: 'Contact Support', to: '/contact' },
            ]}
          />
        </div>

        <div className="lg:col-span-9 space-y-6">
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCat(cat)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  selectedCat === cat
                    ? 'bg-[#0B2A4A] text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filtered.map((faq, index) => {
              const isOpen = openId === faq.id || (openId === null && index === 0);
              return (
                <div
                  key={faq.id}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? 'none' : faq.id)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors"
                    aria-expanded={isOpen}
                  >
                    <div>
                      <div className="text-[11px] font-semibold text-[#15803D] mb-0.5">
                        {faq.category}
                      </div>
                      <div className="text-base font-bold text-[#0B2A4A]">{faq.question}</div>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 text-slate-500 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 pt-1 text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
