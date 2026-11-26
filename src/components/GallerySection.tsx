import { useState } from 'react';
import { Bus, Camera, Maximize2, Shield, Trees } from 'lucide-react';
import { GALLERY_ITEMS, SITEPLAN_DATA } from '../data/harmoniaData';

const GALLERY_TABS = [
  { id: 'all', label: 'Semua Galeri' },
  { id: 'kawasan', label: 'Kawasan & Gerbang' },
  { id: 'ruko', label: 'Ruko & Area Masjid' },
  { id: 'interior', label: 'Interior & Kamar' },
] as const;

const FACILITY_ICONS = [Bus, Trees, Camera, Shield];

export function GallerySection({
  onOpenLightboxByIndex,
}: {
  onOpenLightboxByIndex: (index: number) => void;
}) {
  const [activeCategory, setActiveCategory] = useState<'all' | 'kawasan' | 'ruko' | 'interior'>(
    'all',
  );

  const visibleItems =
    activeCategory === 'all'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === activeCategory);

  const counts = {
    all: GALLERY_ITEMS.length,
    kawasan: GALLERY_ITEMS.filter((item) => item.category === 'kawasan').length,
    ruko: GALLERY_ITEMS.filter((item) => item.category === 'ruko').length,
    interior: GALLERY_ITEMS.filter((item) => item.category === 'interior').length,
  };

  return (
    <section
      id="galeri"
      className="py-12 lg:py-20 bg-[#FAFAFA] dark:bg-[#0B1120] border-b border-slate-200/80 dark:border-slate-800 scroll-mt-16 transition-colors duration-200"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1C2A44] dark:text-white tracking-tight">
              Galeri Fasilitas Kawasan &amp; Interior Unit
            </h2>
            <p className="text-slate-600 dark:text-slate-300 text-[15px] leading-relaxed">
              Visualisasi kawasan Harmonia Student House Jatinangor: gerbang One Gate System,
              shuttle bus, ruko komersial, taman terbuka, serta kamar siap huni.
            </p>
            <div className="h-[3px] w-20 bg-[#F2BA36]" aria-hidden="true" />
          </div>

          <div
            role="tablist"
            aria-label="Filter kategori galeri"
            className="flex items-center gap-1.5 overflow-x-auto pb-1 p-1 bg-slate-200/70 dark:bg-slate-800/80 rounded-lg self-start w-full sm:w-auto max-w-full min-w-0"
          >
            {GALLERY_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeCategory === tab.id}
                onClick={() => setActiveCategory(tab.id)}
                className={`px-3.5 py-2 min-h-[40px] text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeCategory === tab.id
                    ? 'bg-white dark:bg-slate-900 text-[#1C2A44] dark:text-[#F2BA36] shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-[#1C2A44] dark:hover:text-white'
                }`}
              >
                {tab.label}{' '}
                <span className="font-mono tabular-nums text-[11px] text-slate-400 dark:text-slate-500 ml-1">
                  ({counts[tab.id]})
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {SITEPLAN_DATA.facilities.map((facility, idx) => {
            const Icon = FACILITY_ICONS[idx % FACILITY_ICONS.length];
            return (
              <div
                key={facility}
                className="bg-white dark:bg-[#131D31] border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 sm:px-4 py-3.5 flex items-center gap-3"
              >
                <div className="w-10 h-10 rounded-lg bg-[#1C2A44]/5 dark:bg-slate-800 flex items-center justify-center shrink-0">
                  <Icon
                    className="w-5 h-5 text-[#1C2A44] dark:text-[#F2BA36]"
                    aria-hidden="true"
                  />
                </div>
                <span className="text-xs sm:text-sm font-bold text-[#1C2A44] dark:text-slate-100">
                  {facility}
                </span>
              </div>
            );
          })}
        </div>

        <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 sm:gap-5 space-y-4 sm:space-y-5">
          {visibleItems.map((item) => {
            const globalIndex = GALLERY_ITEMS.findIndex((g) => g.id === item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpenLightboxByIndex(globalIndex)}
                className="group break-inside-avoid w-full block rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131D31] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C2A44] dark:focus-visible:outline-[#F2BA36] shadow-2xs hover:shadow-md transition-shadow"
              >
                <div className="relative w-full bg-slate-100 dark:bg-slate-900 overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.title}
                    width={item.width}
                    height={item.height}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-auto block transition-transform duration-300 group-hover:scale-[1.015]"
                  />
                  <span className="sm:hidden absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-md bg-white/90 dark:bg-slate-900/90 text-[#1C2A44] dark:text-slate-100 text-[11px] font-semibold inline-flex items-center gap-1 shadow-xs">
                    <Maximize2 className="w-3 h-3" aria-hidden="true" />
                    <span>Perbesar</span>
                  </span>
                </div>
                <div className="p-3.5 flex items-center justify-between gap-3 bg-white dark:bg-[#131D31]">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1C2A44] dark:text-slate-100 leading-snug">
                      {item.title}
                    </p>
                  </div>
                  <Maximize2
                    className="hidden sm:block w-4 h-4 text-slate-400 dark:text-slate-500 group-hover:text-[#1C2A44] dark:group-hover:text-[#F2BA36] shrink-0"
                    aria-hidden="true"
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
