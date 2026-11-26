import { useState } from 'react';
import {
  ArrowRight,
  Bath,
  BedDouble,
  Building2,
  CheckSquare,
  Maximize2,
  Ruler,
} from 'lucide-react';
import {
  BlockId,
  ROI_DATA,
  UNIT_BLOCKS,
} from '../data/harmoniaData';

export function UnitSpecsSection({
  selectedBlock,
  onSelectBlock,
  onBookBlock,
  onOpenLightbox,
}: {
  selectedBlock: BlockId;
  onSelectBlock: (block: BlockId) => void;
  onBookBlock: (block: BlockId) => void;
  onOpenLightbox: (src: string, title: string, caption?: string) => void;
}) {
  const [viewMode, setViewMode] = useState<'foto' | 'denah'>('foto');
  const currentBlock = UNIT_BLOCKS.find((item) => item.id === selectedBlock) || UNIT_BLOCKS[0];
  const roiSpec = ROI_DATA[currentBlock.blockLetter];

  return (
    <section
      id="unit-denah"
      className="py-14 lg:py-20 bg-white dark:bg-[#101829] border-b border-slate-200/80 dark:border-slate-800 scroll-mt-16 transition-colors duration-200"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1C2A44] dark:text-white tracking-tight">
              Pilihan Tipe Unit &amp; Denah Lantai
            </h2>
            <p className="text-slate-600 dark:text-slate-300 text-[15px] leading-relaxed">
              Blok A (Ayman) hingga Blok H (Harmonia) lengkap dengan gambar fasad, interior,
              spesifikasi unit, serta denah lantai asli.
            </p>
            <div className="h-[3px] w-20 bg-[#F2BA36]" aria-hidden="true" />
          </div>

          <div
            role="tablist"
            aria-label="Mode tampilan unit"
            className="inline-flex items-center p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg self-start"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'foto'}
              onClick={() => setViewMode('foto')}
              className={`px-4 py-2 min-h-[40px] text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'foto'
                  ? 'bg-white dark:bg-slate-900 text-[#1C2A44] dark:text-[#F2BA36] shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-[#1C2A44] dark:hover:text-white'
              }`}
            >
              Foto Unit
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'denah'}
              onClick={() => setViewMode('denah')}
              className={`px-4 py-2 min-h-[40px] text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'denah'
                  ? 'bg-white dark:bg-slate-900 text-[#1C2A44] dark:text-[#F2BA36] shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-[#1C2A44] dark:hover:text-white'
              }`}
            >
              Denah Lantai
            </button>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Pilih Blok Unit"
          className="flex items-center gap-2 overflow-x-auto pb-2 w-full max-w-full min-w-0 sm:flex-wrap"
        >
          {UNIT_BLOCKS.map((block) => {
            const isSelected = block.id === currentBlock.id;
            return (
              <button
                key={block.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onSelectBlock(block.id)}
                className={`px-3.5 py-2.5 min-h-[44px] text-xs sm:text-sm font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-[#1C2A44] dark:bg-[#F2BA36] text-white dark:text-[#1C2A44] border-[#1C2A44] dark:border-[#F2BA36]'
                    : 'bg-[#FAFAFA] dark:bg-[#162138] text-[#1C2A44] dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {block.tabLabel}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-2">
          <div className="lg:col-span-7 space-y-4 min-w-0">
            {viewMode === 'foto' ? (
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                <div className="sm:col-span-6">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenLightbox(
                        currentBlock.photos.main,
                        currentBlock.title,
                        currentBlock.subtitle,
                      )
                    }
                    className="group relative block w-full h-full rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 text-left cursor-pointer"
                  >
                    <img
                      src={currentBlock.photos.main}
                      alt={`${currentBlock.title} Tampak Eksterior`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full min-h-[300px] sm:min-h-[360px] object-cover"
                    />
                    <span className="absolute bottom-3 right-3 p-2 rounded-lg bg-white/90 dark:bg-slate-900/90 text-[#1C2A44] dark:text-slate-100 shadow-sm opacity-90 group-hover:opacity-100">
                      <Maximize2 className="w-4 h-4" />
                    </span>
                  </button>
                </div>

                <div className="sm:col-span-6 flex flex-col gap-4">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenLightbox(
                        currentBlock.photos.top,
                        `${currentBlock.title} — Interior`,
                        currentBlock.subtitle,
                      )
                    }
                    className="group relative block w-full rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 cursor-pointer"
                  >
                    <img
                      src={currentBlock.photos.top}
                      alt={`${currentBlock.title} Interior Kamar`}
                      referrerPolicy="no-referrer"
                      className="w-full h-[172px] object-cover"
                    />
                    <span className="absolute bottom-2.5 right-2.5 p-1.5 rounded-lg bg-white/90 dark:bg-slate-900/90 text-[#1C2A44] dark:text-slate-100 shadow-sm">
                      <Maximize2 className="w-3.5 h-3.5" />
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onOpenLightbox(
                        currentBlock.photos.bottom,
                        `${currentBlock.title} — Kamar Mandi`,
                        currentBlock.subtitle,
                      )
                    }
                    className="group relative block w-full rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 cursor-pointer"
                  >
                    <img
                      src={currentBlock.photos.bottom}
                      alt={`${currentBlock.title} Kamar Mandi`}
                      referrerPolicy="no-referrer"
                      className="w-full h-[172px] object-cover"
                    />
                    <span className="absolute bottom-2.5 right-2.5 p-1.5 rounded-lg bg-white/90 dark:bg-slate-900/90 text-[#1C2A44] dark:text-slate-100 shadow-sm">
                      <Maximize2 className="w-3.5 h-3.5" />
                    </span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-[#FAFAFA] dark:bg-[#162138] border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-6 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-bold text-[#1C2A44] dark:text-white">
                      {currentBlock.denahTitle} —{' '}
                      <span className="italic">{currentBlock.denahSubTitle}</span>
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                      {currentBlock.denahDescription}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenLightbox(
                        currentBlock.denahImage,
                        `${currentBlock.denahTitle} ${currentBlock.denahSubTitle}`,
                        currentBlock.denahDescription,
                      )
                    }
                    className="px-3 py-2 min-h-[40px] inline-flex items-center gap-1.5 text-xs font-semibold text-[#1C2A44] dark:text-slate-100 bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 shrink-0 cursor-pointer"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>Perbesar</span>
                  </button>
                </div>

                <div className="bg-white rounded-lg border border-slate-200 dark:border-slate-700 p-3 flex justify-center">
                  <img
                    src={currentBlock.denahImage}
                    alt={`${currentBlock.denahTitle} ${currentBlock.denahSubTitle}`}
                    referrerPolicy="no-referrer"
                    className="max-h-[480px] w-auto object-contain"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 min-w-0 bg-[#FAFAFA] dark:bg-[#162138] border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-medium">
                <span>{currentBlock.unitCount} Unit Tersedia di Siteplan</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{currentBlock.unitRange}</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-[#1C2A44] dark:text-white">
                {currentBlock.title}
              </h3>
              <p className="text-base font-medium text-[#1C2A44]/85 dark:text-slate-200">
                {currentBlock.subtitle}
              </p>
            </div>

            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {currentBlock.description}
            </p>

            <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-700/80">
              <h4 className="text-sm font-bold text-[#1C2A44] dark:text-white">Spesifikasi Unit</h4>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="flex items-center gap-2.5 bg-white dark:bg-[#0F172A] p-3 rounded-lg border border-slate-200 dark:border-slate-700/80">
                  <Ruler
                    className="w-4 h-4 text-[#1C2A44] dark:text-[#F2BA36] shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Luas Tanah</p>
                    <p className="font-semibold text-[#1C2A44] dark:text-slate-100 font-mono tabular-nums">
                      {currentBlock.luasTanah}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 bg-white dark:bg-[#0F172A] p-3 rounded-lg border border-slate-200 dark:border-slate-700/80">
                  <Building2
                    className="w-4 h-4 text-[#1C2A44] dark:text-[#F2BA36] shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Luas Bangunan</p>
                    <p className="font-semibold text-[#1C2A44] dark:text-slate-100 font-mono tabular-nums">
                      {currentBlock.luasBangunan}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 bg-white dark:bg-[#0F172A] p-3 rounded-lg border border-slate-200 dark:border-slate-700/80">
                  <BedDouble
                    className="w-4 h-4 text-[#1C2A44] dark:text-[#F2BA36] shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {currentBlock.lantaiLabel ? 'Jumlah Lantai' : 'Kamar Tidur'}
                    </p>
                    <p className="font-semibold text-[#1C2A44] dark:text-slate-100">
                      {currentBlock.kamarTidur || currentBlock.lantaiLabel}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 bg-white dark:bg-[#0F172A] p-3 rounded-lg border border-slate-200 dark:border-slate-700/80">
                  <Bath
                    className="w-4 h-4 text-[#1C2A44] dark:text-[#F2BA36] shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Kamar Mandi</p>
                    <p className="font-semibold text-[#1C2A44] dark:text-slate-100">
                      {currentBlock.kamarMandi}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[#1C2A44] dark:text-slate-200 pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <CheckSquare
                    className="w-4 h-4 text-[#D9A024] dark:text-[#F2BA36]"
                    aria-hidden="true"
                  />
                  Full Furnished
                </span>
                {currentBlock.extraFeature && (
                  <span className="inline-flex items-center gap-1.5">
                    <CheckSquare
                      className="w-4 h-4 text-[#D9A024] dark:text-[#F2BA36]"
                      aria-hidden="true"
                    />
                    {currentBlock.extraFeature}
                  </span>
                )}
              </div>
            </div>

            <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700/80 rounded-lg p-4 grid grid-cols-3 gap-2 text-center">
              <div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Nilai Investasi</p>
                <p className="text-sm font-bold text-[#1C2A44] dark:text-slate-100 font-mono tabular-nums mt-0.5">
                  {roiSpec.nilaiInvestasiLabel}
                </p>
              </div>
              <div className="border-x border-slate-200 dark:border-slate-700/80">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Net Profit / Bulan</p>
                <p className="text-sm font-bold text-[#1C2A44] dark:text-slate-100 font-mono tabular-nums mt-0.5">
                  {roiSpec.netProfitBulanLabel}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">ROI Total</p>
                <p className="text-sm font-bold text-[#1C2A44] dark:text-[#F2BA36] font-mono tabular-nums mt-0.5">
                  {roiSpec.roiTotalLabel}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => onBookBlock(currentBlock.id)}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] bg-[#F2BA36] hover:bg-[#e5ad27] text-[#1C2A44] text-sm font-bold rounded-lg transition-colors cursor-pointer"
              >
                <span>Booking Unit {currentBlock.tabLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode(viewMode === 'foto' ? 'denah' : 'foto')}
                className="px-4 py-3 min-h-[44px] border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0F172A] hover:bg-slate-50 dark:hover:bg-slate-800 text-[#1C2A44] dark:text-slate-100 text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                {viewMode === 'foto' ? 'Lihat Denah' : 'Lihat Foto'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
