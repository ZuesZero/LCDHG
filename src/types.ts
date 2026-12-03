export type Language = 'EN' | 'ES';

export type NavTab = 'TACTICAL' | 'ARSENAL' | 'MISSIONS' | 'COMMS';

export type ThreatLevel = 'NOMINAL' | 'ELEVATED' | 'SEVERE';

export type OperationStatus = 'IN PROGRESS' | 'COMPLETED' | 'CRITICAL';

export type SubsystemIntegrity = 'OPTIMAL' | 'DEGRADED' | 'CRITICAL';

export type ActivityStatus = 'IN PROGRESS' | 'SCHEDULED' | 'COMPLETED' | 'URGENT';

export type ActivityPriority = 'HIGH PRIORITY' | 'ROUTINE' | 'OPTIMAL' | 'URGENT';

export interface ActivityLogItem {
  id: string;
  activity: string;
  activityKey?: string;
  icon: 'target' | 'radar' | 'alert-triangle' | 'cpu' | 'droplet' | 'calendar' | 'wrench' | 'leaf' | 'dumbbell' | 'users' | 'heart' | 'flame';
  status: ActivityStatus | OperationStatus;
  scheduleText: string;
  scheduleKey?: string;
  timestampSeconds?: number;
  priority: ActivityPriority | ThreatLevel;
  details?: string;
  sector?: string;
  category?: 'SURVEY' | 'IRRIGATION' | 'MAINTENANCE' | 'FERTILIZATION' | 'DIAGNOSTIC' | 'EXERCISE' | 'SOCIAL' | 'TEAMWORK';
}

export interface SubsystemItem {
  id: string;
  name: string;
  nameKey: 'perimeter_shields' | 'weaponry_systems' | 'propulsion_drive' | 'life_support';
  icon: 'shield' | 'swords' | 'rocket' | 'cross';
  integrity: SubsystemIntegrity;
  powerLoad: string;
  powerLoadKey: 'low' | 'standby' | 'elevated' | 'nominal';
  powerPercentage: number;
  lastCheckSeconds: number;
  efficiency: string;
}

export interface DeploymentItem {
  id: string;
  title: string;
  subtitle: string;
  placeholderText: string;
  type: 'drone' | 'cyber' | 'irrigation';
  progress: number;
  status: 'ACTIVE' | 'STANDBY';
  updatedText: string;
  updatedKey: 'just_now' | '1d_ago';
  hasLiveApp: boolean;
  metrics: {
    label: string;
    value: string;
  }[];
  description: string;
  sector: string;
}

export interface ShowcaseSlide {
  id: string;
  category: string;
  badge: string;
  title: string;
  subtitle: string;
  actionText?: string;
  imageUrl: string;
  isCustom?: boolean;
  createdAt?: number;
}

export type ShadowPreset = 'none' | 'subtle' | 'deep' | 'gold_glow' | 'emerald_cyber' | 'custom';

export type ImageAspectRatio = 'auto' | '16/10' | '4/3' | '16/9' | '1/1' | '4/5' | '3/4';

export interface ImageCustomization {
  imageUrl?: string;
  scale: number; // 20 to 300 (percent)
  objectFit: 'cover' | 'contain' | 'fill' | 'scale-down';
  aspectRatio?: ImageAspectRatio;
  positionX: number; // 0 to 100 (%)
  positionY: number; // 0 to 100 (%)
  offsetX: number; // -200 to 200 (px)
  offsetY: number; // -200 to 200 (px)
  opacity: number; // 10 to 100 (%)
  backgroundColor?: string;
  blurBackdrop?: boolean;
  shadowPreset: ShadowPreset;
  shadowBlur: number; // 0 to 50 (px)
  shadowColor: string; // hex string e.g. #000000 or #e5b83b
  shadowOpacity: number; // 0 to 100 (%)
  shadowX: number; // -30 to 30 (px)
  shadowY: number; // -30 to 30 (px)
}

export const DEFAULT_IMAGE_CUSTOMIZATION: ImageCustomization = {
  scale: 100,
  objectFit: 'cover',
  aspectRatio: '4/3',
  positionX: 50,
  positionY: 50,
  offsetX: 0,
  offsetY: 0,
  opacity: 100,
  backgroundColor: '#0c1014',
  blurBackdrop: true,
  shadowPreset: 'none',
  shadowBlur: 10,
  shadowColor: '#000000',
  shadowOpacity: 70,
  shadowX: 0,
  shadowY: 6,
};
