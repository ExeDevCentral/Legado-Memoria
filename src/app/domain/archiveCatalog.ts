import type { ArchiveItem } from '../data/archiveData';

export type ArchiveCategoryFilter = 'all' | ArchiveItem['category'];
export type ArchiveCenturyFilter = 'all' | ArchiveItem['century'];
export type CitationStyle = 'archivo-nacional' | 'chicago' | 'ficha';

export interface ArchiveFilterCriteria {
  category?: ArchiveCategoryFilter;
  century?: ArchiveCenturyFilter;
  eraPeriod?: string | null;
  searchQuery?: string;
}

const ARCHIVE_CANONICAL_URL = 'https://coleccion-patrimonial-chile.vercel.app/#catalogo';

const SPANISH_MONTHS = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
] as const;

/**
 * Normalizes Spanish archival text for accent- and case-insensitive matching.
 */
export function normalizeArchiveText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Extracts the earliest 4-digit year from a historical date string
 * (e.g. "c. 1720–1750" -> 1720, "1818" -> 1818).
 */
export function extractPrimaryYear(yearLabel: string): number | null {
  const match = yearLabel.match(/\b(1\d{3}|20\d{2})\b/);
  return match ? Number(match[1]) : null;
}

/**
 * Parses an era period string (e.g. "1810 – 1830") into an inclusive [start, end] tuple.
 */
export function parseEraPeriodRange(period: string): [number, number] | null {
  const matches = period.match(/\b(1\d{3}|20\d{2})\b/g);
  if (!matches || matches.length < 2) return null;
  const start = Number(matches[0]);
  const end = Number(matches[1]);
  return start <= end ? [start, end] : [end, start];
}

/**
 * Returns items whose primary year falls within a TimelineEra period range.
 */
export function filterItemsByEraPeriod(
  items: readonly ArchiveItem[],
  period: string,
): ArchiveItem[] {
  const range = parseEraPeriodRange(period);
  if (!range) return [...items];
  const [start, end] = range;

  return items.filter((item) => {
    const year = extractPrimaryYear(item.year);
    if (year === null) return false;
    return year >= start && year <= end;
  });
}

/**
 * Filters archival collection items by category, century, optional era period,
 * and accent-insensitive search query across curatorial fields.
 */
export function filterArchiveItems(
  items: readonly ArchiveItem[],
  criteria: ArchiveFilterCriteria,
): ArchiveItem[] {
  const category = criteria.category ?? 'all';
  const century = criteria.century ?? 'all';
  const eraRange = criteria.eraPeriod ? parseEraPeriodRange(criteria.eraPeriod) : null;
  const normalizedQuery = normalizeArchiveText(criteria.searchQuery ?? '');

  return items.filter((item) => {
    if (category !== 'all' && item.category !== category) {
      return false;
    }

    if (century !== 'all' && item.century !== century) {
      return false;
    }

    if (eraRange) {
      const year = extractPrimaryYear(item.year);
      if (year === null || year < eraRange[0] || year > eraRange[1]) {
        return false;
      }
    }

    if (!normalizedQuery) {
      return true;
    }

    const searchableFields = [
      item.title,
      item.subtitle ?? '',
      item.author,
      item.code,
      item.year,
      item.century,
      item.description,
      item.provenance,
      item.materials,
      item.destinationInstitution,
      ...item.tags,
    ];

    return searchableFields.some((field) =>
      normalizeArchiveText(field).includes(normalizedQuery),
    );
  });
}

/**
 * Computes item counts for 'all' and each archival category.
 */
export function getCategoryCounts(
  items: readonly ArchiveItem[],
): Record<ArchiveCategoryFilter, number> {
  const counts: Record<ArchiveCategoryFilter, number> = {
    all: items.length,
    jarrones: 0,
    libros: 0,
    arte: 0,
    manuscritos: 0,
    maquinaria: 0,
  };

  for (const item of items) {
    counts[item.category] += 1;
  }

  return counts;
}

/**
 * Formats a scholarly or curatorial citation for an archival piece.
 */
export function formatArchivalCitation(
  item: ArchiveItem,
  style: CitationStyle,
  accessDate: Date = new Date(),
): string {
  const day = accessDate.getUTCDate();
  const month = SPANISH_MONTHS[accessDate.getUTCMonth()];
  const year = accessDate.getUTCFullYear();
  const formattedDate = `${day} de ${month} de ${year}`;

  switch (style) {
    case 'archivo-nacional':
      return `${item.author.toUpperCase()}. ${item.title} (${item.year}). Registro ${item.code}. Colección Patrimonial & Archivo Histórico — Chile. Destino institucional previsto: ${item.destinationInstitution}. [Consulta: ${formattedDate}]. Disponible en: ${ARCHIVE_CANONICAL_URL}`;

    case 'chicago':
      return `${item.author}. «${item.title}». ${item.year}. ${item.materials} Código de inventario ${item.code}. Colección Patrimonial & Archivo Histórico, Santiago de Chile. Consultado el ${formattedDate}.`;

    case 'ficha': {
      const lines = [
        `FICHA CURATORIAL · ${item.code}`,
        `Pieza: ${item.title}`,
        `Autor / Taller: ${item.author}`,
        `Datación: ${item.year} (${item.century})`,
        `Categoría: ${item.categoryLabel}`,
        ...(item.dimensions ? [`Dimensiones: ${item.dimensions}`] : []),
        `Materiales: ${item.materials}`,
        `Procedencia: ${item.provenance}`,
        `Conservación: ${item.conservationBadge} — ${item.conservationState}`,
        `Destino institucional previsto: ${item.destinationInstitution}`,
        `Fuente: Colección Patrimonial & Archivo Histórico — Chile (${ARCHIVE_CANONICAL_URL})`,
      ];
      return lines.join('\n');
    }
  }
}
