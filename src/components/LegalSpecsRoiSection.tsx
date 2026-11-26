import { useState } from 'react';
import {
  Check,
  FileText,
  Home,
  Maximize2,
  Scale,
  Share2,
  Sparkles,
  Wallet,
} from 'lucide-react';
import {
  BlockId,
  calculateRoiSimulation,
  JAMINAN_OKUPANSI_DATA,
  LEGAL_DATA,
  OWNERSHIP_DATA,
  ROI_DATA,
  ROI_PAGE_DATA,
  SPEC_BANGUNAN_DATA,
  SPEC_INTERIOR_DATA,
} from '../data/harmoniaData';

const PILLAR_ICONS = [FileText, Wallet, Scale];
const UPAYA_ICONS = [Home, Share2, Sparkles];

export function LegalSpecsRoiSection({
  onOpenLightbox,
  onBookBlock,
}: {
  onOpenLightbox: (src: string, title: string, caption?: string) => void;
  onBookBlock: (block: BlockId) => void;
}) {
  const [specTab, setSpecTab] = useState<'bangunan' | 'interior'>('bangunan');
  const [simBlock, setSimBlock] = useState<BlockId>('G1');
  const [simCount, setSimCount] = useState<number>(1);

  const simResult = calculateRoiSimulation(simBlock, simCount);
  const allRoiBlocks = Object.values(ROI_DATA);

  return (
    <>
      <section
        id="legalitas"
        className="py-14 lg:py-20 bg-[#FAFAFA] dark:bg-[#0B1120] border-b border-slate-200/80 dark:border-slate-800 scroll-mt-16 transition-colors duration-200"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-3">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#1C2A44] dark:text-white tracking-tight">
                {OWNERSHIP_DATA.title}
              </h2>
              <p className="text-slate-600 dark:text-slate-300 text-[15px] leading-relaxed">
                {OWNERSHIP_DATA.description}
              </p>
              <div className="h-[3px] w-20 bg-[#F2BA36]" aria-hidden="true" />
            </div>

            <div className="lg:col-span-7 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131D31]">
              <img
                src={OWNERSHIP_DATA.image}
                alt="Sistem Kepemilikan Mudah Harmonia Student House"
                referrerPolicy="no-referrer"
                className="w-full max-h-[300px] object-cover"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {OWNERSHIP_DATA.pillars.map((pillar, idx) => {
              const Icon = PILLAR_ICONS[idx % PILLAR_ICONS.length];
              return (
                <div
                  key={pillar.title}
                  className="bg-white dark:bg-[#131D31] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3"
                >
                  <div className="w-11 h-11 rounded-full border border-[#1C2A44]/20 dark:border-slate-700 dark:bg-slate-800/60 flex items-center justify-center">
                    <Icon
                      className="w-5 h-5 text-[#1C2A44] dark:text-[#F2BA36]"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="text-lg font-bold text-[#1C2A44] dark:text-white">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {pillar.body}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-4">
            <div className="bg-white dark:bg-[#131D31] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-[#1C2A44] dark:text-white">
                  {LEGAL_DATA.shmTitle}
                </h3>
                <div className="h-[3px] w-16 bg-[#F2BA36]" aria-hidden="true" />
              </div>
              <div className="space-y-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {LEGAL_DATA.shmParagraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
              <button
                type="button"
                onClick={() =>
                  onOpenLightbox(
                    LEGAL_DATA.shmImage,
                    LEGAL_DATA.shmTitle,
                    'Bukti legalitas tanah SHM Harmonia Student House Jatinangor',
                  )
                }
                className="group relative block w-full rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 cursor-pointer"
              >
                <img
                  src={LEGAL_DATA.shmImage}
                  alt="Dokumen Sertifikat Hak Milik (SHM) Harmonia Student House"
                  referrerPolicy="no-referrer"
                  className="w-full h-[260px] object-cover"
                />
                <span className="absolute bottom-3 right-3 px-3 py-1.5 rounded-lg bg-white/95 dark:bg-slate-900/95 text-[#1C2A44] dark:text-slate-100 text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm">
                  <Maximize2 className="w-3.5 h-3.5" />
                  Perbesar Dokumen SHM
                </span>
              </button>
            </div>

            <div className="bg-white dark:bg-[#131D31] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-[#1C2A44] dark:text-white">
                  {LEGAL_DATA.pbgTitle}
                </h3>
                <div className="h-[3px] w-16 bg-[#F2BA36]" aria-hidden="true" />
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {LEGAL_DATA.pbgDescription}
              </p>
              <button
                type="button"
                onClick={() =>
                  onOpenLightbox(
                    LEGAL_DATA.pbgImage,
                    LEGAL_DATA.pbgTitle,
                    'Resi Penerimaan Berkas Rekomendasi PBG Kabupaten Sumedang',
                  )
                }
                className="group relative block w-full rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-[#1C2A44]/5 dark:bg-slate-900 cursor-pointer"
              >
                <img
                  src={LEGAL_DATA.pbgImage}
                  alt="Dokumen Penerimaan Berkas PBG Pemerintah Kabupaten Sumedang"
                  referrerPolicy="no-referrer"
                  className="w-full h-[260px] object-contain p-2 bg-slate-100 dark:bg-slate-900"
                />
                <span className="absolute bottom-3 right-3 px-3 py-1.5 rounded-lg bg-white/95 dark:bg-slate-900/95 text-[#1C2A44] dark:text-slate-100 text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm">
                  <Maximize2 className="w-3.5 h-3.5" />
                  Perbesar Dokumen PBG
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 lg:py-20 bg-white dark:bg-[#101829] border-b border-slate-200/80 dark:border-slate-800 transition-colors duration-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#1C2A44] dark:text-white tracking-tight">
                {specTab === 'bangunan' ? SPEC_BANGUNAN_DATA.title : SPEC_INTERIOR_DATA.title}
              </h2>
              <p className="text-slate-600 dark:text-slate-300 text-[15px] leading-relaxed">
                {specTab === 'bangunan'
                  ? SPEC_BANGUNAN_DATA.description
                  : SPEC_INTERIOR_DATA.description}
              </p>
              <div className="h-[3px] w-20 bg-[#F2BA36]" aria-hidden="true" />
            </div>

            <div
              role="tablist"
              aria-label="Pilih tab spesifikasi"
              className="inline-flex items-center p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg self-start max-w-full overflow-x-auto"
            >
              <button
                type="button"
                role="tab"
                aria-selected={specTab === 'bangunan'}
                onClick={() => setSpecTab('bangunan')}
                className={`px-4 py-2 min-h-[40px] text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  specTab === 'bangunan'
                    ? 'bg-white dark:bg-slate-900 text-[#1C2A44] dark:text-[#F2BA36] shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-[#1C2A44] dark:hover:text-white'
                }`}
              >
                Spesifikasi Bangunan
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={specTab === 'interior'}
                onClick={() => setSpecTab('interior')}
                className={`px-4 py-2 min-h-[40px] text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  specTab === 'interior'
                    ? 'bg-white dark:bg-slate-900 text-[#1C2A44] dark:text-[#F2BA36] shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-[#1C2A44] dark:hover:text-white'
                }`}
              >
                Spesifikasi Interior
              </button>
            </div>
          </div>

          <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
            <img
              src={
                specTab === 'bangunan'
                  ? SPEC_BANGUNAN_DATA.bannerImage
                  : SPEC_INTERIOR_DATA.bannerImage
              }
              alt={specTab === 'bangunan' ? SPEC_BANGUNAN_DATA.title : SPEC_INTERIOR_DATA.title}
              referrerPolicy="no-referrer"
              className="w-full max-h-[200px] object-cover"
            />
          </div>

          {specTab === 'bangunan' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {SPEC_BANGUNAN_DATA.categories.map((category) => (
                <div
                  key={category.name}
                  className="bg-[#FAFAFA] dark:bg-[#162138] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3"
                >
                  <h3 className="text-base font-bold text-[#1C2A44] dark:text-white">
                    {category.name}
                  </h3>
                  <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {category.items.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-[#131D31]">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#FAFAFA] dark:bg-[#162138] border-b border-slate-200 dark:border-slate-800 text-[#1C2A44] dark:text-white">
                    <th className="py-3.5 px-4 font-bold">Item</th>
                    <th className="py-3.5 px-4 font-bold">Dimensi</th>
                    <th className="py-3.5 px-4 font-bold">Spesifikasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {SPEC_INTERIOR_DATA.rows.map((row) => (
                    <tr
                      key={row.no}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50"
                    >
                      <td className="py-3 px-4 font-medium text-[#1C2A44] dark:text-slate-100">
                        <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400 mr-2">
                          {row.no}
                        </span>
                        {row.item}
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-slate-700 dark:text-slate-300">
                        {row.dimensi || '—'}
                      </td>
                      <td className="py-3 px-4 text-slate-700 dark:text-slate-300">
                        {row.spesifikasi || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      <section
        id="estimasi-roi"
        className="py-14 lg:py-20 bg-[#FAFAFA] dark:bg-[#0B1120] border-b border-slate-200/80 dark:border-slate-800 scroll-mt-16 transition-colors duration-200"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-5 space-y-2">
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#1C2A44] dark:text-white tracking-tight">
                {ROI_PAGE_DATA.title}
              </h2>
              <div className="h-[3px] w-20 bg-[#F2BA36]" aria-hidden="true" />
            </div>
            <div className="lg:col-span-7">
              <p className="text-slate-600 dark:text-slate-300 text-[15px] leading-relaxed">
                {ROI_PAGE_DATA.description}
              </p>
            </div>
          </div>

          <div className="bg-white dark:bg-[#131D31] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h3 className="text-base font-bold text-[#1C2A44] dark:text-white">
                  Simulasi Potensi Keuntungan Investasi
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Pilih tipe blok dan jumlah unit untuk melihat proyeksi berdasarkan angka resmi
                  PDF.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 max-w-full">
                  Tipe Blok:
                  <select
                    value={simBlock}
                    onChange={(e) => setSimBlock(e.target.value as BlockId)}
                    className="ml-2 px-3 py-2 min-h-[40px] max-w-full border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-[#0F172A] text-[#1C2A44] dark:text-slate-100 font-semibold text-xs sm:text-sm"
                  >
                    <option value="A">A · AYMAN (Rp850 jt)</option>
                    <option value="B">B · BAJRA (Rp750 jt)</option>
                    <option value="C">C · CINDY (Rp650 jt)</option>
                    <option value="D">D · DARA (Rp950 jt)</option>
                    <option value="E">E · EULIS (Rp333 jt)</option>
                    <option value="F">F · FATHYA (Rp575 jt)</option>
                    <option value="G1">G · GEIBY (Rp222 jt)</option>
                    <option value="H">H · HARMONIA (Rp999 jt)</option>
                  </select>
                </label>

                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 max-w-full">
                  Jumlah Unit:
                  <select
                    value={simCount}
                    onChange={(e) => setSimCount(Number(e.target.value))}
                    className="ml-2 px-3 py-2 min-h-[40px] max-w-full border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-[#0F172A] text-[#1C2A44] dark:text-slate-100 font-semibold text-xs sm:text-sm"
                  >
                    {[1, 2, 3, 4, 5].map((num) => (
                      <option key={num} value={num}>
                        {num} Unit
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-[#FAFAFA] dark:bg-[#162138] border border-slate-200 dark:border-slate-700/80 rounded-lg p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Nilai Investasi ({simResult.unitCount} Unit)
                </p>
                <p className="text-xl font-extrabold text-[#1C2A44] dark:text-white font-mono tabular-nums mt-1">
                  Rp{simResult.totalInvestasiJt} jt
                </p>
              </div>

              <div className="bg-[#FAFAFA] dark:bg-[#162138] border border-slate-200 dark:border-slate-700/80 rounded-lg p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">Net Profit / Bulan</p>
                <p className="text-xl font-extrabold text-[#1C2A44] dark:text-white font-mono tabular-nums mt-1">
                  Rp{String(simResult.netProfitBulanJt).replace('.', ',')} jt
                </p>
              </div>

              <div className="bg-[#FAFAFA] dark:bg-[#162138] border border-slate-200 dark:border-slate-700/80 rounded-lg p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">Net Profit / Tahun</p>
                <p className="text-xl font-extrabold text-[#1C2A44] dark:text-white font-mono tabular-nums mt-1">
                  Rp{String(simResult.netProfitTahunJt).replace('.', ',')} jt
                </p>
              </div>

              <div className="bg-[#1C2A44] dark:bg-[#192844] dark:border dark:border-slate-700 text-white rounded-lg p-4">
                <p className="text-xs text-white/75">ROI Total (Bisnis + Cap. Gain*)</p>
                <p className="text-xl font-extrabold text-[#F2BA36] font-mono tabular-nums mt-1">
                  {simResult.spec.roiTotalLabel}
                </p>
                <p className="text-[11px] text-white/75 font-mono tabular-nums mt-0.5">
                  Estimasi BEP {simResult.spec.estimasiBepLabel}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {allRoiBlocks.map((block) => (
              <div
                key={block.blockLetter}
                className="bg-white dark:bg-[#131D31] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div className="bg-[#1C2A44] dark:bg-[#182640] text-white px-5 py-3.5 flex items-center justify-between">
                  <div>
                    <span className="inline-block px-2 py-0.5 bg-[#F2BA36] text-[#1C2A44] text-xs font-extrabold rounded-xs mr-2">
                      {block.blockLetter}
                    </span>
                    <span className="font-bold tracking-wide">{block.name}</span>
                    <p className="text-xs text-white/80 mt-1">{block.subtitle}</p>
                  </div>
                </div>

                <div className="p-5 space-y-2.5 text-sm flex-1">
                  <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-600 dark:text-slate-300">
                      {block.blockLetter === 'H' ? 'Total Lantai' : 'Total Kamar'}
                    </span>
                    <span className="font-bold text-[#1C2A44] dark:text-slate-100">
                      {block.totalKamarOrLantai}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-600 dark:text-slate-300">Nilai Investasi</span>
                    <span className="font-bold text-[#1C2A44] dark:text-slate-100 font-mono tabular-nums">
                      {block.nilaiInvestasiLabel}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-600 dark:text-slate-300">Net Profit / Bulan</span>
                    <span className="font-bold text-[#1C2A44] dark:text-slate-100 font-mono tabular-nums">
                      {block.netProfitBulanLabel}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-600 dark:text-slate-300">ROI Bisnis</span>
                    <span className="font-bold text-[#1C2A44] dark:text-slate-100 font-mono tabular-nums">
                      {block.roiBisnisLabel}
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-600 dark:text-slate-300">Estimasi BEP</span>
                    <span className="font-bold text-[#1C2A44] dark:text-slate-100 font-mono tabular-nums">
                      {block.estimasiBepLabel}
                    </span>
                  </div>
                </div>

                <div className="px-5 py-3 bg-[#FAFAFA] dark:bg-[#162138] border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    ROI Total:{' '}
                    <strong className="text-[#1C2A44] dark:text-[#F2BA36] font-mono tabular-nums">
                      {block.roiTotalLabel}
                    </strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => onBookBlock(block.blockLetter === 'G' ? 'G1' : block.blockLetter)}
                    className="text-xs font-bold text-[#1C2A44] dark:text-[#F2BA36] hover:underline cursor-pointer"
                  >
                    Booking Blok {block.blockLetter} →
                  </button>
                </div>
              </div>
            ))}

            <div className="bg-[#1C2A44] dark:bg-[#182640] dark:border dark:border-slate-700 text-white rounded-xl overflow-hidden flex flex-col">
              <div className="bg-[#F2BA36] text-[#1C2A44] px-5 py-3.5 flex items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-extrabold">{ROI_PAGE_DATA.biayaIjarohTitle}</p>
                </div>
                <p className="text-sm font-extrabold font-mono tabular-nums text-right">
                  {ROI_PAGE_DATA.biayaIjarohValue}
                </p>
              </div>
              <div className="p-5 space-y-3 flex-1">
                <p className="text-xs font-semibold text-white/80">Include Biaya:</p>
                <ul className="space-y-2 text-sm">
                  {ROI_PAGE_DATA.includeBiaya.map((item) => (
                    <li key={item} className="flex items-center gap-2.5">
                      <Check className="w-4 h-4 text-[#F2BA36] shrink-0" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-[#131D31] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="bg-[#1C2A44] dark:bg-[#182640] text-white px-5 py-3 flex flex-wrap items-center gap-2">
              <span className="font-bold text-sm sm:text-base">Estimasi ROI Total</span>
              <span className="text-xs sm:text-sm italic text-[#F2BA36]">
                ROI Bisnis + Capital Gain*
              </span>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-8 divide-x divide-y sm:divide-y-0 divide-slate-200 dark:divide-slate-800 text-center">
              {allRoiBlocks.map((block) => (
                <div key={block.blockLetter} className="p-3.5">
                  <p className="text-sm font-bold text-[#1C2A44] dark:text-slate-300">
                    {block.blockLetter}
                  </p>
                  <p className="text-sm sm:text-base font-extrabold text-[#1C2A44] dark:text-[#F2BA36] font-mono tabular-nums mt-0.5">
                    {block.roiTotalLabel}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#1C2A44] dark:bg-[#182640] dark:border dark:border-slate-700 text-white rounded-xl p-5 sm:p-6 flex flex-col md:flex-row gap-4 items-start">
            <span className="inline-block px-3.5 py-1.5 bg-[#F2BA36] text-[#1C2A44] text-xs font-extrabold rounded-md shrink-0">
              Keterangan
            </span>
            <ul className="space-y-1 text-xs sm:text-sm text-white/90 leading-relaxed">
              {ROI_PAGE_DATA.notes.map((note, idx) => (
                <li key={idx}>{note}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="py-14 lg:py-20 bg-white dark:bg-[#101829] border-b border-slate-200/80 dark:border-slate-800 transition-colors duration-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-7 space-y-6 flex flex-col justify-center">
              <div className="space-y-2">
                <h2 className="text-2xl sm:text-3xl font-bold text-[#1C2A44] dark:text-white tracking-tight">
                  {JAMINAN_OKUPANSI_DATA.title}
                </h2>
                <p className="text-lg font-bold text-[#1C2A44] dark:text-[#F2BA36]">
                  {JAMINAN_OKUPANSI_DATA.subtitle}
                </p>
              </div>

              <div className="space-y-4 text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed">
                {JAMINAN_OKUPANSI_DATA.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>

              <div className="h-[3px] w-20 bg-[#F2BA36]" aria-hidden="true" />

              <div className="space-y-4">
                <h3 className="text-sm font-bold text-[#1C2A44] dark:text-white">
                  {JAMINAN_OKUPANSI_DATA.upayaTitle}
                </h3>
                <div className="space-y-3">
                  {JAMINAN_OKUPANSI_DATA.upayaItems.map((item, idx) => {
                    const Icon = UPAYA_ICONS[idx % UPAYA_ICONS.length];
                    return (
                      <div key={item.title} className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-full border border-slate-300 dark:border-slate-700 dark:bg-slate-800/60 flex items-center justify-center shrink-0">
                          <Icon
                            className="w-4 h-4 text-[#1C2A44] dark:text-[#F2BA36]"
                            aria-hidden="true"
                          />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-[#1C2A44] dark:text-slate-100">
                            {item.title}
                          </p>
                          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                            {item.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
              <img
                src={JAMINAN_OKUPANSI_DATA.sideImage}
                alt="Ruang Kerja dan Kamar Tidur Mahasiswa Harmonia"
                referrerPolicy="no-referrer"
                className="w-full h-full min-h-[320px] max-h-[620px] object-cover"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
