import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  subtitle: string;
  sectionLabel: string;
  breadcrumbCurrent: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  sectionLabel,
  breadcrumbCurrent,
}) => {
  return (
    <section className="bg-[#0B2A4A] text-white border-b border-slate-800">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-300 mb-4">
          <Link to="/" className="hover:text-white transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
          <span className="text-emerald-400 font-medium">{breadcrumbCurrent}</span>
        </nav>
        <div className="text-xs font-semibold text-emerald-400 tracking-wide mb-2">
          {sectionLabel}
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance max-w-3xl">
          {title}
        </h1>
        <p className="text-slate-300 text-base mt-3 max-w-2xl leading-relaxed">{subtitle}</p>
      </div>
    </section>
  );
};
