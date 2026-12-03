import React from 'react';
import { ImageCustomization, ShadowPreset, ImageAspectRatio, DEFAULT_IMAGE_CUSTOMIZATION } from '../types';
import { deleteCloudEntry, writeCloudEntry } from './cloudSync';

export const AUTHORIZED_USER_EMAIL = 'luis.delarosacosio@gmail.com';

export function hexToRgba(hex: string, opacityPercent: number): string {
  let cleanHex = hex.replace('#', '');
  if (cleanHex.length === 3) {
    cleanHex = cleanHex.split('').map((c) => c + c).join('');
  }
  const r = parseInt(cleanHex.substring(0, 2), 16) || 0;
  const g = parseInt(cleanHex.substring(2, 4), 16) || 0;
  const b = parseInt(cleanHex.substring(4, 6), 16) || 0;
  const a = Math.max(0, Math.min(1, opacityPercent / 100));
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

export function computeShadowFilter(config: ImageCustomization): string {
  switch (config.shadowPreset) {
    case 'none':
      return 'none';
    case 'subtle':
      return 'drop-shadow(0px 4px 10px rgba(0, 0, 0, 0.55))';
    case 'deep':
      return 'drop-shadow(0px 14px 30px rgba(0, 0, 0, 0.95))';
    case 'gold_glow':
      return 'drop-shadow(0px 0px 20px rgba(229, 184, 59, 0.65))';
    case 'emerald_cyber':
      return 'drop-shadow(0px 0px 18px rgba(16, 185, 129, 0.6))';
    case 'custom': {
      const color = hexToRgba(config.shadowColor || '#000000', config.shadowOpacity ?? 70);
      return `drop-shadow(${config.shadowX ?? 0}px ${config.shadowY ?? 6}px ${config.shadowBlur ?? 10}px ${color})`;
    }
    default:
      return 'none';
  }
}

export function getContainerAspectClass(aspectRatio?: ImageAspectRatio): string {
  switch (aspectRatio) {
    case 'auto':
      return 'aspect-auto min-h-[220px] max-h-[500px]';
    case '16/10':
      return 'aspect-[16/10]';
    case '4/3':
      return 'aspect-[4/3]';
    case '16/9':
      return 'aspect-[16/9]';
    case '1/1':
      return 'aspect-square';
    case '4/5':
      return 'aspect-[4/5]';
    case '3/4':
      return 'aspect-[3/4]';
    default:
      return 'aspect-[16/10] sm:aspect-[4/3]';
  }
}

export function computeContainerStyle(config?: ImageCustomization): React.CSSProperties {
  return {
    backgroundColor: config?.backgroundColor || '#0c1014',
  };
}

export function computeImageStyle(config?: ImageCustomization): React.CSSProperties {
  if (!config) {
    return {
      objectFit: 'cover',
      objectPosition: '50% 50%',
      transform: 'scale(1)',
      opacity: 1,
    };
  }

  const scale = (config.scale ?? 100) / 100;
  const offsetX = config.offsetX ?? 0;
  const offsetY = config.offsetY ?? 0;
  const opacity = Math.max(0.05, Math.min(1, (config.opacity ?? 100) / 100));
  const posX = config.positionX ?? 50;
  const posY = config.positionY ?? 50;
  const objectFit = config.objectFit ?? 'cover';
  const filter = computeShadowFilter(config);

  return {
    objectFit,
    objectPosition: `${posX}% ${posY}%`,
    transform: `scale(${scale}) translate(${offsetX}px, ${offsetY}px)`,
    opacity,
    filter: filter !== 'none' ? filter : undefined,
    willChange: 'transform, opacity, filter',
    transition: 'transform 0.2s ease-out, opacity 0.2s ease-out, filter 0.2s ease-out',
  };
}

const STORAGE_PREFIX = 'compas_img_custom_';

export function getSavedCustomization(systemKey: string): ImageCustomization {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${systemKey}`);
    if (raw) {
      return { ...DEFAULT_IMAGE_CUSTOMIZATION, ...JSON.parse(raw) };
    }
  } catch {
    // fallback
  }
  return { ...DEFAULT_IMAGE_CUSTOMIZATION };
}

export function saveCustomization(systemKey: string, config: ImageCustomization): void {
  const fullKey = `${STORAGE_PREFIX}${systemKey}`;
  try {
    localStorage.setItem(fullKey, JSON.stringify(config));
  } catch (err) {
    console.error('Failed to save image customization:', err);
  }
  void writeCloudEntry('image_custom', fullKey, config);
}

export function clearCustomization(systemKey: string): void {
  const fullKey = `${STORAGE_PREFIX}${systemKey}`;
  try {
    localStorage.removeItem(fullKey);
  } catch (err) {
    console.error('Failed to clear image customization:', err);
  }
  void deleteCloudEntry(fullKey);
}
