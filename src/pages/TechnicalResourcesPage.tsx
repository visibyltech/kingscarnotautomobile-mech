import React, { useMemo, useState } from 'react';
import { Download, FileText, Lock } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { SidebarNav } from '../components/SidebarNav';
import { useApp } from '../context/AppContext';

export const TechnicalResourcesPage: React.FC = () => {
  const { resources, cmsPages, user, signInWithGoogle } = useApp();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const page = cmsPages.resources_intro;

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    resources.filter((r) => r.active).forEach((r) => set.add(r.category));
    return Array.from(set);
  }, [resources]);

  const filtered = resources
    .filter((r) => r.active)
    .filter((r) => selectedCategory === 'All' || r.category === selectedCategory);

  return (
    <div>
      <PageHeader
        sectionLabel="Engineering Library & Downloads"
        title={page.title}
        subtitle={page.subtitle}
        breadcrumbCurrent="Technical Resources"
      />

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-3">
          <SidebarNav
            title="Resource Categories"
            links={[
              { label: 'Technical Resources', to: '/technical-resources' },
              { label: 'Mercedes-Benz Keys', to: '/mercedes-keys' },
              { label: 'Vehicle Diagnostics', to: '/diagnostics' },
              { label: 'FAQ', to: '/faq' },
              { label: 'Contact Engineering', to: '/contact' },
            ]}
          />
        </div>

        <div className="lg:col-span-9 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-sm text-slate-600 mb-4">{page.body}</p>
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    selectedCategory === cat
                      ? 'bg-[#0B2A4A] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {filtered.map((resItem) => {
              const locked = resItem.requiresAuth && !user;
              return (
                <article
                  key={resItem.id}
                  className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
                >
                  <div className="space-y-2">
                    <div className="text-xs text-slate-500">
                      <span>{resItem.category}</span>
                      <span className="mx-1.5">·</span>
                      <span className="font-mono-num">{resItem.version}</span>
                      <span className="mx-1.5">·</span>
                      <span>{resItem.fileType}</span>
                      <span className="mx-1.5">·</span>
                      <span className="font-mono-num">{resItem.fileSizeLabel}</span>
                    </div>
                    <h2 className="text-lg font-bold text-[#0B2A4A] flex items-center gap-2">
                      <FileText className="w-4 h-4 text-[#15803D] shrink-0" />
                      <span>{resItem.title}</span>
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed">{resItem.summary}</p>
                    <div className="text-xs text-slate-400">Published {resItem.publishedDate}</div>
                  </div>

                  <div className="shrink-0">
                    {locked ? (
                      <button
                        type="button"
                        onClick={() => void signInWithGoogle()}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B2A4A] text-white text-xs font-semibold hover:bg-[#133C68] transition-colors whitespace-nowrap"
                      >
                        <Lock className="w-3.5 h-3.5" />
                        Sign In to Download
                      </button>
                    ) : (
                      <a
                        href={resItem.downloadUrl}
                        download
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#15803D] text-white text-xs font-semibold hover:bg-[#16A34A] transition-colors whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download File
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
