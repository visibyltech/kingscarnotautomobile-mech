import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, MessageCircle, Phone } from 'lucide-react';
import { buildTelHref, buildWhatsAppHref, useApp } from '../context/AppContext';
import { BRAND_LOGO_URL } from '../data/defaultData';

export const Footer: React.FC = () => {
  const { siteSettings, isAdmin } = useApp();
  const { qatarLocation, nigeriaLocation } = siteSettings;

  return (
    <footer className="bg-[#06182C] text-slate-300 border-t border-slate-800">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <Link to="/" className="inline-flex items-center gap-2.5 mb-4">
              <img
                src={BRAND_LOGO_URL}
                alt="KINGCARNOT AUTOMOBILE"
                className="h-10 w-auto rounded bg-white p-1"
              />
              <span className="font-display font-bold text-white text-base tracking-tight">
                KINGCARNOT AUTOMOBILE
              </span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed mb-4">
              International automotive diagnostics, Mercedes-Benz key engineering, genuine OEM spare parts, and scheduled maintenance across Qatar and Nigeria.
            </p>
            <div className="text-xs text-slate-400">
              Pricing standardized in Qatari Riyal (QAR / QR)
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Services &amp; Solutions</h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/services" className="hover:text-emerald-400 transition-colors">All Automotive Services</Link></li>
              <li><Link to="/spare-parts" className="hover:text-emerald-400 transition-colors">Genuine Spare Parts</Link></li>
              <li><Link to="/mercedes-keys" className="hover:text-emerald-400 transition-colors">Mercedes-Benz Keys &amp; EIS/ELV</Link></li>
              <li><Link to="/diagnostics" className="hover:text-emerald-400 transition-colors">Vehicle Diagnostics &amp; Coding</Link></li>
              <li><Link to="/subscriptions" className="hover:text-emerald-400 transition-colors">Monthly &amp; Quarterly Plans</Link></li>
              <li><Link to="/special-offers" className="hover:text-emerald-400 transition-colors">Special Offers</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Company &amp; Resources</h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/about" className="hover:text-emerald-400 transition-colors">About Us</Link></li>
              <li><Link to="/technical-resources" className="hover:text-emerald-400 transition-colors">Technical Resources &amp; Downloads</Link></li>
              <li><Link to="/news" className="hover:text-emerald-400 transition-colors">News and Updates</Link></li>
              <li><Link to="/media-centre" className="hover:text-emerald-400 transition-colors">Media Centre</Link></li>
              <li><Link to="/faq" className="hover:text-emerald-400 transition-colors">FAQ</Link></li>
              <li><Link to="/contact" className="hover:text-emerald-400 transition-colors">Contact Us</Link></li>
              <li><Link to="/portal" className="hover:text-emerald-400 transition-colors">Customer Portal</Link></li>
              {isAdmin && <li><Link to="/admin" className="hover:text-emerald-400 transition-colors">Admin Dashboard</Link></li>}
            </ul>
          </div>

          <div className="space-y-5">
            <h3 className="text-sm font-semibold text-white">Direct Workshop Contacts</h3>

            <div className="border border-slate-800 rounded-lg p-3.5 bg-[#0B2A4A]/50">
              <div className="text-xs font-semibold text-emerald-400 mb-1">{qatarLocation.label}</div>
              <div className="text-sm font-mono-num text-white">{qatarLocation.phone}</div>
              <div className="text-xs text-slate-400 mt-1">{qatarLocation.address}</div>
              <div className="flex flex-wrap gap-3 mt-2.5 text-xs">
                <a href={buildTelHref(qatarLocation.phone)} className="inline-flex items-center gap-1 text-slate-200 hover:text-emerald-400">
                  <Phone className="w-3.5 h-3.5" /> Call
                </a>
                <a
                  href={buildWhatsAppHref(qatarLocation.whatsapp || qatarLocation.phone)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-slate-200 hover:text-emerald-400"
                >
                  <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                </a>
                <a
                  href={qatarLocation.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-slate-200 hover:text-emerald-400"
                >
                  <MapPin className="w-3.5 h-3.5" /> Directions
                </a>
              </div>
            </div>

            <div className="border border-slate-800 rounded-lg p-3.5 bg-[#0B2A4A]/50">
              <div className="text-xs font-semibold text-emerald-400 mb-1">{nigeriaLocation.label}</div>
              <div className="text-sm font-mono-num text-white">{nigeriaLocation.phone}</div>
              {nigeriaLocation.address?.trim() && <div className="text-xs text-slate-400 mt-1">{nigeriaLocation.address}</div>}
              <div className="flex flex-wrap gap-3 mt-2.5 text-xs">
                <a href={buildTelHref(nigeriaLocation.phone)} className="inline-flex items-center gap-1 text-slate-200 hover:text-emerald-400">
                  <Phone className="w-3.5 h-3.5" /> Call
                </a>
                <a
                  href={buildWhatsAppHref(nigeriaLocation.whatsapp || nigeriaLocation.phone)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-slate-200 hover:text-emerald-400"
                >
                  <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                </a>
                <a
                  href={nigeriaLocation.googleBusinessProfileUrl || nigeriaLocation.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-slate-200 hover:text-emerald-400"
                >
                  <MapPin className="w-3.5 h-3.5" /> Google Profile & Directions
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>© {new Date().getFullYear()} KINGCARNOT AUTOMOBILE. All rights reserved.</div>
          <div>Qatar &amp; Nigeria Automotive Engineering Operations</div>
        </div>
      </div>
    </footer>
  );
};
