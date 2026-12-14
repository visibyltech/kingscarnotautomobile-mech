import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { CheckCircle2, MapPin, MessageCircle, Phone } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { buildTelHref, buildWhatsAppHref, useApp } from '../context/AppContext';
import { db } from '../firebase';

export const ContactPage: React.FC = () => {
  const { siteSettings, cmsPages, user } = useApp();
  const [searchParams] = useSearchParams();
  const page = cmsPages.contact_intro;

  const [name, setName] = useState(user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('Qatar');
  const [location, setLocation] = useState<'qatar' | 'nigeria' | 'general'>('qatar');
  const [subject, setSubject] = useState(searchParams.get('subject') || '');
  const [vehicleInfo, setVehicleInfo] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const { qatarLocation, nigeriaLocation } = siteSettings;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'enquiries'), {
        userId: user?.uid || null,
        name: name.trim().slice(0, 120),
        email: email.trim().slice(0, 200),
        phone: phone.trim().slice(0, 40),
        country: country.trim().slice(0, 80),
        location,
        subject: (subject.trim() || 'General Workshop Enquiry').slice(0, 180),
        vehicleInfo: vehicleInfo.trim().slice(0, 200),
        message: message.trim().slice(0, 3000),
        status: 'new',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSuccess(true);
      setMessage('');
      setVehicleInfo('');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to submit enquiry. Please check fields and retry.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        sectionLabel="Qatar & Nigeria Service Desks"
        title={page.title}
        subtitle={page.subtitle}
        breadcrumbCurrent="Contact Us"
      />

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 space-y-12">
        {/* Two Separate Location Blocks */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="text-xs font-semibold text-[#15803D] mb-1">
                {qatarLocation.country}
              </div>
              <h2 className="text-2xl font-bold text-[#0B2A4A]">{qatarLocation.label}</h2>
              <p className="text-sm text-slate-600 mt-2">{qatarLocation.address}</p>
              <div className="mt-4 space-y-1 text-sm text-slate-700">
                <div>
                  Telephone / WhatsApp:{' '}
                  <span className="font-mono-num font-bold text-[#0B2A4A]">
                    {qatarLocation.phone}
                  </span>
                </div>
                <div className="text-xs text-slate-500">{qatarLocation.hours}</div>
                {qatarLocation.notes && (
                  <p className="text-xs text-slate-500 pt-2">{qatarLocation.notes}</p>
                )}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={buildTelHref(qatarLocation.phone)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B2A4A] text-white text-xs font-semibold hover:bg-[#133C68] transition-colors"
              >
                <Phone className="w-4 h-4" />
                Call Qatar
              </a>
              <a
                href={buildWhatsAppHref(
                  qatarLocation.whatsapp || qatarLocation.phone,
                  'Hello KINGCARNOT AUTOMOBILE Qatar, I have an enquiry.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#15803D] text-white text-xs font-semibold hover:bg-[#16A34A] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp Qatar
              </a>
              <a
                href={qatarLocation.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 text-[#0B2A4A] text-xs font-semibold hover:bg-slate-50 transition-colors"
              >
                <MapPin className="w-4 h-4" />
                Google Maps Directions
              </a>
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="text-xs font-semibold text-[#15803D] mb-1">
                {nigeriaLocation.country}
              </div>
              <h2 className="text-2xl font-bold text-[#0B2A4A]">{nigeriaLocation.label}</h2>
              <p className="text-sm text-slate-600 mt-2">{nigeriaLocation.address}</p>
              <div className="mt-4 space-y-1 text-sm text-slate-700">
                <div>
                  Telephone / WhatsApp:{' '}
                  <span className="font-mono-num font-bold text-[#0B2A4A]">
                    {nigeriaLocation.phone}
                  </span>
                </div>
                <div className="text-xs text-slate-500">{nigeriaLocation.hours}</div>
                {nigeriaLocation.notes && (
                  <p className="text-xs text-slate-500 pt-2">{nigeriaLocation.notes}</p>
                )}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={buildTelHref(nigeriaLocation.phone)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B2A4A] text-white text-xs font-semibold hover:bg-[#133C68] transition-colors"
              >
                <Phone className="w-4 h-4" />
                Call Nigeria
              </a>
              <a
                href={buildWhatsAppHref(
                  nigeriaLocation.whatsapp || nigeriaLocation.phone,
                  'Hello KINGCARNOT AUTOMOBILE Nigeria, I have an enquiry.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#15803D] text-white text-xs font-semibold hover:bg-[#16A34A] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp Nigeria
              </a>
              <a
                href={nigeriaLocation.googleBusinessProfileUrl || nigeriaLocation.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 text-[#0B2A4A] text-xs font-semibold hover:bg-slate-50 transition-colors"
              >
                <MapPin className="w-4 h-4" />
                Directions &amp; Business Profile
              </a>
            </div>
          </section>
        </div>

        {/* Online Enquiry Form */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 max-w-3xl mx-auto">
          <h2 className="font-display text-2xl font-bold text-[#0B2A4A] mb-2">
            Send a Service or Diagnostic Enquiry
          </h2>
          <p className="text-sm text-slate-600 mb-6">{page.body}</p>

          {success ? (
            <div className="p-6 rounded-xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-[#15803D] mx-auto" />
              <div className="text-lg font-bold text-[#0B2A4A]">Enquiry Received</div>
              <p className="text-sm text-slate-600">
                Our engineering team has logged your request and will contact you shortly.
              </p>
              <button
                type="button"
                onClick={() => setSuccess(false)}
                className="px-5 py-2.5 rounded-lg bg-[#0B2A4A] text-white text-xs font-semibold"
              >
                Send Another Enquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                  <input
                    required
                    minLength={2}
                    maxLength={120}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                  <input
                    required
                    type="email"
                    maxLength={200}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Phone / WhatsApp</label>
                  <input
                    required
                    minLength={5}
                    maxLength={40}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+974 / +234 ..."
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Country</label>
                  <input
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Preferred Hub</label>
                  <select
                    value={location}
                    onChange={(e) => setLocation(e.target.value as 'qatar' | 'nigeria' | 'general')}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm bg-white"
                  >
                    <option value="qatar">Qatar Workshop</option>
                    <option value="nigeria">Nigeria Workshop</option>
                    <option value="general">General / Parts Shipping</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Subject</label>
                  <input
                    required
                    minLength={2}
                    maxLength={180}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Diagnostics, Mercedes Keys, Spare Parts..."
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Vehicle Make / Model / Year / VIN
                  </label>
                  <input
                    maxLength={200}
                    value={vehicleInfo}
                    onChange={(e) => setVehicleInfo(e.target.value)}
                    placeholder="e.g. 2019 Mercedes E300 W213"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Message / Fault Details</label>
                <textarea
                  required
                  minLength={5}
                  maxLength={3000}
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              {errorMsg && <p className="text-xs text-red-600">{errorMsg}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 rounded-lg bg-[#15803D] text-white text-sm font-bold hover:bg-[#16A34A] transition-colors disabled:opacity-60"
              >
                {submitting ? 'Submitting Enquiry...' : 'Submit Enquiry'}
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
};
