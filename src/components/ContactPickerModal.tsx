import React from 'react';
import { MapPin, MessageCircle, Phone, X } from 'lucide-react';
import { buildTelHref, buildWhatsAppHref, useApp } from '../context/AppContext';

interface ContactPickerModalProps {
  mode: 'whatsapp' | 'call' | null;
  onClose: () => void;
}

export const ContactPickerModal: React.FC<ContactPickerModalProps> = ({ mode, onClose }) => {
  const { siteSettings } = useApp();

  if (!mode) return null;

  const isWhatsApp = mode === 'whatsapp';
  const qatar = siteSettings.qatarLocation;
  const nigeria = siteSettings.nigeriaLocation;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-picker-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <h2 id="contact-picker-title" className="text-xl font-bold text-[#0B2A4A]">
              {isWhatsApp ? 'Message Us on WhatsApp' : 'Call KINGCARNOT AUTOMOBILE'}
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Select our Qatar or Nigeria service desk to connect directly.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            aria-label="Close contact selector"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="border border-slate-200 rounded-lg p-4 bg-slate-50 flex flex-col justify-between">
            <div>
              <div className="text-xs font-semibold text-[#15803D] mb-1">Qatar Workshop</div>
              <div className="text-base font-bold text-[#0B2A4A]">{qatar.label}</div>
              <div className="text-sm font-mono-num text-slate-700 mt-1">{qatar.phone}</div>
              <div className="text-xs text-slate-500 mt-2">{qatar.hours}</div>
            </div>
            <div className="mt-4 flex flex-col gap-2">
              <a
                href={
                  isWhatsApp
                    ? buildWhatsAppHref(
                        qatar.whatsapp || qatar.phone,
                        'Hello KINGCARNOT AUTOMOBILE Qatar, I would like automotive assistance.'
                      )
                    : buildTelHref(qatar.phone)
                }
                target={isWhatsApp ? '_blank' : undefined}
                rel={isWhatsApp ? 'noopener noreferrer' : undefined}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#15803D] text-white text-sm font-semibold hover:bg-[#166534] transition-colors whitespace-nowrap"
              >
                {isWhatsApp ? <MessageCircle className="w-4 h-4" /> : <Phone className="w-4 h-4" />}
                {isWhatsApp ? 'WhatsApp Qatar' : 'Call Qatar'}
              </a>
              <a
                href={qatar.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium text-[#0B2A4A] hover:bg-white transition-colors"
              >
                <MapPin className="w-3.5 h-3.5" />
                Google Maps Directions
              </a>
            </div>
          </div>

          <div className="border border-slate-200 rounded-lg p-4 bg-slate-50 flex flex-col justify-between">
            <div>
              <div className="text-xs font-semibold text-[#15803D] mb-1">Nigeria Workshop</div>
              <div className="text-base font-bold text-[#0B2A4A]">{nigeria.label}</div>
              <div className="text-sm font-mono-num text-slate-700 mt-1">{nigeria.phone}</div>
              <div className="text-xs text-slate-500 mt-2">{nigeria.hours}</div>
            </div>
            <div className="mt-4 flex flex-col gap-2">
              <a
                href={
                  isWhatsApp
                    ? buildWhatsAppHref(
                        nigeria.whatsapp || nigeria.phone,
                        'Hello KINGCARNOT AUTOMOBILE Nigeria, I would like automotive assistance.'
                      )
                    : buildTelHref(nigeria.phone)
                }
                target={isWhatsApp ? '_blank' : undefined}
                rel={isWhatsApp ? 'noopener noreferrer' : undefined}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B2A4A] text-white text-sm font-semibold hover:bg-[#133C68] transition-colors whitespace-nowrap"
              >
                {isWhatsApp ? <MessageCircle className="w-4 h-4" /> : <Phone className="w-4 h-4" />}
                {isWhatsApp ? 'WhatsApp Nigeria' : 'Call Nigeria'}
              </a>
              <a
                href={nigeria.googleBusinessProfileUrl || nigeria.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium text-[#0B2A4A] hover:bg-white transition-colors"
              >
                <MapPin className="w-3.5 h-3.5" />
                Location Profile
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
