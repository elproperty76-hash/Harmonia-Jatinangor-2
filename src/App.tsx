/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { BookingSection } from './components/BookingSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GallerySection } from './components/GallerySection';
import { HeroAndAbout } from './components/HeroAndAbout';
import { WhatsAppIcon } from './components/Icons';
import { LegalSpecsRoiSection } from './components/LegalSpecsRoiSection';
import { LightboxModal } from './components/LightboxModal';
import { LocationSection } from './components/LocationSection';
import { MobileQuickNav, Navbar } from './components/Navbar';
import { UnitSpecsSection } from './components/UnitSpecsSection';
import {
  BlockId,
  buildWhatsappUrl,
  GALLERY_ITEMS,
  HERO_DATA,
} from './data/harmoniaData';

const SECTION_IDS = [
  'tentang',
  'unit-denah',
  'galeri',
  'lokasi',
  'legalitas',
  'estimasi-roi',
  'booking',
];

const THEME_STORAGE_KEY = 'harmonia_theme';

function getInitialTheme(): 'light' | 'dark' {
  if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) {
    return 'dark';
  }
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore storage read error
  }
  if (
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  ) {
    return 'dark';
  }
  return 'light';
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme);
  const [selectedBlock, setSelectedBlock] = useState<BlockId>('A');
  const [activeSection, setActiveSection] = useState<string>('tentang');
  const [lightbox, setLightbox] = useState<{
    isOpen: boolean;
    src: string;
    title: string;
    caption?: string;
    galleryIndex: number | null;
  }>({
    isOpen: false,
    src: '',
    title: '',
    caption: undefined,
    galleryIndex: null,
  });

  useEffect(() => {
    const elements = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    if (elements.length === 0 || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0.01 },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // ignore storage write error
      }
      return next;
    });
  }, []);

  const handleBookingClick = useCallback((block?: BlockId) => {
    if (block) setSelectedBlock(block);
    const el = document.getElementById('booking');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const handleOpenLightbox = useCallback(
    (src: string, title: string, caption?: string) => {
      setLightbox({
        isOpen: true,
        src,
        title,
        caption,
        galleryIndex: null,
      });
    },
    [],
  );

  const handleOpenGalleryLightbox = useCallback((index: number) => {
    const item = GALLERY_ITEMS[index];
    if (!item) return;
    setLightbox({
      isOpen: true,
      src: item.image,
      title: item.title,
      galleryIndex: index,
    });
  }, []);

  const handlePrevGallery =
    lightbox.galleryIndex === null
      ? undefined
      : () => {
          const prevIdx =
            (lightbox.galleryIndex! - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length;
          handleOpenGalleryLightbox(prevIdx);
        };

  const handleNextGallery =
    lightbox.galleryIndex === null
      ? undefined
      : () => {
          const nextIdx = (lightbox.galleryIndex! + 1) % GALLERY_ITEMS.length;
          handleOpenGalleryLightbox(nextIdx);
        };

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#FAFAFA] dark:bg-[#0B1120] text-[#1C2A44] dark:text-slate-100 overflow-x-clip transition-colors duration-200">
        <Navbar
          activeSection={activeSection}
          onBookingClick={() => handleBookingClick()}
          theme={theme}
          onToggleTheme={handleToggleTheme}
        />

        <main className="flex-1">
          <HeroAndAbout onBookingClick={() => handleBookingClick()} />
          <UnitSpecsSection
            selectedBlock={selectedBlock}
            onSelectBlock={setSelectedBlock}
            onBookBlock={(block) => handleBookingClick(block)}
            onOpenLightbox={handleOpenLightbox}
          />
          <GallerySection onOpenLightboxByIndex={handleOpenGalleryLightbox} />
          <LocationSection onOpenLightbox={handleOpenLightbox} />
          <LegalSpecsRoiSection
            onOpenLightbox={handleOpenLightbox}
            onBookBlock={(block) => handleBookingClick(block)}
          />
          <BookingSection
            selectedBlock={selectedBlock}
            onSelectBlock={setSelectedBlock}
            onOpenLightbox={handleOpenLightbox}
          />
        </main>

        <footer className="bg-[#1C2A44] dark:bg-[#070B14] text-white border-t border-white/10 dark:border-slate-800 pb-20 md:pb-0">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <img
                src={HERO_DATA.logoDark}
                alt="Harmonia Jatinangor 2"
                referrerPolicy="no-referrer"
                className="h-14 w-auto object-contain rounded-md"
              />
              <div className="text-xs sm:text-sm text-white/80 space-y-0.5">
                <p className="font-semibold text-white">
                  {HERO_DATA.producedBy} · {HERO_DATA.developedBy}
                </p>
                <p>Jl. Cikuda, Jatinangor · Ring 1 UNPAD &amp; ITB</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-5 text-xs sm:text-sm text-white/80">
              <a href="#tentang" className="hover:text-[#F2BA36] transition-colors">
                Tentang
              </a>
              <a href="#unit-denah" className="hover:text-[#F2BA36] transition-colors">
                Unit &amp; Denah
              </a>
              <a href="#galeri" className="hover:text-[#F2BA36] transition-colors">
                Galeri
              </a>
              <a href="#lokasi" className="hover:text-[#F2BA36] transition-colors">
                Lokasi
              </a>
              <a href="#estimasi-roi" className="hover:text-[#F2BA36] transition-colors">
                Estimasi ROI
              </a>
              <a
                href="#booking"
                className="hover:text-[#F2BA36] transition-colors font-semibold text-[#F2BA36]"
              >
                Booking Unit
              </a>
              <a
                href={buildWhatsappUrl(
                  'Assalamualaikum Tim Harmonia Student House Jatinangor, saya ingin menanyakan ketersediaan unit Ekspansi Tahap 2.',
                )}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Hubungi WhatsApp"
                title="Hubungi via WhatsApp"
                className="inline-flex items-center justify-center w-10 h-10 min-w-[40px] min-h-[40px] rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white transition-colors"
              >
                <WhatsAppIcon className="w-5 h-5" />
              </a>
            </div>
          </div>
        </footer>

        <MobileQuickNav
          activeSection={activeSection}
          onBookingClick={() => handleBookingClick()}
        />

        <LightboxModal
          isOpen={lightbox.isOpen}
          imageSrc={lightbox.src}
          title={lightbox.title}
          caption={lightbox.caption}
          counterText={
            lightbox.galleryIndex === null
              ? undefined
              : `${lightbox.galleryIndex + 1} / ${GALLERY_ITEMS.length}`
          }
          onClose={() => setLightbox((prev) => ({ ...prev, isOpen: false }))}
          onPrev={handlePrevGallery}
          onNext={handleNextGallery}
        />
      </div>
    </ErrorBoundary>
  );
}
