import { ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import {
  ABOUT_DATA,
  buildWhatsappUrl,
  HERO_DATA,
  KEUNGGULAN_DATA,
  KONSEP_DESAIN_DATA,
} from '../data/harmoniaData';
import { WhatsAppIcon } from './Icons';

export function HeroAndAbout({ onBookingClick }: { onBookingClick: () => void }) {
  const heroWaUrl = buildWhatsappUrl(
    'Assalamualaikum Tim Harmonia Student House Jatinangor, saya tertarik dengan Ekspansi Tahap 2.',
  );

  return (
    <>
      <section
        id="top"
        className="bg-white dark:bg-[#101829] border-b border-slate-200/80 dark:border-slate-800 transition-colors duration-200"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-10 pb-12 lg:pt-14 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between space-y-8">
              <div className="space-y-5">
                <img
                  src={HERO_DATA.logoLight}
                  alt="Logo Harmonia Student House Jatinangor"
                  referrerPolicy="no-referrer"
                  className="h-12 w-auto object-contain block dark:hidden"
                />
                <img
                  src={HERO_DATA.logoDark}
                  alt="Logo Harmonia Student House Jatinangor"
                  referrerPolicy="no-referrer"
                  className="h-12 w-auto object-contain hidden dark:block rounded-md"
                />
                <div className="space-y-3">
                  <p className="text-lg sm:text-xl font-medium text-[#1C2A44] dark:text-slate-200">
                    {HERO_DATA.kicker}
                  </p>
                  <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-tight text-[#1C2A44] dark:text-white leading-[1.1] text-balance">
                    {HERO_DATA.title}
                  </h1>
                  <div className="pt-1 flex flex-wrap items-center gap-3">
                    <span className="inline-block bg-[#1C2A44] dark:bg-[#F2BA36]/15 dark:border dark:border-[#F2BA36]/40 text-white dark:text-[#F2BA36] text-xs sm:text-sm font-bold tracking-wide px-3.5 py-1.5 rounded-md">
                      {HERO_DATA.badge}
                    </span>
                    <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                      {HERO_DATA.subtitle}
                    </span>
                  </div>
                </div>
                <div className="h-[3px] w-24 bg-[#F2BA36]" aria-hidden="true" />
              </div>

              <div className="space-y-6">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={onBookingClick}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[44px] bg-[#1C2A44] hover:bg-[#142035] dark:bg-[#F2BA36] dark:hover:bg-[#e5ad27] text-white dark:text-[#1C2A44] text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    <span>Booking Unit Online</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <a
                    href={heroWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Hubungi WhatsApp"
                    title="Hubungi via WhatsApp"
                    className="inline-flex items-center justify-center w-12 h-12 min-w-[44px] min-h-[44px] bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg transition-colors"
                  >
                    <WhatsAppIcon className="w-5 h-5" />
                  </a>
                  <a
                    href="#unit-denah"
                    className="inline-flex items-center justify-center px-5 py-3.5 min-h-[44px] border border-slate-300 dark:border-slate-700 text-[#1C2A44] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-semibold rounded-lg transition-colors"
                  >
                    Lihat Unit &amp; Denah
                  </a>
                </div>

                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-4 text-xs sm:text-sm">
                  <div>
                    <p className="text-slate-500 dark:text-slate-400">
                      {HERO_DATA.producedByLabel}
                    </p>
                    <p className="font-bold text-[#1C2A44] dark:text-slate-100 mt-0.5">
                      {HERO_DATA.producedBy}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500 dark:text-slate-400">
                      {HERO_DATA.developedByLabel}
                    </p>
                    <p className="font-bold text-[#1C2A44] dark:text-slate-100 mt-0.5">
                      {HERO_DATA.developedBy}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 flex">
              <div className="w-full rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
                <img
                  src={HERO_DATA.heroImage}
                  alt="Fasad Ekspansi Tahap 2 Harmonia Student House Jatinangor"
                  referrerPolicy="no-referrer"
                  className="w-full h-full min-h-[280px] lg:min-h-[460px] object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="tentang"
        className="py-14 lg:py-20 bg-[#FAFAFA] dark:bg-[#0B1120] border-b border-slate-200/80 dark:border-slate-800 scroll-mt-16 transition-colors duration-200"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-10">
          <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131D31]">
            <img
              src={ABOUT_DATA.transitionImage}
              alt="Harmonia Student House Jatinangor Ekspansi Tahap 2"
              referrerPolicy="no-referrer"
              className="w-full max-h-[440px] object-cover"
            />
          </div>

          <div className="space-y-4 max-w-3xl">
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
              {ABOUT_DATA.eyebrow}
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#1C2A44] dark:text-white tracking-tight text-balance">
              {ABOUT_DATA.title}
            </h2>
            <div className="h-[3px] w-20 bg-[#F2BA36]" aria-hidden="true" />
            <p className="text-base sm:text-lg font-semibold text-[#1C2A44] dark:text-slate-200 pt-2">
              {ABOUT_DATA.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 text-slate-700 dark:text-slate-300 text-[15px] leading-relaxed">
            <div className="space-y-4">
              {ABOUT_DATA.paragraphsLeft.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
            <div className="space-y-3">
              <p className="font-semibold text-[#1C2A44] dark:text-white">
                {ABOUT_DATA.blockIntroTitle}
              </p>
              <p>{ABOUT_DATA.blockIntroBody}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 lg:py-20 bg-white dark:bg-[#101829] border-b border-slate-200/80 dark:border-slate-800 transition-colors duration-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-5 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
              <img
                src={KEUNGGULAN_DATA.sideImage}
                alt="Interior Kamar Siap Huni Harmonia Student House"
                referrerPolicy="no-referrer"
                className="w-full h-full min-h-[320px] max-h-[680px] object-cover"
              />
            </div>

            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              <div className="space-y-3">
                <h2 className="text-2xl sm:text-3xl font-bold text-[#1C2A44] dark:text-white tracking-tight">
                  {KEUNGGULAN_DATA.title}
                </h2>
                <p className="text-slate-600 dark:text-slate-300 text-[15px] leading-relaxed max-w-xl">
                  {KEUNGGULAN_DATA.subtitle}
                </p>
                <div className="h-[3px] w-20 bg-[#F2BA36]" aria-hidden="true" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 pt-2">
                {KEUNGGULAN_DATA.items.map((item) => (
                  <div
                    key={item.title}
                    className="flex items-start gap-3 pb-4 border-b border-slate-100 dark:border-slate-800"
                  >
                    <CheckCircle2
                      className="w-5 h-5 text-[#1C2A44] dark:text-[#F2BA36] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="space-y-1">
                      <h3 className="text-sm font-bold text-[#1C2A44] dark:text-slate-100">
                        {item.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 lg:py-20 bg-[#FAFAFA] dark:bg-[#0B1120] border-b border-slate-200/80 dark:border-slate-800 transition-colors duration-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-5 space-y-2">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#1C2A44] dark:text-white tracking-tight">
                {KONSEP_DESAIN_DATA.title}
              </h2>
              <p className="text-lg italic font-medium text-[#1C2A44]/80 dark:text-slate-300">
                {KONSEP_DESAIN_DATA.subtitle}
              </p>
              <div className="h-[3px] w-20 bg-[#F2BA36] pt-1" aria-hidden="true" />
            </div>

            <div className="lg:col-span-7 space-y-3 text-slate-700 dark:text-slate-300 text-[15px] leading-relaxed">
              {KONSEP_DESAIN_DATA.paragraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </div>

          <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131D31]">
            <img
              src={KONSEP_DESAIN_DATA.image}
              alt="Konsep Desain Bangunan Modern Contemporary Tropical Minimalist Harmonia Tahap 2"
              referrerPolicy="no-referrer"
              className="w-full max-h-[520px] object-cover"
            />
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <ShieldCheck
              className="w-4 h-4 text-[#1C2A44] dark:text-[#F2BA36]"
              aria-hidden="true"
            />
            <span>Modern Contemporary · Tropical Minimalist · Harmonia Student House Jatinangor</span>
          </div>
        </div>
      </section>
    </>
  );
}
