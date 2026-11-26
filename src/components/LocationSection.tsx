import { useCallback, useState } from 'react';
import {
  Compass,
  ExternalLink,
  GraduationCap,
  MapPin,
  Maximize2,
  Route,
  ShoppingBag,
  TrainFront,
  Utensils,
} from 'lucide-react';
import { LOCATION_DATA, SITE_LOCATION } from '../data/harmoniaData';

function LandmarkIcon({ id }: { id: string }) {
  switch (id) {
    case 'unpad':
    case 'itb':
    case 'ikopin':
      return <GraduationCap className="w-4 h-4" aria-hidden="true" />;
    case 'kuliner':
      return <Utensils className="w-4 h-4" aria-hidden="true" />;
    case 'belanja':
      return <ShoppingBag className="w-4 h-4" aria-hidden="true" />;
    case 'tol':
      return <Route className="w-4 h-4" aria-hidden="true" />;
    default:
      return <TrainFront className="w-4 h-4" aria-hidden="true" />;
  }
}

export function LocationSection({
  onOpenLightbox,
}: {
  onOpenLightbox: (src: string, title: string, caption?: string) => void;
}) {
  const [mapTab, setMapTab] = useState<'google' | 'denah'>('google');
  const [selectedId, setSelectedId] = useState<string>('harmonia');

  const selectedLandmark = LOCATION_DATA.landmarks.find((l) => l.id === selectedId);

  const handleSelectLandmark = useCallback((id: string) => {
    setSelectedId((prev) => (prev === id ? 'harmonia' : id));
    setMapTab('google');
  }, []);

  const mapQuery = selectedLandmark
    ? encodeURIComponent(`${selectedLandmark.name}, Jatinangor`)
    : 'Jl.%20Cikuda%2C%20Jatinangor%2C%20Sumedang';

  const directionsUrl = selectedLandmark
    ? `https://www.google.com/maps/dir/?api=1&origin=${SITE_LOCATION.lat},${SITE_LOCATION.lng}&destination=${selectedLandmark.lat},${selectedLandmark.lng}`
    : `https://www.google.com/maps/dir/?api=1&destination=${SITE_LOCATION.lat},${SITE_LOCATION.lng}`;

  return (
    <section
      id="lokasi"
      className="py-12 lg:py-20 bg-white dark:bg-[#101829] border-b border-slate-200/80 dark:border-slate-800 scroll-mt-16 transition-colors duration-200"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-4 min-w-0">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#1C2A44] dark:text-white tracking-tight">
              {LOCATION_DATA.title}
            </h2>
            <p className="text-slate-600 dark:text-slate-300 text-[15px] leading-relaxed">
              {LOCATION_DATA.description}
            </p>
            <div className="h-[3px] w-20 bg-[#F2BA36]" aria-hidden="true" />

            <div className="pt-2 space-y-3">
              <p className="text-sm font-semibold text-[#1C2A44] dark:text-slate-100">
                {LOCATION_DATA.marketHeadline}
              </p>
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                {LOCATION_DATA.stats.map((stat) => (
                  <div
                    key={stat.value}
                    className="bg-[#FAFAFA] dark:bg-[#162138] border border-slate-200 dark:border-slate-800 rounded-xl p-4"
                  >
                    <p className="text-2xl sm:text-3xl font-extrabold text-[#1C2A44] dark:text-[#F2BA36] font-mono tabular-nums">
                      {stat.value}
                    </p>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {LOCATION_DATA.marketFootnote}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="Mode peta lokasi"
                className="inline-flex items-center p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg max-w-full overflow-x-auto"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mapTab === 'google'}
                  onClick={() => setMapTab('google')}
                  className={`px-3.5 py-2 min-h-[40px] text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    mapTab === 'google'
                      ? 'bg-white dark:bg-slate-900 text-[#1C2A44] dark:text-[#F2BA36] shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-[#1C2A44] dark:hover:text-white'
                  }`}
                >
                  Peta Lokasi Interaktif
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mapTab === 'denah'}
                  onClick={() => setMapTab('denah')}
                  className={`px-3.5 py-2 min-h-[40px] text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    mapTab === 'denah'
                      ? 'bg-white dark:bg-slate-900 text-[#1C2A44] dark:text-[#F2BA36] shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-[#1C2A44] dark:hover:text-white'
                  }`}
                >
                  Denah Lokasi PDF
                </button>
              </div>

              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs sm:text-sm font-semibold text-[#1C2A44] dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                <MapPin className="w-4 h-4 text-[#D9A024] dark:text-[#F2BA36]" aria-hidden="true" />
                <span>Petunjuk Arah Google Maps</span>
                <ExternalLink
                  className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500"
                  aria-hidden="true"
                />
              </a>
            </div>

            {mapTab === 'google' ? (
              <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 h-[320px] sm:h-[420px] w-full relative">
                <iframe
                  title="Peta Lokasi Harmonia Student House Jatinangor"
                  src={`https://maps.google.com/maps?q=${mapQuery}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                  className="w-full h-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 bg-[#FAFAFA] dark:bg-[#162138] border border-slate-200 dark:border-slate-800 rounded-xl p-4 items-center">
                <button
                  type="button"
                  onClick={() =>
                    onOpenLightbox(
                      LOCATION_DATA.sketchImage,
                      'Peta Lokasi Jl. Cikuda — Harmonia Student House Jatinangor',
                    )
                  }
                  className="group relative sm:col-span-7 bg-white rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden cursor-pointer"
                >
                  <img
                    src={LOCATION_DATA.sketchImage}
                    alt="Peta Lokasi Jl. Cikuda Harmonia Student House Jatinangor"
                    width={620}
                    height={355}
                    referrerPolicy="no-referrer"
                    className="w-full h-auto block"
                  />
                  <span className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-md bg-white/95 dark:bg-slate-900/95 text-[#1C2A44] dark:text-slate-100 text-[11px] font-semibold inline-flex items-center gap-1 shadow-xs">
                    <Maximize2 className="w-3 h-3" aria-hidden="true" />
                    <span>Perbesar</span>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onOpenLightbox(
                      LOCATION_DATA.studentImage,
                      'Kawasan Pendidikan Jatinangor — Harmonia Student House',
                    )
                  }
                  className="group relative sm:col-span-5 bg-white dark:bg-[#0F172A] rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 cursor-pointer"
                >
                  <img
                    src={LOCATION_DATA.studentImage}
                    alt="Mahasiswa di Kawasan Pendidikan Jatinangor"
                    width={555}
                    height={880}
                    referrerPolicy="no-referrer"
                    className="w-full h-auto max-h-[340px] object-contain mx-auto block"
                  />
                  <span className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-md bg-white/95 dark:bg-slate-900/95 text-[#1C2A44] dark:text-slate-100 text-[11px] font-semibold inline-flex items-center gap-1 shadow-xs">
                    <Maximize2 className="w-3 h-3" aria-hidden="true" />
                    <span>Perbesar</span>
                  </span>
                </button>
              </div>
            )}

            <div className="bg-[#FAFAFA] dark:bg-[#162138] border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm">
              <div className="flex items-start sm:items-center gap-2.5 min-w-0">
                <Compass
                  className="w-4 h-4 text-[#D9A024] dark:text-[#F2BA36] shrink-0 mt-0.5 sm:mt-0"
                  aria-hidden="true"
                />
                <p className="text-[#1C2A44] dark:text-slate-100">
                  {selectedLandmark ? (
                    <>
                      <strong className="font-bold">{selectedLandmark.name}</strong>{' '}
                      <span className="font-mono font-semibold text-[#D9A024] dark:text-[#F2BA36]">
                        ({selectedLandmark.duration})
                      </span>{' '}
                      <span className="text-slate-600 dark:text-slate-300">
                        — {selectedLandmark.note}
                      </span>
                    </>
                  ) : (
                    <>
                      <strong className="font-bold">Harmonia Student House Jatinangor</strong>{' '}
                      <span className="text-slate-600 dark:text-slate-300">
                        — {SITE_LOCATION.address}
                      </span>
                    </>
                  )}
                </p>
              </div>

              {selectedLandmark && (
                <button
                  type="button"
                  onClick={() => setSelectedId('harmonia')}
                  className="text-xs font-semibold text-[#1C2A44] dark:text-[#F2BA36] underline self-start sm:self-center shrink-0 cursor-pointer"
                >
                  Pusatkan ke Harmonia
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setSelectedId('harmonia');
                  setMapTab('google');
                }}
                className={`p-3 rounded-xl border text-left transition-colors cursor-pointer min-h-[44px] ${
                  selectedId === 'harmonia'
                    ? 'bg-[#1C2A44] dark:bg-[#F2BA36] text-white dark:text-[#1C2A44] border-[#1C2A44] dark:border-[#F2BA36]'
                    : 'bg-[#FAFAFA] dark:bg-[#162138] text-[#1C2A44] dark:text-slate-100 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={
                      selectedId === 'harmonia'
                        ? 'text-[#F2BA36] dark:text-[#1C2A44]'
                        : 'text-[#1C2A44] dark:text-[#F2BA36]'
                    }
                  >
                    <MapPin className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-bold truncate">Harmonia Lokasi</span>
                </div>
                <p
                  className={`text-xs font-mono tabular-nums mt-1 ${
                    selectedId === 'harmonia'
                      ? 'text-[#F2BA36] dark:text-[#1C2A44]/85'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Jl. Cikuda
                </p>
              </button>

              {LOCATION_DATA.landmarks.map((landmark) => {
                const isSelected = selectedId === landmark.id;
                return (
                  <button
                    key={landmark.id}
                    type="button"
                    onClick={() => handleSelectLandmark(landmark.id)}
                    className={`p-3 rounded-xl border text-left transition-colors cursor-pointer min-h-[44px] ${
                      isSelected
                        ? 'bg-[#1C2A44] dark:bg-[#F2BA36] text-white dark:text-[#1C2A44] border-[#1C2A44] dark:border-[#F2BA36]'
                        : 'bg-[#FAFAFA] dark:bg-[#162138] text-[#1C2A44] dark:text-slate-100 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={
                          isSelected
                            ? 'text-[#F2BA36] dark:text-[#1C2A44]'
                            : 'text-[#1C2A44] dark:text-[#F2BA36]'
                        }
                      >
                        <LandmarkIcon id={landmark.id} />
                      </span>
                      <span className="text-xs font-bold truncate">{landmark.name}</span>
                    </div>
                    <p
                      className={`text-xs font-mono tabular-nums mt-1 ${
                        isSelected
                          ? 'text-[#F2BA36] dark:text-[#1C2A44]/85'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {landmark.duration}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
