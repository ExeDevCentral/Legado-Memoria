import { Bookmark, ChevronRight } from 'lucide-react';
import { ARCHIVE_ITEMS, TIMELINE_ERAS, type TimelineEra } from '../../data/archiveData';
import { filterItemsByEraPeriod } from '../../domain/archiveCatalog';

interface HistoricalTimelineProps {
  activeEraPeriod?: string | null;
  onSelectEra?: (era: TimelineEra) => void;
}

export function HistoricalTimeline({
  activeEraPeriod,
  onSelectEra,
}: HistoricalTimelineProps) {
  return (
    <section id="cronologia" className="py-16 md:py-24 bg-[#F4EFE6] border-b border-[#9E7B3B]/20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Title */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="font-cinzel text-xs font-bold tracking-widest text-[#856428] uppercase block mb-2">
            Cronología de las Piezas
          </span>
          <h2 className="text-3xl sm:text-4xl font-cinzel font-bold text-[#1C1917] mb-4">
            Cuatro Siglos de Historia Chilena
          </h2>
          <p className="text-lg font-serif text-[#57534E]">
            Un recorrido histórico a través de las grandes épocas representadas en los documentos, libros y obras de la colección. Seleccione una época para filtrar el catálogo curatorial.
          </p>
        </div>

        {/* Timeline Items */}
        <div className="relative border-l-2 border-[#9E7B3B]/40 ml-4 sm:ml-32 space-y-12">
          {TIMELINE_ERAS.map((era) => {
            const cataloguedCount = filterItemsByEraPeriod(ARCHIVE_ITEMS, era.period).length;
            const isActive = activeEraPeriod === era.period;

            return (
              <div key={era.period} className="relative pl-6 sm:pl-10 group">
                {/* Timeline Marker */}
                <div
                  aria-hidden="true"
                  className={`absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2 transition-colors ${
                    isActive
                      ? 'bg-[#6D2128] border-[#6D2128] scale-110'
                      : 'bg-[#FAF7F2] border-[#9E7B3B] group-hover:bg-[#6D2128] group-hover:border-[#6D2128]'
                  }`}
                />

                {/* Desktop Period Tag on the left */}
                <div className="hidden sm:block absolute -left-32 top-0 text-right w-24">
                  <span className="font-cinzel font-bold text-sm text-[#856428] block">
                    {era.period}
                  </span>
                  <span className="text-[11px] font-serif text-[#57534E]">
                    {era.piecesCount} en fondo
                  </span>
                </div>

                {/* Card Content */}
                <div
                  className={`bg-[#FFFFFF] p-6 rounded-lg border shadow-xs transition-all ${
                    isActive
                      ? 'border-[#6D2128] ring-1 ring-[#6D2128]/20'
                      : 'border-[#9E7B3B]/25 group-hover:border-[#9E7B3B]'
                  }`}
                >
                  {/* Mobile Period Tag */}
                  <div className="sm:hidden flex items-center justify-between text-xs font-cinzel text-[#856428] font-bold mb-2">
                    <span>{era.period}</span>
                    <span className="text-[11px] font-serif text-[#57534E]">{era.piecesCount} en fondo</span>
                  </div>

                  <span className="text-xs font-cinzel font-semibold tracking-wider text-[#6D2128] uppercase block mb-1">
                    {era.era}
                  </span>
                  <h3 className="font-cinzel text-xl font-bold text-[#1C1917] mb-2">
                    {era.title}
                  </h3>
                  <p className="text-sm font-serif text-[#44403C] leading-relaxed mb-4">
                    {era.description}
                  </p>

                  <div className="pt-3 border-t border-[#EFE8DB] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-serif">
                    <div className="flex items-center gap-2 text-[#856428]">
                      <Bookmark className="w-4 h-4 text-[#9E7B3B] shrink-0" aria-hidden="true" />
                      <span className="text-[#57534E]">Pieza emblemática:</span>
                      <span className="font-semibold text-[#1C1917]">{era.highlightItem}</span>
                    </div>

                    {onSelectEra && cataloguedCount > 0 && (
                      <button
                        type="button"
                        onClick={() => onSelectEra(era)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#FAF7F2] hover:bg-[#1C1917] text-[#6D2128] hover:text-[#FAF7F2] border border-[#9E7B3B]/40 font-cinzel text-[11px] font-bold tracking-wide transition-colors cursor-pointer self-start sm:self-auto"
                      >
                        <span>
                          Ver {cataloguedCount} {cataloguedCount === 1 ? 'ficha' : 'fichas'} en catálogo
                        </span>
                        <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
