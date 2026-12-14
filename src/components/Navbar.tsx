import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, ShieldCheck, User, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BRAND_LOGO_URL } from '../data/defaultData';

interface DropdownItem {
  label: string;
  to: string;
}

const SERVICES_DROPDOWN: DropdownItem[] = [
  { label: 'All Services', to: '/services' },
  { label: 'Mercedes-Benz Keys', to: '/mercedes-keys' },
  { label: 'Vehicle Diagnostics', to: '/diagnostics' },
  { label: 'Monthly Maintenance', to: '/subscriptions' },
];

const RESOURCES_DROPDOWN: DropdownItem[] = [
  { label: 'Technical Resources & Downloads', to: '/technical-resources' },
  { label: 'News & Updates', to: '/news' },
  { label: 'Media Centre', to: '/media-centre' },
  { label: 'Special Offers', to: '/special-offers' },
  { label: 'FAQ', to: '/faq' },
];

const ALL_MOBILE_LINKS: DropdownItem[] = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Spare Parts', to: '/spare-parts' },
  { label: 'Mercedes-Benz Keys', to: '/mercedes-keys' },
  { label: 'Vehicle Diagnostics', to: '/diagnostics' },
  { label: 'Technical Resources & Downloads', to: '/technical-resources' },
  { label: 'News and Updates', to: '/news' },
  { label: 'Media Centre', to: '/media-centre' },
  { label: 'FAQ', to: '/faq' },
  { label: 'Special Offers', to: '/special-offers' },
  { label: 'Contact Us', to: '/contact' },
  { label: 'Maintenance Subscriptions', to: '/subscriptions' },
];

export const Navbar: React.FC = () => {
  const { pathname } = useLocation();
  const { user, isAdmin } = useApp();
  const [openDropdown, setOpenDropdown] = useState<'services' | 'resources' | 'account' | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setOpenDropdown(null);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const isServicesActive = ['/services', '/mercedes-keys', '/diagnostics', '/subscriptions'].includes(pathname);
  const isResourcesActive = [
    '/technical-resources',
    '/news',
    '/media-centre',
    '/special-offers',
    '/faq',
  ].includes(pathname);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Title (Single-line logo + wordmark) */}
        <Link
          to="/"
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#15803D] rounded"
        >
          <img
            src={BRAND_LOGO_URL}
            alt="KINGCARNOT AUTOMOBILE logo"
            className="h-9 w-auto object-contain rounded"
          />
          <span className="font-display font-extrabold text-base tracking-tight text-[#0B2A4A]">
            KINGCARNOT <span className="text-[#15803D]">AUTOMOBILE</span>
          </span>
        </Link>

        {/* Zone 2: Clean Single-Line Nav Links with Dropdown Menus */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-700">
          <Link
            to="/"
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              pathname === '/'
                ? 'border-[#15803D] text-[#0B2A4A] font-semibold'
                : 'border-transparent hover:text-[#0B2A4A]'
            }`}
          >
            Home
          </Link>

          <Link
            to="/about"
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              pathname === '/about'
                ? 'border-[#15803D] text-[#0B2A4A] font-semibold'
                : 'border-transparent hover:text-[#0B2A4A]'
            }`}
          >
            About Us
          </Link>

          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenDropdown(openDropdown === 'services' ? null : 'services')}
              className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                isServicesActive
                  ? 'border-[#15803D] text-[#0B2A4A] font-semibold'
                  : 'border-transparent hover:text-[#0B2A4A]'
              }`}
              aria-expanded={openDropdown === 'services'}
            >
              Services
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            {openDropdown === 'services' && (
              <div className="absolute left-0 top-full mt-2 w-60 bg-white border border-slate-200 rounded-lg shadow-lg py-1.5 z-50">
                {SERVICES_DROPDOWN.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`block px-4 py-2.5 text-sm transition-colors ${
                      pathname === item.to
                        ? 'bg-emerald-50 text-[#15803D] font-semibold'
                        : 'text-slate-700 hover:bg-slate-50 hover:text-[#0B2A4A]'
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link
            to="/spare-parts"
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              pathname === '/spare-parts'
                ? 'border-[#15803D] text-[#0B2A4A] font-semibold'
                : 'border-transparent hover:text-[#0B2A4A]'
            }`}
          >
            Spare Parts
          </Link>

          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenDropdown(openDropdown === 'resources' ? null : 'resources')}
              className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                isResourcesActive
                  ? 'border-[#15803D] text-[#0B2A4A] font-semibold'
                  : 'border-transparent hover:text-[#0B2A4A]'
              }`}
              aria-expanded={openDropdown === 'resources'}
            >
              Resources
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            {openDropdown === 'resources' && (
              <div className="absolute left-0 top-full mt-2 w-68 bg-white border border-slate-200 rounded-lg shadow-lg py-1.5 z-50">
                {RESOURCES_DROPDOWN.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`block px-4 py-2.5 text-sm transition-colors ${
                      pathname === item.to
                        ? 'bg-emerald-50 text-[#15803D] font-semibold'
                        : 'text-slate-700 hover:bg-slate-50 hover:text-[#0B2A4A]'
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link
            to="/contact"
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              pathname === '/contact'
                ? 'border-[#15803D] text-[#0B2A4A] font-semibold'
                : 'border-transparent hover:text-[#0B2A4A]'
            }`}
          >
            Contact Us
          </Link>
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="relative hidden lg:block">
            <button
              type="button"
              onClick={() => setOpenDropdown(openDropdown === 'account' ? null : 'account')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0B2A4A] text-white text-xs font-semibold hover:bg-[#133C68] transition-colors whitespace-nowrap shrink-0"
            >
              {isAdmin ? <ShieldCheck className="w-4 h-4 text-emerald-400" /> : <User className="w-4 h-4" />}
              {user ? (isAdmin ? 'Admin & Portal' : 'Customer Portal') : 'Client Portal'}
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            {openDropdown === 'account' && (
              <div className="absolute right-0 top-full mt-2 w-56 bg-white border border-slate-200 rounded-lg shadow-lg py-1.5 z-50">
                <Link
                  to="/subscriptions"
                  className="block px-4 py-2.5 text-sm font-semibold text-[#15803D] hover:bg-emerald-50"
                >
                  Subscribe Maintenance
                </Link>
                <Link
                  to="/portal"
                  className="block px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 hover:text-[#0B2A4A]"
                >
                  Customer Portal
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="block px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 hover:text-[#0B2A4A] border-t border-slate-100"
                  >
                    Admin Dashboard
                  </Link>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded-lg border border-slate-200 text-[#0B2A4A] hover:bg-slate-50"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white max-h-[80vh] overflow-y-auto px-4 py-4">
          <div className="grid grid-cols-1 gap-1">
            {ALL_MOBILE_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`px-3 py-2.5 rounded-lg text-sm font-medium ${
                  pathname === item.to
                    ? 'bg-emerald-50 text-[#15803D] font-semibold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-slate-200 flex flex-col gap-2">
            <Link
              to="/portal"
              className="px-4 py-2.5 rounded-lg bg-[#0B2A4A] text-white text-sm font-semibold text-center"
            >
              Customer Portal
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                className="px-4 py-2.5 rounded-lg border border-slate-300 text-[#0B2A4A] text-sm font-semibold text-center"
              >
                Admin Dashboard
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
