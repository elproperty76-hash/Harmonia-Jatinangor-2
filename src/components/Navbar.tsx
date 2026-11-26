import { useEffect, useState } from 'react';
import {
  Building2,
  CalendarCheck,
  Image as ImageIcon,
  Layers,
  MapPin,
  Menu,
  Moon,
  ShieldCheck,
  Sun,
  TrendingUp,
  X,
} from 'lucide-react';
import { buildWhatsappUrl } from '../data/harmoniaData';
import { WhatsAppIcon } from './Icons';

const NAV_LINKS = [
  {
    href: '#tentang',
    id: 'tentang',
    label: 'Tentang',
    desc: 'Profil & Keunggulan Tahap 2',
    Icon: Layers,
  },
  {
    href: '#unit-denah',
    id: 'unit-denah',
    label: 'Unit & Denah',
    desc: 'Tipe Blok A–H & Denah Lantai',
    Icon: Building2,
  },
  {
    href: '#galeri',
    id: 'galeri',
    label: 'Galeri',
    desc: 'Fasilitas Kawasan & Interior',
    Icon: ImageIcon,
  },
  {
    href: '#lokasi',
    id: 'lokasi',
    label: 'Lokasi',
    desc: 'Peta Interaktif & Akses Kampus',
    Icon: MapPin,
  },
  {
    href: '#legalitas',
    id: 'legalitas',
    label: 'Legalitas',
    desc: 'Kepemilikan SHM & PBG',
    Icon: ShieldCheck,
  },
  {
    href: '#estimasi-roi',
    id: 'estimasi-roi',
    label: 'Estimasi ROI',
    desc: 'Simulasi Keuntungan & BEP',
    Icon: TrendingUp,
  },
];

const CONSULT_WA_URL = buildWhatsappUrl(
  'Assalamualaikum Tim Harmonia Student House Jatinangor, saya ingin konsultasi mengenai Ekspansi Tahap 2.',
);

export function Navbar({
  activeSection,
  onBookingClick,
  theme,
  onToggleTheme,
}: {
  activeSection: string;
  onBookingClick: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const isDark = theme === 'dark';

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-sm border-b border-slate-200/80 dark:border-slate-800 transition-colors duration-200">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2 md:gap-6">
        <a
          href="#top"
          className="text-sm sm:text-lg font-bold tracking-tight text-[#1C2A44] dark:text-slate-100 whitespace-nowrap min-w-0 truncate focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1C2A44] dark:focus-visible:outline-[#F2BA36]"
        >
          Harmonia Jatinangor 2
        </a>

        <nav
          aria-label="Navigasi Utama"
          className="hidden md:flex items-center gap-4 lg:gap-6 text-sm font-medium text-slate-600 dark:text-slate-300"
        >
          {NAV_LINKS.filter((item) => item.id !== 'legalitas').map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.href}
                href={item.href}
                className={`hover:text-[#1C2A44] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                  isActive
                    ? 'text-[#1C2A44] dark:text-white font-semibold border-[#F2BA36]'
                    : 'border-transparent hover:border-[#F2BA36]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
            aria-pressed={isDark}
            title={isDark ? 'Ganti ke Mode Terang' : 'Ganti ke Mode Gelap'}
            className="inline-flex items-center justify-center w-10 h-10 min-h-[40px] min-w-[40px] text-[#1C2A44] dark:text-[#F2BA36] bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-lg transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C2A44] dark:focus-visible:outline-[#F2BA36]"
          >
            {isDark ? (
              <Sun className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          <a
            href={CONSULT_WA_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Hubungi WhatsApp"
            title="Hubungi via WhatsApp"
            className="inline-flex items-center justify-center w-10 h-10 min-h-[40px] min-w-[40px] text-[#15803D] dark:text-emerald-300 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/70 border border-emerald-200 dark:border-emerald-800 rounded-lg transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803D]"
          >
            <WhatsAppIcon className="w-5 h-5" />
          </a>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onBookingClick();
            }}
            className="px-2.5 py-2 sm:px-4 sm:py-2.5 min-h-[40px] text-xs sm:text-sm font-semibold text-[#1C2A44] bg-[#F2BA36] hover:bg-[#e5ad27] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C2A44] dark:focus-visible:outline-[#F2BA36]"
          >
            Booking Unit
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden min-w-[40px] min-h-[40px] flex items-center justify-center text-[#1C2A44] dark:text-slate-100 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Navigasi Mobile"
          className="md:hidden bg-white dark:bg-[#0F172A] border-t border-slate-200 dark:border-slate-800 px-4 py-3 space-y-1.5 shadow-lg max-h-[75vh] overflow-y-auto"
        >
          {NAV_LINKS.map(({ href, id, label, desc, Icon }) => (
            <a
              key={href}
              href={href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 min-h-[48px] rounded-xl transition-colors ${
                activeSection === id
                  ? 'bg-[#1C2A44]/5 dark:bg-slate-800 border border-[#1C2A44]/15 dark:border-slate-700 text-[#1C2A44] dark:text-white'
                  : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 text-[#1C2A44] dark:text-slate-100'
              }`}
            >
              <span className="w-9 h-9 rounded-lg bg-[#FAFAFA] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4 text-[#1C2A44] dark:text-[#F2BA36]" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-bold leading-tight">{label}</span>
                <span className="block text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {desc}
                </span>
              </span>
            </a>
          ))}

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <a
              href={CONSULT_WA_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 min-h-[46px] bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-bold rounded-xl"
            >
              <WhatsAppIcon className="w-5 h-5" />
              <span>Chat WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onBookingClick();
              }}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 min-h-[46px] bg-[#1C2A44] dark:bg-[#F2BA36] text-white dark:text-[#1C2A44] text-sm font-bold rounded-xl cursor-pointer"
            >
              <CalendarCheck
                className="w-4 h-4 text-[#F2BA36] dark:text-[#1C2A44]"
                aria-hidden="true"
              />
              <span>Cek Ketersediaan & Booking Unit</span>
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}

const MOBILE_QUICK_ITEMS = [
  { href: '#unit-denah', id: 'unit-denah', label: 'Unit', Icon: Building2 },
  { href: '#galeri', id: 'galeri', label: 'Galeri', Icon: ImageIcon },
  { href: '#lokasi', id: 'lokasi', label: 'Lokasi', Icon: MapPin },
  { href: '#estimasi-roi', id: 'estimasi-roi', label: 'ROI', Icon: TrendingUp },
];

export function MobileQuickNav({
  activeSection,
  onBookingClick,
}: {
  activeSection: string;
  onBookingClick: () => void;
}) {
  const isBookingActive = activeSection === 'booking';

  return (
    <nav
      aria-label="Navigasi Cepat Smartphone"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 shadow-[0_-4px_16px_rgba(15,23,42,0.06)] dark:shadow-[0_-4px_16px_rgba(0,0,0,0.45)] px-2 py-1.5"
    >
      <div className="grid grid-cols-5 items-center gap-1 max-w-md mx-auto">
        {MOBILE_QUICK_ITEMS.map(({ href, id, label, Icon }) => {
          const isActive = activeSection === id;
          return (
            <a
              key={href}
              href={href}
              className={`flex flex-col items-center justify-center min-h-[48px] rounded-lg px-1 py-1 text-[11px] font-semibold transition-colors ${
                isActive
                  ? 'text-[#1C2A44] dark:text-[#F2BA36] bg-[#F2BA36]/20 dark:bg-[#F2BA36]/15'
                  : 'text-slate-600 dark:text-slate-300 hover:text-[#1C2A44] dark:hover:text-white'
              }`}
            >
              <Icon
                className={`w-4 h-4 mb-0.5 ${
                  isActive
                    ? 'text-[#1C2A44] dark:text-[#F2BA36]'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
                aria-hidden="true"
              />
              <span>{label}</span>
            </a>
          );
        })}

        <button
          type="button"
          onClick={onBookingClick}
          className={`flex flex-col items-center justify-center min-h-[48px] rounded-lg px-1 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
            isBookingActive
              ? 'bg-[#F2BA36] text-[#1C2A44]'
              : 'bg-[#1C2A44] dark:bg-slate-800 text-white hover:bg-[#142035] dark:hover:bg-slate-700'
          }`}
        >
          <CalendarCheck
            className={`w-4 h-4 mb-0.5 ${isBookingActive ? 'text-[#1C2A44]' : 'text-[#F2BA36]'}`}
            aria-hidden="true"
          />
          <span>Booking</span>
        </button>
      </div>
    </nav>
  );
}
