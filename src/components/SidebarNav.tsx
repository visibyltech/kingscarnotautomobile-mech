import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export interface SidebarLink {
  label: string;
  to: string;
}

interface SidebarNavProps {
  title: string;
  links: SidebarLink[];
  ctaTitle?: string;
  ctaText?: string;
  ctaTo?: string;
  ctaLabel?: string;
}

export const SidebarNav: React.FC<SidebarNavProps> = ({
  title,
  links,
  ctaTitle = 'Need Monthly Maintenance?',
  ctaText = 'Enroll in scheduled QAR care across Qatar or Nigeria.',
  ctaTo = '/subscriptions',
  ctaLabel = 'View Maintenance Plans',
}) => {
  const { pathname } = useLocation();

  return (
    <aside className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <h2 className="text-sm font-bold text-[#0B2A4A] mb-3 pb-2 border-b border-slate-100">
          {title}
        </h2>
        <nav className="space-y-1">
          {links.map((item) => {
            const active = pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                  active
                    ? 'bg-emerald-50 text-[#15803D] font-semibold'
                    : 'text-slate-700 hover:bg-slate-50 hover:text-[#0B2A4A]'
                }`}
              >
                <span>{item.label}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="bg-[#0B2A4A] text-white rounded-xl p-5">
        <h3 className="text-base font-bold mb-2">{ctaTitle}</h3>
        <p className="text-xs text-slate-300 leading-relaxed mb-4">{ctaText}</p>
        <Link
          to={ctaTo}
          className="inline-flex items-center justify-center w-full px-4 py-2.5 rounded-lg bg-[#15803D] text-white text-xs font-semibold hover:bg-[#16A34A] transition-colors whitespace-nowrap"
        >
          {ctaLabel}
        </Link>
      </div>
    </aside>
  );
};
