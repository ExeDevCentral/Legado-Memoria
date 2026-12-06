import { useState, useCallback } from 'react';
import { MotionConfig } from 'motion/react';
import { ArchiveNavbar } from './components/sections/ArchiveNavbar';
import { ArchiveHero } from './components/sections/ArchiveHero';
import { InteractiveVitrine } from './components/sections/InteractiveVitrine';
import { ArchiveCatalog } from './components/sections/ArchiveCatalog';
import { HistoricalTimeline } from './components/sections/HistoricalTimeline';
import { CuratorialPhilosophy } from './components/sections/CuratorialPhilosophy';
import { DonationProtocol } from './components/sections/DonationProtocol';
import { InstitutionalContact } from './components/sections/InstitutionalContact';
import { ArchiveFooter } from './components/sections/ArchiveFooter';
import { AccessibilityToolbar } from './components/ui/AccessibilityToolbar';
import { MuseumAmbient } from './components/effects/MuseumAmbient';
import { NoiseOverlay } from '@/components/fx';
import type { TimelineEra } from './data/archiveData';

export default function App() {
  const [selectedEra, setSelectedEra] = useState<TimelineEra | null>(null);
  const [requestedItemId, setRequestedItemId] = useState<string | null>(null);

  const handleSelectEra = useCallback((era: TimelineEra) => {
    setSelectedEra(era);
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('catalogo')?.scrollIntoView({
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  }, []);

  const handleClearEra = useCallback(() => {
    setSelectedEra(null);
  }, []);

  const handleInspectItem = useCallback((itemId: string) => {
    setRequestedItemId(itemId);
  }, []);

  const handleHandledRequestedItem = useCallback(() => {
    setRequestedItemId(null);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen pb-24 md:pb-0 bg-[#FAF6F0] text-[#1C1917] flex flex-col font-serif selection:bg-[#D4AF37]/30 selection:text-[#1C1917] relative">
        {/* Enlace de salto al contenido principal (WCAG 2.2 AA) */}
        <a href="#contenido-principal" className="skip-to-content">
          Saltar al contenido principal
        </a>

        {/* Motas doradas de museo */}
        <MuseumAmbient />
        <NoiseOverlay />

        {/* Barra de accesibilidad para lectura senior */}
        <AccessibilityToolbar />

        {/* Cabecera institucional */}
        <ArchiveNavbar />

        {/* Contenido exclusivo del museo y archivo patrimonial */}
        <main id="contenido-principal" tabIndex={-1} className="flex-1 focus:outline-hidden">
          <ArchiveHero />

          <div id="vitrina">
            <InteractiveVitrine onInspectItem={handleInspectItem} />
          </div>

          <ArchiveCatalog
            selectedEra={selectedEra}
            onClearEra={handleClearEra}
            requestedItemId={requestedItemId}
            onHandledRequestedItem={handleHandledRequestedItem}
          />

          <HistoricalTimeline
            activeEraPeriod={selectedEra?.period ?? null}
            onSelectEra={handleSelectEra}
          />

          <CuratorialPhilosophy />

          <DonationProtocol />

          <InstitutionalContact />
        </main>

        {/* Pie de página */}
        <ArchiveFooter />
      </div>
    </MotionConfig>
  );
}
