import { Language } from '../types';
import { getT } from '../data/translations';
import { deleteCloudEntry, writeCloudEntry } from './cloudSync';

export interface CardTextData {
  title: string;
  description: string;
  features: string[];
  buttonText: string;
}

export interface SectionTextData {
  sectionTitle: string;
  sectionSubtitle: string;
  residential: CardTextData;
  commercial: CardTextData;
  agricultural: CardTextData;
}

const STORAGE_PREFIX = 'compas_section_text_v2_';

export function getDefaultSectionTexts(language: Language): SectionTextData {
  const t = getT(language);
  const it = t.irrigationTable;

  return {
    sectionTitle: it.title,
    sectionSubtitle: it.subtitle,
    residential: {
      title: it.cards.residential.title,
      description: it.cards.residential.description,
      features: [...it.cards.residential.features],
      buttonText: it.cards.residential.button,
    },
    commercial: {
      title: it.cards.commercial.title,
      description: it.cards.commercial.description,
      features: [...it.cards.commercial.features],
      buttonText: it.cards.commercial.button,
    },
    agricultural: {
      title: it.cards.agricultural.title,
      description: it.cards.agricultural.description,
      features: [...it.cards.agricultural.features],
      buttonText: it.cards.agricultural.button,
    },
  };
}

export function getSavedSectionTexts(language: Language): SectionTextData {
  const defaults = getDefaultSectionTexts(language);
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${language}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      // If cached data contains obsolete legacy irrigation titles, migrate to current training defaults
      if (
        parsed.residential?.title?.includes('Irrigation House') ||
        parsed.residential?.title?.includes('Sistema de Riego')
      ) {
        return defaults;
      }

      return {
        sectionTitle: parsed.sectionTitle || defaults.sectionTitle,
        sectionSubtitle: parsed.sectionSubtitle || defaults.sectionSubtitle,
        residential: {
          title: parsed.residential?.title || defaults.residential.title,
          description: parsed.residential?.description || defaults.residential.description,
          features: Array.isArray(parsed.residential?.features) && parsed.residential.features.length > 0
            ? parsed.residential.features
            : defaults.residential.features,
          buttonText: parsed.residential?.buttonText || defaults.residential.buttonText,
        },
        commercial: {
          title: parsed.commercial?.title || defaults.commercial.title,
          description: parsed.commercial?.description || defaults.commercial.description,
          features: Array.isArray(parsed.commercial?.features) && parsed.commercial.features.length > 0
            ? parsed.commercial.features
            : defaults.commercial.features,
          buttonText: parsed.commercial?.buttonText || defaults.commercial.buttonText,
        },
        agricultural: {
          title: parsed.agricultural?.title || defaults.agricultural.title,
          description: parsed.agricultural?.description || defaults.agricultural.description,
          features: Array.isArray(parsed.agricultural?.features) && parsed.agricultural.features.length > 0
            ? parsed.agricultural.features
            : defaults.agricultural.features,
          buttonText: parsed.agricultural?.buttonText || defaults.agricultural.buttonText,
        },
      };
    }
  } catch (err) {
    console.error('Failed to parse saved section texts:', err);
  }
  return defaults;
}

export function saveSectionTexts(language: Language, data: SectionTextData): void {
  const fullKey = `${STORAGE_PREFIX}${language}`;
  try {
    localStorage.setItem(fullKey, JSON.stringify(data));
  } catch (err) {
    console.error('Failed to save section texts:', err);
  }
  void writeCloudEntry('section_text', fullKey, data);
}

export function resetSavedSectionTexts(language: Language): SectionTextData {
  const fullKey = `${STORAGE_PREFIX}${language}`;
  try {
    localStorage.removeItem(fullKey);
  } catch (err) {
    console.error('Failed to reset section texts:', err);
  }
  void deleteCloudEntry(fullKey);
  return getDefaultSectionTexts(language);
}
