import React from 'react';
import { Link } from 'react-router-dom';
import { Activity, Cpu, Database, Terminal } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { ResilientImage } from '../components/ResilientImage';
import { SidebarNav } from '../components/SidebarNav';
import { formatQr, useApp } from '../context/AppContext';
import { GENERATED_IMAGES } from '../data/defaultData';

export const DiagnosticsPage: React.FC = () => {
  const { cmsPages, services } = useApp();
  const page = cmsPages.diagnostics_intro;
  const diagServices = services.filter(
    (s) => s.active && (s.category === 'diagnostics' || s.category === 'ecu_programming')
  );

  return (
    <div>
      <PageHeader
        sectionLabel="OEM Telemetry & Module Engineering"
        title={page.title}
        subtitle={page.subtitle}
        breadcrumbCurrent="Vehicle Diagnostics"
      />

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-3">
          <SidebarNav
            title="Diagnostic Systems"
            links={[
              { label: 'Vehicle Diagnostics', to: '/diagnostics' },
              { label: 'Mercedes-Benz Keys', to: '/mercedes-keys' },
              { label: 'All Services', to: '/services' },
              { label: 'Technical Resources', to: '/technical-resources' },
              { label: 'Maintenance Plans', to: '/subscriptions' },
            ]}
          />
        </div>

        <div className="lg:col-span-9 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            <div className="rounded-xl overflow-hidden border border-slate-200">
              <ResilientImage
                src={GENERATED_IMAGES.diagnostics}
                alt="OEM Vehicle Diagnostics and Xentry Telemetry"
              />
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
              <div>
                <h2 className="font-display text-xl font-bold text-[#0B2A4A]">
                  Factory-Level Diagnostics Across All Systems
                </h2>
                <p className="text-sm text-slate-600 mt-3 leading-relaxed">{page.body}</p>
              </div>
              <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap gap-3">
                <Link
                  to="/subscriptions"
                  className="px-4 py-2.5 rounded-lg bg-[#15803D] text-white text-xs font-semibold hover:bg-[#16A34A]"
                >
                  Subscribe From QR 100
                </Link>
                <Link
                  to="/contact?subject=Vehicle+Diagnostics+Booking"
                  className="px-4 py-2.5 rounded-lg border border-slate-300 text-[#0B2A4A] text-xs font-semibold hover:bg-slate-50"
                >
                  Book Diagnostic Session
                </Link>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {[
              {
                icon: Activity,
                title: 'Mercedes-Benz Xentry & Star Diagnosis',
                body: 'Full-chassis fault tracing, guided component tests, airmatic calibration, and live engine/transmission telemetry.',
              },
              {
                icon: Terminal,
                title: 'SCN Coding, Vediamo & DTS Monaco',
                body: 'Online/offline SCN coding, module retrofits, variant coding, and stabilized firmware flashing.',
              },
              {
                icon: Cpu,
                title: 'ECU, TCU & ISM Virginization',
                body: 'Used control unit resetting, ME9.7 / MED17 / CRD3 cloning, and 7G/9G-Tronic conductor plate programming.',
              },
              {
                icon: Database,
                title: 'BMW ISTA+ & International Multi-Brand',
                body: 'BMW E-Sys & ISTA+ diagnostics, Toyota/Lexus Techstream, and GCC/West Africa climate fault tuning.',
              },
            ].map((card) => (
              <div key={card.title} className="bg-white border border-slate-200 rounded-xl p-6">
                <card.icon className="w-5 h-5 text-[#15803D] mb-3" />
                <h3 className="text-base font-bold text-[#0B2A4A]">{card.title}</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{card.body}</p>
              </div>
            ))}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h3 className="text-lg font-bold text-[#0B2A4A] mb-4">
              Diagnostic &amp; Coding Packages (QAR)
            </h3>
            <div className="space-y-4">
              {diagServices.map((svc) => (
                <div
                  key={svc.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg border border-slate-200 bg-slate-50"
                >
                  <div>
                    <div className="font-bold text-[#0B2A4A]">{svc.title}</div>
                    <p className="text-xs text-slate-600 mt-1">{svc.description}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="text-lg font-bold font-mono-num text-[#0B2A4A]">
                      {formatQr(svc.priceQar)}
                    </div>
                    {svc.isProvisionalDemoPrice && (
                      <div className="text-[11px] text-slate-500">Provisional demo price</div>
                    )}
                    <Link
                      to={
                        svc.billingCadence === 'monthly_quarterly'
                          ? `/subscriptions?plan=${svc.id}`
                          : `/contact?subject=${encodeURIComponent(svc.title)}`
                      }
                      className="inline-block mt-2 px-4 py-2 rounded-lg bg-[#0B2A4A] text-white text-xs font-semibold hover:bg-[#15803D]"
                    >
                      {svc.billingCadence === 'monthly_quarterly' ? 'Subscribe' : 'Book Now'}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
