import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, MapPin, Phone } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { ResilientImage } from '../components/ResilientImage';
import { SidebarNav } from '../components/SidebarNav';
import { buildTelHref, useApp } from '../context/AppContext';
import { GENERATED_IMAGES } from '../data/defaultData';

export const AboutPage: React.FC = () => {
  const { cmsPages, siteSettings } = useApp();
  const page = cmsPages.about;

  return (
    <div>
      <PageHeader
        sectionLabel="KINGCARNOT AUTOMOBILE"
        title={page.title}
        subtitle={page.subtitle}
        breadcrumbCurrent="About Us"
      />

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-3">
          <SidebarNav
            title="Explore Company"
            links={[
              { label: 'About Us', to: '/about' },
              { label: 'All Services', to: '/services' },
              { label: 'Mercedes-Benz Keys', to: '/mercedes-keys' },
              { label: 'Vehicle Diagnostics', to: '/diagnostics' },
              { label: 'Media Centre', to: '/media-centre' },
              { label: 'Contact Us', to: '/contact' },
            ]}
          />
        </div>

        <div className="lg:col-span-9 space-y-8">
          <div className="aspect-[16/9] rounded-xl overflow-hidden border border-slate-200">
            <ResilientImage
              src={GENERATED_IMAGES.fleet}
              alt="KINGCARNOT AUTOMOBILE International Operations"
            />
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#0B2A4A]">
              Engineering Precision Across Qatar &amp; Nigeria
            </h2>
            <div className="text-slate-700 text-base leading-relaxed whitespace-pre-line">
              {page.body}
            </div>

            {page.highlights && page.highlights.length > 0 && (
              <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {page.highlights.map((item) => (
                  <div key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <div className="text-xs font-semibold text-[#15803D] mb-1">Middle East Hub</div>
              <h3 className="text-lg font-bold text-[#0B2A4A]">
                {siteSettings.qatarLocation.label}
              </h3>
              <p className="text-sm text-slate-600 mt-2">{siteSettings.qatarLocation.address}</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <a
                  href={buildTelHref(siteSettings.qatarLocation.phone)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0B2A4A] text-white text-xs font-semibold"
                >
                  <Phone className="w-3.5 h-3.5" />
                  {siteSettings.qatarLocation.phone}
                </a>
                <a
                  href={siteSettings.qatarLocation.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-[#0B2A4A]"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  Google Maps
                </a>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <div className="text-xs font-semibold text-[#15803D] mb-1">West Africa Hub</div>
              <h3 className="text-lg font-bold text-[#0B2A4A]">
                {siteSettings.nigeriaLocation.label}
              </h3>
              <p className="text-sm text-slate-600 mt-2">{siteSettings.nigeriaLocation.address}</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <a
                  href={buildTelHref(siteSettings.nigeriaLocation.phone)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0B2A4A] text-white text-xs font-semibold"
                >
                  <Phone className="w-3.5 h-3.5" />
                  {siteSettings.nigeriaLocation.phone}
                </a>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-[#0B2A4A]"
                >
                  Contact Nigeria Desk
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
