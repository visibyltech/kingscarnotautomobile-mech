import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  Cpu,
  KeyRound,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { ContactPickerModal } from '../components/ContactPickerModal';
import { ResilientImage } from '../components/ResilientImage';
import { buildTelHref, buildWhatsAppHref, formatQr, useApp } from '../context/AppContext';

export const HomePage: React.FC = () => {
  const { siteSettings, slides, services, spareParts, newsOffers, faqs } = useApp();
  const activeSlides = useMemo(() => slides.filter((s) => s.active), [slides]);
  const [slideIdx, setSlideIdx] = useState(0);
  const [contactModal, setContactModal] = useState<'whatsapp' | 'call' | null>(null);

  useEffect(() => {
    if (activeSlides.length <= 1) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % activeSlides.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [activeSlides.length]);

  const currentSlide = activeSlides[slideIdx % Math.max(activeSlides.length, 1)];
  const featuredServices = services.filter((s) => s.active).slice(0, 6);
  const subscriptionPlans = services
    .filter((s) => s.active && s.billingCadence === 'monthly_quarterly')
    .slice(0, 3);
  const featuredParts = spareParts.filter((p) => p.active).slice(0, 3);
  const latestItems = newsOffers.filter((n) => n.active).slice(0, 3);
  const previewFaqs = faqs.filter((f) => f.active).slice(0, 3);

  return (
    <div>
      {/* Hero Automatic Slideshow */}
      <section className="relative bg-[#06182C] text-white overflow-hidden">
        <div className="relative min-h-[540px] lg:h-[600px] w-full flex items-center">
          {activeSlides.map((slide, idx) => (
            <div
              key={slide.id}
              className={`absolute inset-0 transition-opacity duration-700 ${
                idx === slideIdx ? 'opacity-100 z-0' : 'opacity-0 pointer-events-none'
              }`}
            >
              <ResilientImage
                src={slide.imageUrl}
                alt={slide.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#06182C]/95 via-[#0B2A4A]/80 to-[#06182C]/35" />
            </div>
          ))}

          <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 w-full py-12 lg:py-16">
            <div className="max-w-2xl">
              <div className="text-xs font-semibold text-emerald-400 tracking-wide mb-3">
                {currentSlide?.category || 'Qatar & Nigeria Automotive Engineering'}
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-[46px] font-extrabold leading-[1.12] tracking-tight text-balance">
                {siteSettings.heroHeadline}
              </h1>

              <p className="text-slate-200 text-base sm:text-lg mt-4 leading-relaxed max-w-xl">
                {siteSettings.heroSubtext}
              </p>

              {/* Required 2 side-by-side buttons + 3rd button underneath */}
              <div className="mt-7 max-w-md space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setContactModal('whatsapp')}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-[#15803D] hover:bg-[#16A34A] text-white text-sm font-bold transition-colors whitespace-nowrap shadow-sm"
                  >
                    <MessageCircle className="w-4 h-4" />
                    WHATSAPP
                  </button>
                  <button
                    type="button"
                    onClick={() => setContactModal('call')}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-white hover:bg-slate-100 text-[#0B2A4A] text-sm font-bold transition-colors whitespace-nowrap shadow-sm"
                  >
                    <Phone className="w-4 h-4" />
                    CALL NOW
                  </button>
                </div>

                <Link
                  to="/subscriptions"
                  className="inline-flex items-center justify-center gap-2 w-full px-5 py-3.5 rounded-lg bg-[#0B2A4A] hover:bg-[#133C68] border border-emerald-400/50 text-white text-sm font-bold transition-colors text-center"
                >
                  <CalendarCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>SUBSCRIBE FOR MONTHLY CAR MAINTENANCE</span>
                </Link>
              </div>
            </div>

            {/* Slideshow Controls & Active Slide Caption */}
            {activeSlides.length > 1 && (
              <div className="mt-8 pt-5 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="text-xs text-slate-300">
                  <span className="font-semibold text-white">{currentSlide?.title}</span>
                  <span className="mx-2 text-slate-500">·</span>
                  <span>{currentSlide?.subtitle}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setSlideIdx((prev) => (prev - 1 + activeSlides.length) % activeSlides.length)
                    }
                    className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
                    aria-label="Previous slide"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <div className="flex items-center gap-1.5">
                    {activeSlides.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSlideIdx(idx)}
                        aria-label={`Go to slide ${idx + 1}: ${s.category}`}
                        className={`h-2 rounded-full transition-all ${
                          idx === slideIdx ? 'w-6 bg-emerald-400' : 'w-2 bg-white/40 hover:bg-white/70'
                        }`}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSlideIdx((prev) => (prev + 1) % activeSlides.length)}
                    className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
                    aria-label="Next slide"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Core Capabilities Strip */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Link
            to="/mercedes-keys"
            className="group flex items-start gap-3.5 p-3 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <div className="p-2.5 rounded-lg bg-emerald-50 text-[#15803D] shrink-0">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#0B2A4A] group-hover:text-[#15803D]">
                Mercedes-Benz Keys
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                FBS3/FBS4 smart keys, EIS/EZS &amp; ELV/ESL security engineering.
              </p>
            </div>
          </Link>

          <Link
            to="/diagnostics"
            className="group flex items-start gap-3.5 p-3 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <div className="p-2.5 rounded-lg bg-slate-100 text-[#0B2A4A] shrink-0">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#0B2A4A] group-hover:text-[#15803D]">
                OEM Diagnostics &amp; Coding
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Xentry, ISTA+, SCN coding, ECU repair &amp; module virginization.
              </p>
            </div>
          </Link>

          <Link
            to="/spare-parts"
            className="group flex items-start gap-3.5 p-3 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <div className="p-2.5 rounded-lg bg-emerald-50 text-[#15803D] shrink-0">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#0B2A4A] group-hover:text-[#15803D]">
                Genuine Spare Parts
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                VIN-matched OEM hardware, sensors, brakes &amp; control units.
              </p>
            </div>
          </Link>

          <Link
            to="/subscriptions"
            className="group flex items-start gap-3.5 p-3 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <div className="p-2.5 rounded-lg bg-slate-100 text-[#0B2A4A] shrink-0">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#0B2A4A] group-hover:text-[#15803D]">
                Scheduled QR Plans
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Monthly &amp; quarterly maintenance subscriptions from QR 100.
              </p>
            </div>
          </Link>
        </div>
      </section>

      {/* Featured Services & Transparent QAR Pricing */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <div className="text-xs font-semibold text-[#15803D] mb-1">
                Core Engineering &amp; Maintenance
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B2A4A] text-balance">
                Specialized Automotive Services
              </h2>
              <p className="text-sm text-slate-600 mt-2 max-w-2xl">
                Standardized Qatari Riyal (QAR) service rates across our Qatar and Nigeria technical bays.
              </p>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B2A4A] hover:text-[#15803D] whitespace-nowrap shrink-0"
            >
              View All Services
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredServices.map((svc) => (
              <article
                key={svc.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between hover:border-[#15803D]/50 transition-colors"
              >
                <div>
                  <div className="aspect-[16/9] bg-slate-100 overflow-hidden">
                    <ResilientImage src={svc.imageUrl} alt={svc.title} />
                  </div>
                  <div className="p-6">
                    <div className="text-xs text-slate-500 mb-2">
                      <span>{svc.category.replace('_', ' ')}</span>
                      <span className="mx-1.5">·</span>
                      <span>
                        {svc.billingCadence === 'monthly_quarterly'
                          ? 'Monthly / Quarterly Plan'
                          : 'Workshop Service'}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-[#0B2A4A] leading-snug">{svc.title}</h3>
                    <p className="text-sm text-slate-600 mt-2 line-clamp-3 leading-relaxed">
                      {svc.description}
                    </p>
                  </div>
                </div>
                <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-lg font-bold font-mono-num text-[#0B2A4A]">
                      {formatQr(svc.priceQar)}
                    </div>
                    {svc.isProvisionalDemoPrice && (
                      <div className="text-[11px] text-slate-500">Provisional demo price (QAR)</div>
                    )}
                  </div>
                  <Link
                    to={svc.billingCadence === 'monthly_quarterly' ? `/subscriptions?plan=${svc.id}` : '/contact'}
                    className="px-4 py-2 rounded-lg bg-[#0B2A4A] text-white text-xs font-semibold hover:bg-[#15803D] transition-colors whitespace-nowrap shrink-0"
                  >
                    {svc.billingCadence === 'monthly_quarterly' ? 'Subscribe' : 'Book Service'}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Monthly & Quarterly Subscription Highlight */}
      <section className="py-16 bg-[#0B2A4A] text-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <div className="text-xs font-semibold text-emerald-400 mb-1">
                Preventative Fleet &amp; Personal Vehicle Care
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-balance">
                Monthly &amp; Quarterly Maintenance Subscriptions
              </h2>
              <p className="text-sm text-slate-300 mt-2 max-w-2xl">
                Predictable vehicle maintenance billed in Qatari Riyal (QR). Select your preferred workshop in Qatar or Nigeria.
              </p>
            </div>
            <Link
              to="/subscriptions"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#15803D] hover:bg-[#16A34A] text-white text-sm font-bold transition-colors whitespace-nowrap shrink-0"
            >
              Configure Maintenance Plan
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {subscriptionPlans.map((plan) => (
              <div
                key={plan.id}
                className="bg-[#06182C] border border-slate-700/80 rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="text-xs text-emerald-400 font-medium mb-2">
                    Monthly or Quarterly Billing
                  </div>
                  <h3 className="text-lg font-bold text-white">{plan.title}</h3>
                  <div className="mt-4 flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold font-mono-num text-white">
                      {formatQr(plan.priceQar)}
                    </span>
                    <span className="text-xs text-slate-400">/ month</span>
                  </div>
                  {plan.isProvisionalDemoPrice && (
                    <div className="text-xs text-slate-400 mt-1">Provisional demo QAR pricing</div>
                  )}
                  <ul className="mt-5 space-y-2.5 text-sm text-slate-300">
                    {(plan.features || []).slice(0, 4).map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  to={`/subscriptions?plan=${plan.id}`}
                  className="mt-6 inline-flex items-center justify-center w-full px-4 py-2.5 rounded-lg bg-white text-[#0B2A4A] text-sm font-bold hover:bg-emerald-50 transition-colors"
                >
                  Select Plan
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dual Business Locations (Qatar & Nigeria) */}
      <section className="py-16 bg-white border-b border-slate-200">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="mb-10">
            <div className="text-xs font-semibold text-[#15803D] mb-1">
              International Service Network
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B2A4A]">
              Our Qatar &amp; Nigeria Workshops
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="border border-slate-200 rounded-xl p-6 sm:p-8 bg-slate-50 flex flex-col justify-between">
              <div>
                <div className="text-xs font-semibold text-[#15803D] mb-1">
                  {siteSettings.qatarLocation.country}
                </div>
                <h3 className="text-xl font-bold text-[#0B2A4A]">
                  {siteSettings.qatarLocation.label}
                </h3>
                <p className="text-sm text-slate-600 mt-2">{siteSettings.qatarLocation.address}</p>
                <div className="mt-4 space-y-1 text-sm text-slate-700">
                  <div>
                    Phone / WhatsApp:{' '}
                    <span className="font-mono-num font-semibold text-[#0B2A4A]">
                      {siteSettings.qatarLocation.phone}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500">{siteSettings.qatarLocation.hours}</div>
                </div>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={buildTelHref(siteSettings.qatarLocation.phone)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#0B2A4A] text-white text-xs font-semibold hover:bg-[#133C68] transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" />
                  Call Qatar
                </a>
                <a
                  href={buildWhatsAppHref(
                    siteSettings.qatarLocation.whatsapp || siteSettings.qatarLocation.phone
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#15803D] text-white text-xs font-semibold hover:bg-[#16A34A] transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  WhatsApp
                </a>
                <a
                  href={siteSettings.qatarLocation.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-[#0B2A4A] text-xs font-semibold hover:bg-slate-100 transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  Directions (Google Maps)
                </a>
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl p-6 sm:p-8 bg-slate-50 flex flex-col justify-between">
              <div>
                <div className="text-xs font-semibold text-[#15803D] mb-1">
                  {siteSettings.nigeriaLocation.country}
                </div>
                <h3 className="text-xl font-bold text-[#0B2A4A]">
                  {siteSettings.nigeriaLocation.label}
                </h3>
                <p className="text-sm text-slate-600 mt-2">{siteSettings.nigeriaLocation.address}</p>
                <div className="mt-4 space-y-1 text-sm text-slate-700">
                  <div>
                    Phone / WhatsApp:{' '}
                    <span className="font-mono-num font-semibold text-[#0B2A4A]">
                      {siteSettings.nigeriaLocation.phone}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500">{siteSettings.nigeriaLocation.hours}</div>
                </div>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={buildTelHref(siteSettings.nigeriaLocation.phone)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#0B2A4A] text-white text-xs font-semibold hover:bg-[#133C68] transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" />
                  Call Nigeria
                </a>
                <a
                  href={buildWhatsAppHref(
                    siteSettings.nigeriaLocation.whatsapp || siteSettings.nigeriaLocation.phone
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#15803D] text-white text-xs font-semibold hover:bg-[#16A34A] transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  WhatsApp
                </a>
                <a
                  href={
                    siteSettings.nigeriaLocation.googleBusinessProfileUrl ||
                    siteSettings.nigeriaLocation.mapsUrl
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-[#0B2A4A] text-xs font-semibold hover:bg-slate-100 transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  Directions &amp; Profile
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Spare Parts + News & FAQs */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-16">
          <div>
            <div className="flex items-end justify-between gap-4 mb-8">
              <div>
                <div className="text-xs font-semibold text-[#15803D] mb-1">OEM Hardware Inventory</div>
                <h2 className="font-display text-2xl font-bold text-[#0B2A4A]">
                  Featured Spare Parts
                </h2>
              </div>
              <Link
                to="/spare-parts"
                className="inline-flex items-center gap-1 text-sm font-semibold text-[#0B2A4A] hover:text-[#15803D]"
              >
                All Spare Parts <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredParts.map((part) => (
                <div
                  key={part.id}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                      <ResilientImage src={part.imageUrl} alt={part.name} />
                    </div>
                    <div className="p-5">
                      <div className="text-xs text-slate-500 font-mono-num">{part.partNumber}</div>
                      <h3 className="text-base font-bold text-[#0B2A4A] mt-1">{part.name}</h3>
                      <p className="text-xs text-slate-600 mt-1.5">{part.brandCompatibility}</p>
                    </div>
                  </div>
                  <div className="px-5 py-3.5 border-t border-slate-100 flex items-center justify-between">
                    <span className="font-mono-num font-bold text-[#0B2A4A]">
                      {formatQr(part.priceQar)}
                    </span>
                    <Link
                      to="/spare-parts"
                      className="text-xs font-semibold text-[#15803D] hover:underline"
                    >
                      Inquire Part →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-xl font-bold text-[#0B2A4A]">
                  News &amp; Special Offers
                </h2>
                <Link to="/news" className="text-xs font-semibold text-[#15803D] hover:underline">
                  All Updates →
                </Link>
              </div>
              <div className="space-y-4">
                {latestItems.map((item) => (
                  <Link
                    key={item.id}
                    to={item.kind === 'offer' ? '/special-offers' : '/news'}
                    className="block bg-white border border-slate-200 rounded-xl p-5 hover:border-[#15803D]/50 transition-colors"
                  >
                    <div className="text-xs text-slate-500 mb-1">
                      <span>{item.kind === 'offer' ? 'Special Offer' : 'News Update'}</span>
                      <span className="mx-1.5">·</span>
                      <span>{item.publishedAt}</span>
                    </div>
                    <h3 className="text-base font-bold text-[#0B2A4A]">{item.title}</h3>
                    <p className="text-sm text-slate-600 mt-1.5 line-clamp-2">{item.summary}</p>
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-xl font-bold text-[#0B2A4A]">
                  Technical &amp; Service FAQs
                </h2>
                <Link to="/faq" className="text-xs font-semibold text-[#15803D] hover:underline">
                  Full FAQ →
                </Link>
              </div>
              <div className="space-y-4">
                {previewFaqs.map((faq) => (
                  <div key={faq.id} className="bg-white border border-slate-200 rounded-xl p-5">
                    <h3 className="text-sm font-bold text-[#0B2A4A]">{faq.question}</h3>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <ContactPickerModal mode={contactModal} onClose={() => setContactModal(null)} />
    </div>
  );
};
