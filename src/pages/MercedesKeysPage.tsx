import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, KeyRound, Lock, ShieldAlert, Wrench } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { ResilientImage } from '../components/ResilientImage';
import { SidebarNav } from '../components/SidebarNav';
import { formatQr, useApp } from '../context/AppContext';
import { GENERATED_IMAGES } from '../data/defaultData';

export const MercedesKeysPage: React.FC = () => {
  const { cmsPages, services } = useApp();
  const page = cmsPages.mercedes_keys_intro;
  const keyServices = services.filter((s) => s.active && s.category === 'mercedes_keys');

  return (
    <div>
      <PageHeader
        sectionLabel="Mercedes-Benz Electronic Security"
        title={page.title}
        subtitle={page.subtitle}
        breadcrumbCurrent="Mercedes-Benz Keys"
      />

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-3">
          <SidebarNav
            title="Mercedes-Benz Lab"
            links={[
              { label: 'Mercedes-Benz Keys', to: '/mercedes-keys' },
              { label: 'Vehicle Diagnostics', to: '/diagnostics' },
              { label: 'Spare Parts & Modules', to: '/spare-parts' },
              { label: 'Technical Resources', to: '/technical-resources' },
              { label: 'Book Key Service', to: '/contact' },
            ]}
          />
        </div>

        <div className="lg:col-span-9 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            <div className="rounded-xl overflow-hidden border border-slate-200">
              <ResilientImage
                src={GENERATED_IMAGES.mercedesKeys}
                alt="Mercedes-Benz Smart Keys, EIS and Key Programmer"
              />
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
              <div>
                <h2 className="font-display text-xl font-bold text-[#0B2A4A]">
                  Complete Drive Authorization Support
                </h2>
                <p className="text-sm text-slate-600 mt-3 leading-relaxed">{page.body}</p>
              </div>
              <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap gap-3">
                <Link
                  to="/contact?subject=Mercedes-Benz+Key+Service"
                  className="px-4 py-2.5 rounded-lg bg-[#15803D] text-white text-xs font-semibold hover:bg-[#16A34A]"
                >
                  Book Key Programming
                </Link>
                <Link
                  to="/technical-resources"
                  className="px-4 py-2.5 rounded-lg border border-slate-300 text-[#0B2A4A] text-xs font-semibold hover:bg-slate-50"
                >
                  FBS3/FBS4 Guide
                </Link>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {[
              {
                icon: KeyRound,
                title: 'Smart Keys & All-Keys-Lost',
                body: 'Replacement infrared and Keyless-Go RF smart keys, PCB micro-soldering, and all-keys-lost password extraction for FBS3 and FBS4 platforms.',
              },
              {
                icon: Lock,
                title: 'EIS / EZS Electronic Ignition Switch',
                body: 'Bench diagnosis, MCU EEPROM/flash recovery, cloning, and replacement ignition switches for W204, W207, W212, W164, W221, and Sprinter.',
              },
              {
                icon: ShieldAlert,
                title: 'ELV / ESL Steering Lock Solutions',
                body: 'Immediate resolution when steering fails to unlock and ignition stays dark—motor replacement, NEC reset, or OEM-grade ESL emulator setup.',
              },
              {
                icon: Wrench,
                title: 'Drive Authorization & Anti-Theft',
                body: 'Virginization and personalization of replacement ECU, 7G-Tronic TCU, ISM selector modules, and NTG COMAND anti-theft activation.',
              },
            ].map((item) => (
              <div key={item.title} className="bg-white border border-slate-200 rounded-xl p-6">
                <item.icon className="w-5 h-5 text-[#15803D] mb-3" />
                <h3 className="text-base font-bold text-[#0B2A4A]">{item.title}</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h3 className="text-lg font-bold text-[#0B2A4A] mb-4">
              Mercedes-Benz Key &amp; Security Rates (QAR)
            </h3>
            <div className="space-y-4">
              {keyServices.map((svc) => (
                <div
                  key={svc.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg border border-slate-200 bg-slate-50"
                >
                  <div>
                    <div className="font-bold text-[#0B2A4A]">{svc.title}</div>
                    <p className="text-xs text-slate-600 mt-1">{svc.description}</p>
                    <div className="flex flex-wrap gap-3 mt-2">
                      {(svc.features || []).map((f) => (
                        <span key={f} className="inline-flex items-center gap-1 text-xs text-slate-700">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" /> {f}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="text-lg font-bold font-mono-num text-[#0B2A4A]">
                      {formatQr(svc.priceQar)}
                    </div>
                    {svc.isProvisionalDemoPrice && (
                      <div className="text-[11px] text-slate-500">Provisional demo price</div>
                    )}
                    <Link
                      to={`/contact?subject=${encodeURIComponent(svc.title)}`}
                      className="inline-block mt-2 px-4 py-2 rounded-lg bg-[#0B2A4A] text-white text-xs font-semibold hover:bg-[#15803D]"
                    >
                      Request Service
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
