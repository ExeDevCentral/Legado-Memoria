import { describe, it, expect } from 'vitest';
import { ARCHIVE_ITEMS, TIMELINE_ERAS } from '../data/archiveData';
import {
  normalizeArchiveText,
  extractPrimaryYear,
  parseEraPeriodRange,
  filterItemsByEraPeriod,
  filterArchiveItems,
  getCategoryCounts,
  formatArchivalCitation,
} from './archiveCatalog';

describe('archiveCatalog domain utilities', () => {
  describe('normalizeArchiveText', () => {
    it('strips Spanish diacritics and normalizes case and whitespace', () => {
      expect(normalizeArchiveText('  Códice Iluminado — Valparaíso  ')).toBe(
        'codice iluminado — valparaiso',
      );
      expect(normalizeArchiveText('Ñuble & Época')).toBe('nuble & epoca');
    });
  });

  describe('extractPrimaryYear & parseEraPeriodRange', () => {
    it('extracts the earliest 4-digit year from approximate and range strings', () => {
      expect(extractPrimaryYear('c. 1720–1750')).toBe(1720);
      expect(extractPrimaryYear('1818')).toBe(1818);
      expect(extractPrimaryYear('1823–1825')).toBe(1823);
      expect(extractPrimaryYear('Sin fecha')).toBeNull();
    });

    it('parses era period ranges accurately', () => {
      expect(parseEraPeriodRange('1600 – 1810')).toEqual([1600, 1810]);
      expect(parseEraPeriodRange('1810 – 1830')).toEqual([1810, 1830]);
      expect(parseEraPeriodRange('invalid')).toBeNull();
    });
  });

  describe('filterArchiveItems', () => {
    it('returns all archive items when no filters are active', () => {
      const results = filterArchiveItems(ARCHIVE_ITEMS, {});
      expect(results).toHaveLength(ARCHIVE_ITEMS.length);
    });

    it('filters by category and century simultaneously', () => {
      const results = filterArchiveItems(ARCHIVE_ITEMS, {
        category: 'libros',
        century: 'Siglo XVII',
      });
      expect(results.length).toBeGreaterThan(0);
      expect(results.every((item) => item.category === 'libros' && item.century === 'Siglo XVII')).toBe(
        true,
      );
    });

    it('matches accented Spanish terms with unaccented search queries', () => {
      const codiceResults = filterArchiveItems(ARCHIVE_ITEMS, { searchQuery: 'codice' });
      expect(codiceResults.some((item) => item.id === 'lib-000')).toBe(true);

      const mistralResults = filterArchiveItems(ARCHIVE_ITEMS, { searchQuery: 'desolacion' });
      expect(mistralResults.some((item) => item.id === 'lib-004')).toBe(true);

      const valpoResults = filterArchiveItems(ARCHIVE_ITEMS, { searchQuery: 'valparaiso' });
      expect(valpoResults.some((item) => item.id === 'art-002')).toBe(true);
    });

    it('matches by accession code and destination institution', () => {
      const codeMatch = filterArchiveItems(ARCHIVE_ITEMS, { searchQuery: 'CPH-DOC-1818-01' });
      expect(codeMatch).toHaveLength(1);
      expect(codeMatch[0].id).toBe('man-001');

      const museumMatch = filterArchiveItems(ARCHIVE_ITEMS, { searchQuery: 'Museo Maritimo' });
      expect(museumMatch.length).toBeGreaterThanOrEqual(2);
    });

    it('filters by historical timeline era period', () => {
      const independenceEra = TIMELINE_ERAS[1]; // 1810 – 1830
      const items = filterItemsByEraPeriod(ARCHIVE_ITEMS, independenceEra.period);
      expect(items.length).toBeGreaterThan(0);
      expect(items.every((item) => {
        const year = extractPrimaryYear(item.year);
        return year !== null && year >= 1810 && year <= 1830;
      })).toBe(true);
    });
  });

  describe('getCategoryCounts', () => {
    it('sums all categories accurately to total item count', () => {
      const counts = getCategoryCounts(ARCHIVE_ITEMS);
      const sum =
        counts.jarrones +
        counts.libros +
        counts.arte +
        counts.manuscritos +
        counts.maquinaria;
      expect(counts.all).toBe(ARCHIVE_ITEMS.length);
      expect(sum).toBe(ARCHIVE_ITEMS.length);
    });
  });

  describe('formatArchivalCitation', () => {
    const sampleItem = ARCHIVE_ITEMS.find((item) => item.id === 'man-001')!;
    const fixedDate = new Date(Date.UTC(2026, 10, 29)); // 29 de noviembre de 2026

    it('formats Archivo Nacional / ISO 690 citation with accession code and date', () => {
      const citation = formatArchivalCitation(sampleItem, 'archivo-nacional', fixedDate);
      expect(citation).toContain('CPH-DOC-1818-01');
      expect(citation).toContain('Proclama Original de la Independencia de Chile');
      expect(citation).toContain('29 de noviembre de 2026');
      expect(citation).toContain('https://coleccion-patrimonial-chile.vercel.app/#catalogo');
    });

    it('formats Chicago style citation with guillemets and provenance location', () => {
      const citation = formatArchivalCitation(sampleItem, 'chicago', fixedDate);
      expect(citation).toContain('«Proclama Original de la Independencia de Chile»');
      expect(citation).toContain('Santiago de Chile');
      expect(citation).toContain('CPH-DOC-1818-01');
    });

    it('formats structured Ficha Curatorial plain text including dimensions', () => {
      const citation = formatArchivalCitation(sampleItem, 'ficha', fixedDate);
      expect(citation).toContain('FICHA CURATORIAL · CPH-DOC-1818-01');
      expect(citation).toContain('Dimensiones: 44.0 × 31.0 cm');
      expect(citation).toContain('Destino institucional previsto:');
    });
  });
});
