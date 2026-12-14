import React, { useMemo, useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { CheckCircle2, Search, X } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { ResilientImage } from '../components/ResilientImage';
import { SidebarNav } from '../components/SidebarNav';
import { formatQr, useApp } from '../context/AppContext';
import { db } from '../firebase';
import type { SparePart } from '../types';

export const SparePartsPage: React.FC = () => {
  const { spareParts, cmsPages, user } = useApp();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [enquiryPart, setEnquiryPart] = useState<SparePart | null>(null);

  const [name, setName] = useState(user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [vin, setVin] = useState('');
  const [location, setLocation] = useState<'qatar' | 'nigeria'>('qatar');
  const [submitting, setSubmitting] = useState(false);
  const [submittedOk, setSubmittedOk] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const page = cmsPages.spare_parts_intro;
  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    spareParts.filter((p) => p.active).forEach((p) => set.add(p.category));
    return Array.from(set);
  }, [spareParts]);

  const filtered = spareParts
    .filter((p) => p.active)
    .filter((p) => selectedCategory === 'All' || p.category === selectedCategory)
    .filter(
      (p) =>
        !searchTerm.trim() ||
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.partNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.brandCompatibility.toLowerCase().includes(searchTerm.toLowerCase())
    );

  const handleSubmitPartEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!enquiryPart) return;
    setErrorMsg('');
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'enquiries'), {
        userId: user?.uid || null,
        name: name.trim().slice(0, 120),
        email: email.trim().slice(0, 200),
        phone: phone.trim().slice(0, 40),
        country: location === 'qatar' ? 'Qatar' : 'Nigeria',
        location,
        subject: `Spare Part Request: ${enquiryPart.name} (${enquiryPart.partNumber})`.slice(0, 180),
        vehicleInfo: vin.trim().slice(0, 200),
        message: `Part enquiry for ${enquiryPart.name} (Part #${enquiryPart.partNumber}, listed at ${formatQr(enquiryPart.priceQar)}). VIN/Chassis: ${vin || 'To be confirmed'}.`,
        status: 'new',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSubmittedOk(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not send spare part request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        sectionLabel="OEM Spare Parts Inventory"
        title={page.title}
        subtitle={page.subtitle}
        breadcrumbCurrent="Spare Parts"
      />

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-3">
          <SidebarNav
            title="Parts & Hardware"
            links={[
              { label: 'All Spare Parts', to: '/spare-parts' },
              { label: 'Mercedes-Benz Keys & EIS', to: '/mercedes-keys' },
              { label: 'Vehicle Diagnostics', to: '/diagnostics' },
              { label: 'Technical Resources', to: '/technical-resources' },
              { label: 'Contact Parts Desk', to: '/contact' },
            ]}
          />
        </div>

        <div className="lg:col-span-9 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-[#0B2A4A] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="relative w-full md:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search part # or model..."
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#15803D]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((part) => (
              <article
                key={part.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                    <ResilientImage src={part.imageUrl} alt={part.name} />
                  </div>
                  <div className="p-5">
                    <div className="text-xs text-slate-500 font-mono-num">
                      {part.partNumber} · {part.inStock ? 'In Stock' : 'Special Order'}
                    </div>
                    <h2 className="text-base font-bold text-[#0B2A4A] mt-1">{part.name}</h2>
                    <p className="text-xs font-medium text-[#15803D] mt-1">
                      {part.brandCompatibility}
                    </p>
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed">{part.description}</p>
                  </div>
                </div>
                <div className="px-5 py-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="font-mono-num font-bold text-[#0B2A4A]">
                    {formatQr(part.priceQar)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setEnquiryPart(part);
                      setSubmittedOk(false);
                      setErrorMsg('');
                    }}
                    className="px-3.5 py-2 rounded-lg bg-[#0B2A4A] text-white text-xs font-semibold hover:bg-[#15803D] transition-colors whitespace-nowrap"
                  >
                    Order / Request VIN Fit
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>

      {enquiryPart && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h3 className="text-lg font-bold text-[#0B2A4A]">Request Spare Part</h3>
                <p className="text-xs text-slate-600 mt-1">
                  {enquiryPart.name} · {formatQr(enquiryPart.priceQar)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEnquiryPart(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {submittedOk ? (
              <div className="py-6 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-[#15803D] mx-auto" />
                <div className="text-base font-bold text-[#0B2A4A]">Parts Enquiry Submitted</div>
                <p className="text-sm text-slate-600">
                  Our parts desk will verify VIN compatibility and confirm availability shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setEnquiryPart(null)}
                  className="px-5 py-2.5 rounded-lg bg-[#0B2A4A] text-white text-sm font-semibold"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitPartEnquiry} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Phone / WhatsApp</label>
                    <input
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Workshop Hub</label>
                    <select
                      value={location}
                      onChange={(e) => setLocation(e.target.value as 'qatar' | 'nigeria')}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                    >
                      <option value="qatar">Qatar Workshop</option>
                      <option value="nigeria">Nigeria Workshop</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">17-Digit VIN / Chassis</label>
                    <input
                      value={vin}
                      onChange={(e) => setVin(e.target.value)}
                      placeholder="Optional but recommended"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono-num"
                    />
                  </div>
                </div>
                {errorMsg && <p className="text-xs text-red-600">{errorMsg}</p>}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 rounded-lg bg-[#15803D] text-white text-sm font-semibold hover:bg-[#16A34A] disabled:opacity-60"
                >
                  {submitting ? 'Sending Request...' : 'Submit Spare Part Enquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
