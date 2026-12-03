import { ImageCustomization, DEFAULT_IMAGE_CUSTOMIZATION } from '../types';
import { writeCloudEntry } from './cloudSync';
import heroImg from '../assets/images/bosque_colomos_hero_1795755713320.jpg';
import coachLuisImg from '../assets/images/coach_luis_delarosa_1795755713859.jpg';
import coachCarlosImg from '../assets/images/coach_carlos_mendoza_1795755713079.jpg';
import coachAlejandroImg from '../assets/images/coach_alejandro_vega_1795755714103.jpg';
import coachDiegoImg from '../assets/images/coach_diego_santillan_1795755714457.jpg';

export type ActivityKey = 'calisthenics' | 'running' | 'box' | 'mma' | 'recreative';

export interface BosqueHeroContent {
  eyebrowEs: string;
  eyebrowEn: string;
  titlePrefix: string;
  titleHighlight: string;
  descriptionEs: string;
  descriptionEn: string;
}

export interface BosqueSectionHeading {
  eyebrowEs: string;
  eyebrowEn: string;
  titleEs: string;
  titleEn: string;
  subtitleEs?: string;
  subtitleEn?: string;
}

export interface ActivityContent {
  id: ActivityKey;
  titleEs: string;
  titleEn: string;
  scheduleEs: string;
  scheduleEn: string;
  levelEs: string;
  levelEn: string;
  leadCoach: string;
  summaryEs: string;
  summaryEn: string;
  focusEs: string[];
  focusEn: string[];
  gearEs: string;
  gearEn: string;
}

export interface CoachProfile {
  id: string;
  name: string;
  defaultImage: string;
  roleEs: string;
  roleEn: string;
  specialtyEs: string;
  specialtyEn: string;
  experienceEs: string;
  experienceEn: string;
  bioEs: string;
  bioEn: string;
}

export const DEFAULT_HERO_IMAGE = heroImg;

export const DEFAULT_BOSQUE_HERO: BosqueHeroContent = {
  eyebrowEs: 'Sede Principal · Dojo Al Aire Libre · Guadalajara',
  eyebrowEn: 'Headquarters · Outdoor Training Dojo · Guadalajara',
  titlePrefix: 'Bosque Colomos',
  titleHighlight: 'Training',
  descriptionEs:
    'Entrenamiento real bajo los árboles del Bosque Los Colomos. Combinamos fuerza de calistenia, fondo en pista y sendero, técnica de boxeo y MMA, junto con actividades recreativas que fortalecen la disciplina y hermandad.',
  descriptionEn:
    'Real outdoor conditioning beneath the canopy of Bosque Los Colomos. We combine calisthenics strength, trail running, boxing and MMA fundamentals, plus recreative challenges built to forge discipline and brotherhood.',
};

export const DEFAULT_ACTIVITIES_HEADING: BosqueSectionHeading = {
  eyebrowEs: 'Programa de Entrenamiento',
  eyebrowEn: 'Training Disciplines',
  titleEs: 'Actividades que Realizamos',
  titleEn: 'Activities Performed',
  subtitleEs: 'Selecciona una disciplina para ver horarios, enfoque y equipo requerido.',
  subtitleEn: 'Select a discipline to inspect schedule, training focus, and required gear.',
};

export const DEFAULT_COACHES_HEADING: BosqueSectionHeading = {
  eyebrowEs: 'Cuerpo Técnico y Liderazgo',
  eyebrowEn: 'Coaching Roster & Leadership',
  titleEs: 'Nuestros Coaches',
  titleEn: 'Our Coaches',
};

export const DEFAULT_ACTIVITIES: ActivityContent[] = [
  {
    id: 'calisthenics',
    titleEs: 'Calistenia',
    titleEn: 'Calisthenics',
    scheduleEs: 'Lun - Vie · 06:30 & 18:30',
    scheduleEn: 'Mon - Fri · 06:30 & 18:30',
    levelEs: 'Todos los niveles',
    levelEn: 'All levels',
    leadCoach: 'Luis De La Rosa',
    summaryEs:
      'Entrenamiento funcional con peso corporal en barras, paralelas y anillas dentro del dojo al aire libre. Desarrolla fuerza relativa, control corporal y disciplina progresiva.',
    summaryEn:
      'Bodyweight functional training on pull-up bars, dip stations, and rings inside our outdoor dojo. Build relative strength, body control, and progressive discipline.',
    focusEs: [
      'Dominadas estrictas, fondos y progresiones de muscle-up',
      'Fuerza de core, postura y estabilidad articular',
      'Circuitos de resistencia muscular en equipo',
    ],
    focusEn: [
      'Strict pull-ups, dips, and muscle-up progressions',
      'Core strength, posture, and joint stability',
      'Team-based muscular endurance circuits',
    ],
    gearEs: 'Guantes o magnesio líquido, agua y toalla deportiva.',
    gearEn: 'Chalk or grips, water bottle, and training towel.',
  },
  {
    id: 'running',
    titleEs: 'Running',
    titleEn: 'Running',
    scheduleEs: 'Mar, Jue y Sáb · 07:00',
    scheduleEn: 'Tue, Thu & Sat · 07:00',
    levelEs: '5K · 10K · Trail',
    levelEn: '5K · 10K · Trail',
    leadCoach: 'Alejandro Vega',
    summaryEs:
      'Rutas por senderos de tierra y pista de arcilla bajo el bosque. Trabajo de cadencia, intervalos aeróbicos y técnica de pisada para fortalecer pulmón y resistencia mental.',
    summaryEn:
      'Dirt trails and clay-track runs beneath the forest canopy. Cadence drills, aerobic intervals, and stride mechanics designed to build lung capacity and grit.',
    focusEs: [
      'Intervalos de ritmo y cuestas en terreno natural',
      'Técnica de respiración nasal y eficiencia de zancada',
      'Fondos grupales sabatinos por circuito completo',
    ],
    focusEn: [
      'Pace intervals and natural hill sprints',
      'Nasal breathing control and stride efficiency',
      'Saturday group distance runs across the park loop',
    ],
    gearEs: 'Tenis de trail o running con buen agarre e hidratación.',
    gearEn: 'Trail or running shoes with solid grip and hydration.',
  },
  {
    id: 'box',
    titleEs: 'Entrenamiento de Box',
    titleEn: 'Box Training',
    scheduleEs: 'Lun, Mié y Vie · 19:00',
    scheduleEn: 'Mon, Wed & Fri · 19:00',
    levelEs: 'Técnico & Acondicionamiento',
    levelEn: 'Technical & Conditioning',
    leadCoach: 'Carlos Mendoza',
    summaryEs:
      'Fundamentos de boxeo clásico enfocados en juego de pies, guardia sólida, combinaciones rápidas y defensa defensiva con manoplas y sombra táctica.',
    summaryEn:
      'Classic boxing fundamentals centered on footwork, tight guard, crisp combinations, and defensive head movement with focus mitts and tactical shadowboxing.',
    focusEs: [
      'Trabajo de sombra, desplazamientos laterales y pivotes',
      'Combinaciones con manoplas y precisión de golpeo',
      'Saltos de cuerda y acondicionamiento anaeróbico por rounds',
    ],
    focusEn: [
      'Shadowboxing, lateral footwork, and defensive pivots',
      'Pad work combinations and punch precision',
      'Jump rope intervals and round-based anaerobic conditioning',
    ],
    gearEs: 'Vendas de 4.5 m, guantes de box (14–16 oz) y protector bucal.',
    gearEn: 'Hand wraps (180 in), boxing gloves (14–16 oz), and mouthguard.',
  },
  {
    id: 'mma',
    titleEs: 'Peleas de MMA',
    titleEn: 'MMA Fights',
    scheduleEs: 'Mié, Vie y Sáb · 08:30',
    scheduleEn: 'Wed, Fri & Sat · 08:30',
    levelEs: 'Sparring Controlado & Grappling',
    levelEn: 'Controlled Sparring & Grappling',
    leadCoach: 'Diego Santillán',
    summaryEs:
      'Integración de striking, clinch grecorromano, derribos y control en piso. Sesiones técnicas y sparring supervisado bajo respeto estricto y seguridad entre compañeros.',
    summaryEn:
      'Integration of striking, Greco-Roman clinch, takedowns, and ground control. Technical drills and supervised sparring built on mutual respect and safety.',
    focusEs: [
      'Transiciones de pie a derribo y defensa contra pared',
      'Control posicional, escapes y sumisiones básicas',
      'Sparring ligero técnico supervisado por coaches',
    ],
    focusEn: [
      'Striking-to-takedown transitions and cage/wall defense',
      'Positional ground control, escapes, and fundamental submissions',
      'Coach-supervised light technical sparring rounds',
    ],
    gearEs: 'Guantillas de MMA, espinilleras, bucal y licra deportiva.',
    gearEn: 'MMA sparring gloves, shin guards, mouthguard, and rashguard.',
  },
  {
    id: 'recreative',
    titleEs: 'Actividades Recreativas',
    titleEn: 'Recreative Activities',
    scheduleEs: 'Sáb y Dom · 09:30',
    scheduleEn: 'Sat & Sun · 09:30',
    levelEs: 'Comunidad & Hermandad',
    levelEn: 'Community & Brotherhood',
    leadCoach: 'Luis De La Rosa & Staff',
    summaryEs:
      'Dinámicas grupales para fortalecer la hermandad: relevos de fuerza, retos de equipo, caminatas regenerativas, movilidad al aire libre y jornadas de labor comunitaria.',
    summaryEn:
      'Group challenges built to forge brotherhood: team strength relays, outdoor mobility circles, recovery hikes, and community service initiatives.',
    focusEs: [
      'Relevos cooperativos y pruebas de liderazgo en equipo',
      'Sesiones de movilidad, estiramiento y respiración grupal',
      'Caminatas ecológicas y convivencia de nuevos integrantes',
    ],
    focusEn: [
      'Cooperative relays and team leadership challenges',
      'Group mobility, recovery stretching, and breathwork',
      'Forest walks and onboarding meetups for new members',
    ],
    gearEs: 'Ropa cómoda, gorra o bloqueador y disposición para trabajar en equipo.',
    gearEn: 'Comfortable athletic wear, sun protection, and team spirit.',
  },
];

export const DEFAULT_COACHES: CoachProfile[] = [
  {
    id: 'luis-delarosa',
    name: 'Luis De La Rosa',
    defaultImage: coachLuisImg,
    roleEs: 'Fundador & Head Coach de Calistenia',
    roleEn: 'Founder & Head Calisthenics Coach',
    specialtyEs: 'Calistenia · Liderazgo · Actividades Recreativas',
    specialtyEn: 'Calisthenics · Leadership · Recreative Activities',
    experienceEs: '10+ años formando atletas',
    experienceEn: '10+ years coaching athletes',
    bioEs:
      'Impulsor del dojo en Bosque Los Colomos. Enfocado en forjar disciplina física, carácter y hermandad en cada entrenamiento matutino.',
    bioEn:
      'Lead organizer at Bosque Los Colomos dojo. Dedicated to forging physical discipline, character, and brotherhood in every morning session.',
  },
  {
    id: 'carlos-mendoza',
    name: 'Carlos Mendoza',
    defaultImage: coachCarlosImg,
    roleEs: 'Coach Principal de Boxeo',
    roleEn: 'Head Boxing Coach',
    specialtyEs: 'Boxeo Técnico · Manoplas · Defensa',
    specialtyEn: 'Technical Boxing · Pad Work · Defense',
    experienceEs: '8 años en ring y esquina',
    experienceEn: '8 years ring & corner experience',
    bioEs:
      'Especialista en fundamentos de guardia, desplazamientos y potencia controlada. Guía tanto a principiantes como a peleadores experimentados.',
    bioEn:
      'Specialist in guard mechanics, footwork, and controlled power. Guides both first-time boxers and seasoned fighters.',
  },
  {
    id: 'alejandro-vega',
    name: 'Alejandro Vega',
    defaultImage: coachAlejandroImg,
    roleEs: 'Coach de Running & Resistencia',
    roleEn: 'Running & Endurance Coach',
    specialtyEs: 'Trail Running · Intervalos · Acondicionamiento',
    specialtyEn: 'Trail Running · Intervals · Conditioning',
    experienceEs: '7 años en atletismo de fondo',
    experienceEn: '7 years endurance athletics',
    bioEs:
      'Corredor de montaña y preparador de resistencia aeróbica. Diseña los circuitos semanales por los senderos de Colomos.',
    bioEn:
      'Trail runner and aerobic conditioning coach. Designs weekly pace intervals and distance loops across Colomos trails.',
  },
  {
    id: 'diego-santillan',
    name: 'Diego Santillán',
    defaultImage: coachDiegoImg,
    roleEs: 'Coach de MMA & Lucha',
    roleEn: 'MMA & Grappling Coach',
    specialtyEs: 'MMA · Lucha Grecorromana · Control en Piso',
    specialtyEn: 'MMA · Greco-Roman Wrestling · Ground Control',
    experienceEs: '9 años en artes marciales mixtas',
    experienceEn: '9 years mixed martial arts',
    bioEs:
      'Instructor certificado de combate mixto y lucha cuerpo a cuerpo. Prioriza la técnica limpia, el control emocional y el sparring seguro.',
    bioEn:
      'Certified mixed martial arts and wrestling instructor. Prioritizes clean technique, composure, and safe controlled sparring.',
  },
];

export const DEFAULT_COACH_IMAGE_CONFIG: ImageCustomization = {
  ...DEFAULT_IMAGE_CUSTOMIZATION,
  aspectRatio: '1/1',
  objectFit: 'cover',
  positionX: 50,
  positionY: 15,
};

export const DEFAULT_HERO_IMAGE_CONFIG: ImageCustomization = {
  ...DEFAULT_IMAGE_CUSTOMIZATION,
  aspectRatio: '16/9',
  objectFit: 'cover',
  positionX: 50,
  positionY: 50,
};

const KEYS = {
  hero: 'compas_bosque_hero_v1',
  activitiesHeading: 'compas_bosque_activities_heading_v1',
  activities: 'compas_bosque_activities_v1',
  coachesHeading: 'compas_bosque_coaches_heading_v1',
  coaches: 'compas_bosque_coaches_v1',
};

export function loadBosqueHero(): BosqueHeroContent {
  try {
    const raw = localStorage.getItem(KEYS.hero);
    if (raw) return { ...DEFAULT_BOSQUE_HERO, ...JSON.parse(raw) };
  } catch {
    // ignore
  }
  return { ...DEFAULT_BOSQUE_HERO };
}

export function saveBosqueHero(hero: BosqueHeroContent): void {
  try {
    localStorage.setItem(KEYS.hero, JSON.stringify(hero));
  } catch (err) {
    console.error('Failed to save Bosque hero content:', err);
  }
  void writeCloudEntry('page_config', KEYS.hero, hero);
}

export function loadActivitiesHeading(): BosqueSectionHeading {
  try {
    const raw = localStorage.getItem(KEYS.activitiesHeading);
    if (raw) return { ...DEFAULT_ACTIVITIES_HEADING, ...JSON.parse(raw) };
  } catch {
    // ignore
  }
  return { ...DEFAULT_ACTIVITIES_HEADING };
}

export function saveActivitiesHeading(heading: BosqueSectionHeading): void {
  try {
    localStorage.setItem(KEYS.activitiesHeading, JSON.stringify(heading));
  } catch (err) {
    console.error('Failed to save activities heading:', err);
  }
  void writeCloudEntry('page_config', KEYS.activitiesHeading, heading);
}

export function loadCoachesHeading(): BosqueSectionHeading {
  try {
    const raw = localStorage.getItem(KEYS.coachesHeading);
    if (raw) return { ...DEFAULT_COACHES_HEADING, ...JSON.parse(raw) };
  } catch {
    // ignore
  }
  return { ...DEFAULT_COACHES_HEADING };
}

export function saveCoachesHeading(heading: BosqueSectionHeading): void {
  try {
    localStorage.setItem(KEYS.coachesHeading, JSON.stringify(heading));
  } catch (err) {
    console.error('Failed to save coaches heading:', err);
  }
  void writeCloudEntry('page_config', KEYS.coachesHeading, heading);
}

export function loadActivities(): ActivityContent[] {
  try {
    const raw = localStorage.getItem(KEYS.activities);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  return DEFAULT_ACTIVITIES.map((a) => ({ ...a, focusEs: [...a.focusEs], focusEn: [...a.focusEn] }));
}

export function saveActivities(activities: ActivityContent[]): void {
  try {
    localStorage.setItem(KEYS.activities, JSON.stringify(activities));
  } catch (err) {
    console.error('Failed to save activities:', err);
  }
  void writeCloudEntry('page_config', KEYS.activities, activities);
}

export function loadCoaches(): CoachProfile[] {
  try {
    const raw = localStorage.getItem(KEYS.coaches);
    if (raw) {
      const parsed = JSON.parse(raw) as Array<Partial<CoachProfile>>;
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((c) => {
          const defaultMatch = DEFAULT_COACHES.find((dc) => dc.id === c.id);
          return {
            id: c.id || `coach-${Date.now()}`,
            name: c.name || defaultMatch?.name || 'Coach',
            defaultImage: c.defaultImage || defaultMatch?.defaultImage || coachLuisImg,
            roleEs: c.roleEs ?? defaultMatch?.roleEs ?? '',
            roleEn: c.roleEn ?? defaultMatch?.roleEn ?? '',
            specialtyEs: c.specialtyEs ?? defaultMatch?.specialtyEs ?? '',
            specialtyEn: c.specialtyEn ?? defaultMatch?.specialtyEn ?? '',
            experienceEs: c.experienceEs ?? defaultMatch?.experienceEs ?? '',
            experienceEn: c.experienceEn ?? defaultMatch?.experienceEn ?? '',
            bioEs: c.bioEs ?? defaultMatch?.bioEs ?? '',
            bioEn: c.bioEn ?? defaultMatch?.bioEn ?? '',
          };
        });
      }
    }
  } catch {
    // ignore
  }
  return DEFAULT_COACHES.map((c) => ({ ...c }));
}

export function saveCoaches(coaches: CoachProfile[]): void {
  try {
    localStorage.setItem(KEYS.coaches, JSON.stringify(coaches));
  } catch (err) {
    console.error('Failed to save coaches:', err);
  }
  void writeCloudEntry('page_config', KEYS.coaches, coaches);
}

export function getCoachCustomizationKey(coachId: string): string {
  return `bosque_coach_${coachId}`;
}

export const BOSQUE_HERO_IMG_KEY = 'bosque_hero';

export function getBosqueImageConfig(
  storageKey: string,
  fallbackDefault: ImageCustomization
): ImageCustomization {
  try {
    const raw = localStorage.getItem(`compas_img_custom_${storageKey}`);
    if (raw) {
      return { ...fallbackDefault, ...JSON.parse(raw) };
    }
  } catch {
    // ignore
  }
  return { ...fallbackDefault };
}
