import React, { useMemo, useState } from 'react';
import { Play, X } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { ResilientImage } from '../components/ResilientImage';
import { useApp } from '../context/AppContext';
import type { MediaItem } from '../types';

export const MediaCentrePage: React.FC = () => {
  const { mediaItems } = useApp();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeMedia, setActiveMedia] = useState<MediaItem | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    mediaItems.filter((m) => m.active).forEach((m) => set.add(m.category));
    return Array.from(set);
  }, [mediaItems]);

  const filtered = mediaItems
    .filter((m) => m.active)
    .filter((m) => selectedCategory === 'All' || m.category === selectedCategory);

  return (
    <div>
      <PageHeader
        sectionLabel="Workshop & Engineering Gallery"
        title="Media Centre"
        subtitle="Inside KINGCARNOT AUTOMOBILE service bays, diagnostic benches, spare parts control, and international vehicle fleets."
        breadcrumbCurrent="Media Centre"
      />

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 space-y-8">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                selectedCategory === cat
                  ? 'bg-[#0B2A4A] text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveMedia(item)}
              className="group text-left bg-white border border-slate-200 rounded-xl overflow-hidden hover:border-[#15803D]/60 transition-colors"
            >
              <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                <ResilientImage
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                />
                {item.mediaType === 'video' && (
                  <div className="absolute inset-0 flex items-center justify-center bg-slate-950/30">
                    <span className="p-3 rounded-full bg-white text-[#0B2A4A] shadow">
                      <Play className="w-5 h-5" />
                    </span>
                  </div>
                )}
              </div>
              <div className="p-5">
                <div className="text-xs text-slate-500">
                  <span>{item.category}</span>
                  <span className="mx-1.5">·</span>
                  <span>{item.publishedAt}</span>
                </div>
                <h2 className="text-base font-bold text-[#0B2A4A] mt-1">{item.title}</h2>
                <p className="text-xs text-slate-600 mt-1.5 line-clamp-2">{item.caption}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {activeMedia && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-3xl w-full overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <div>
                <div className="text-xs font-semibold text-[#15803D]">{activeMedia.category}</div>
                <h3 className="text-lg font-bold text-[#0B2A4A]">{activeMedia.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveMedia(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-slate-950 aspect-[16/9]">
              <ResilientImage
                src={activeMedia.imageUrl}
                alt={activeMedia.title}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-sm text-slate-700">{activeMedia.caption}</p>
              {activeMedia.videoUrl && (
                <a
                  href={activeMedia.videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-lg bg-[#15803D] text-white text-xs font-semibold whitespace-nowrap"
                >
                  Open Video
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
