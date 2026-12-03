import { ImageCustomization, DEFAULT_IMAGE_CUSTOMIZATION } from '../types';
import { writeCloudEntry } from './cloudSync';
import {
  BosqueHeroContent,
  BosqueSectionHeading,
  CoachProfile,
  DEFAULT_COACH_IMAGE_CONFIG,
  DEFAULT_HERO_IMAGE_CONFIG,
} from './bosqueCustomization';

import mmaHeroImg from '../assets/images/mma_box_kukulkan_hero_1795901800337.jpg';
import coachRodrigoImg from '../assets/images/coach_rodrigo_navarro_1795901801411.jpg';
import coachCarlosImg from '../assets/images/coach_carlos_mendoza_1795755713079.jpg';
import coachDiegoImg from '../assets/images/coach_diego_santillan_1795755714457.jpg';
import coachHectorImg from '../assets/images/coach_hector_ramirez_1795901801106.jpg';

export type MmaActivityKey = 'mma_fights' | 'box_training' | 'greco_roman' | 'kukulkan_club';

export interface MmaActivityContent {
  id: MmaActivityKey;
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

export const DEFAULT_MMA_HERO_IMAGE = mmaHeroImg;

export const DEFAULT_MMA_HERO: BosqueHeroContent = {
  eyebrowEs: 'Club Kukulkan · Combate, Box y Lucha · Guadalajara',
  eyebrowEn: 'Kukulkan Club · Combat, Boxing & Wrestling · Guadalajara',
  titlePrefix: 'MMA and BOX',
  titleHighlight: 'Kukulkan Club',
  descriptionEs:
    'Ven con nosotros al Club Kukulkan y domina defensa personal, peleas de MMA, entrenamiento de box y lucha grecorromana. Forjamos técnica limpia, temple bajo presión y hermandad en cada round.',
  descriptionEn:
    'Train with us at Kukulkan Club to master self defense, MMA fight activities, technical boxing, and Greco-Roman wrestling. We forge clean technique, composure under pressure, and brotherhood every round.',
};

export const DEFAULT_MMA_ACTIVITIES_HEADING: BosqueSectionHeading = {
  eyebrowEs: 'Disciplinas de Combate',
  eyebrowEn: 'Combat Disciplines',
  titleEs: 'Actividades de Combate y Club',
  titleEn: 'Combat & Club Activities',
  subtitleEs: 'Selecciona una disciplina para ver horarios, enfoque técnico y equipo requerido.',
  subtitleEn: 'Select a discipline to inspect schedule, technical focus, and required gear.',
};

export const DEFAULT_MMA_COACHES_HEADING: BosqueSectionHeading = {
  eyebrowEs: 'Instructores y Esquina Técnica',
  eyebrowEn: 'Instructors & Corner Staff',
  titleEs: 'Nuestros Coaches',
  titleEn: 'Our Coaches',
};

export const DEFAULT_MMA_ACTIVITIES: MmaActivityContent[] = [
  {
    id: 'mma_fights',
    titleEs: 'Actividades de Combate MMA',
    titleEn: 'MMA Fight Activities',
    scheduleEs: 'Sáb · 4:00 pm - 7:00 pm · Mar & Jue 19:30',
    scheduleEn: 'Sat · 4:00 pm - 7:00 pm · Tue & Thu 19:30',
    levelEs: 'Striking · Clinch · Sparring',
    levelEn: 'Striking · Clinch · Sparring',
    leadCoach: 'Diego Santillán',
    summaryEs:
      'Entrenamiento integral de artes marciales mixtas combinando golpeo de pie, entradas de derribo y transición fluida al piso con sparring técnico controlado.',
    summaryEn:
      'Complete mixed martial arts training combining stand-up striking, takedown entries, and ground transitions with controlled technical sparring.',
    focusEs: [
      'Combinaciones de striking conectadas con entradas de derribo',
      'Trabajo de jaula, esgrima de clinch y control posicional en piso',
      'Rounds de sparring técnico supervisado con enfoque en seguridad',
    ],
    focusEn: [
      'Striking combinations chained directly into takedown entries',
      'Wall work, clinch pummeling, and top positional control',
      'Coach-supervised technical sparring rounds with strict safety',
    ],
    gearEs: 'Guantillas de MMA (4–7 oz), espinilleras, protector bucal y licra deportiva.',
    gearEn: 'MMA sparring gloves (4–7 oz), shin guards, mouthguard, and rashguard.',
  },
  {
    id: 'box_training',
    titleEs: 'Entrenamiento de Box',
    titleEn: 'Box Training',
    scheduleEs: 'Lun, Mié y Vie · 19:00 · Sáb 4:00 pm',
    scheduleEn: 'Mon, Wed & Fri · 19:00 · Sat 4:00 pm',
    levelEs: 'Técnico & Manoplas',
    levelEn: 'Technical & Pad Work',
    leadCoach: 'Carlos Mendoza',
    summaryEs:
      'Boxeo clásico de alta precisión enfocado en guardia cerrada, juego de pies, contragolpeo, trabajo con manoplas y acondicionamiento cardiovascular por rounds.',
    summaryEn:
      'High-precision classic boxing centered on tight guard, footwork, counterpunching, focus mitt drills, and round-based anaerobic conditioning.',
    focusEs: [
      'Mecánica de jab, recto, gancho y desplazamientos laterales',
      'Esquives de cabeza, bloqueos y contragolpes en manoplas',
      'Rounds de costal, cuerda y sombra táctica',
    ],
    focusEn: [
      'Jab, cross, hook mechanics, and lateral angle footwork',
      'Head movement slips, guard blocks, and mitt counters',
      'Heavy bag intervals, jump rope, and tactical shadowboxing',
    ],
    gearEs: 'Vendas de 4.5 m, guantes de box (14–16 oz) y protector bucal.',
    gearEn: 'Hand wraps (180 in), boxing gloves (14–16 oz), and mouthguard.',
  },
  {
    id: 'greco_roman',
    titleEs: 'Lucha Grecorromana',
    titleEn: 'Greco-Roman Wrestling',
    scheduleEs: 'Mar, Jue y Sáb · 4:00 pm - 7:00 pm',
    scheduleEn: 'Tue, Thu & Sat · 4:00 pm - 7:00 pm',
    levelEs: 'Clinch · Proyecciones · Control',
    levelEn: 'Clinch · Throws · Control',
    leadCoach: 'Héctor Ramírez',
    summaryEs:
      'Dominio del combate cuerpo a cuerpo arriba de la cintura: esgrima de brazos, control de cadera, proyecciones explosivas y defensa sólida contra derribos.',
    summaryEn:
      'Mastery of upper-body combat: inside hand-fighting, underhook control, hip throws, and rock-solid takedown defense.',
    focusEs: [
      'Batalla de esgrimas (underhooks), control de muñeca y cabeza',
      'Proyecciones de cadera, suplés técnicos y derribos de cuerpo completo',
      'Fuerza isométrica de cuello, espalda y estabilidad de centro',
    ],
    focusEn: [
      'Underhook hand-fighting, wrist control, and head positioning',
      'Hip tosses, upper-body throws, and controlled takedown finishes',
      'Isometric neck, back, and core posture strength',
    ],
    gearEs: 'Camiseta ajustada (rashguard), short sin bolsillos y rodilleras opcionales.',
    gearEn: 'Compression rashguard, pocketless athletic shorts, and optional knee pads.',
  },
  {
    id: 'kukulkan_club',
    titleEs: 'Club Kukulkan y Defensa Personal',
    titleEn: 'Kukulkan Club & Self Defense',
    scheduleEs: 'Sábado · 4:00 pm - 7:00 pm',
    scheduleEn: 'Saturday · 4:00 pm - 7:00 pm',
    levelEs: 'Todos los niveles · Comunidad',
    levelEn: 'All levels · Community',
    leadCoach: 'Rodrigo Navarro',
    summaryEs:
      'Sesión insignia del Club Kukulkan enfocada en defensa personal realista, manejo de distancia, control de agarres, toma de decisiones bajo estrés y convivencia entre hermanos.',
    summaryEn:
      'Kukulkan Club flagship session dedicated to practical self defense, distance management, grip escapes, composure under pressure, and team brotherhood.',
    focusEs: [
      'Lectura de distancia, guardia de protección y salidas seguras',
      'Escapes de agarres comunes y defensa ante múltiples ángulos',
      'Integración de boxeo, lucha y MMA para principiantes y avanzados',
    ],
    focusEn: [
      'Range awareness, protective frames, and safe disengagement',
      'Escapes from common grabs and multi-angle defensive positioning',
      'Unified boxing, wrestling, and MMA fundamentals for all skill levels',
    ],
    gearEs: 'Ropa deportiva cómoda, agua, protector bucal y actitud de aprendizaje.',
    gearEn: 'Comfortable athletic gear, water, mouthguard, and willingness to learn.',
  },
];

export const DEFAULT_MMA_COACHES: CoachProfile[] = [
  {
    id: 'rodrigo-navarro',
    name: 'Rodrigo Navarro',
    defaultImage: coachRodrigoImg,
    roleEs: 'Director Técnico · Club Kukulkan & Defensa',
    roleEn: 'Head Instructor · Kukulkan Club & Defense',
    specialtyEs: 'Defensa Personal · MMA · Estrategia de Combate',
    specialtyEn: 'Self Defense · MMA · Combat Strategy',
    experienceEs: '12+ años en Club Kukulkan',
    experienceEn: '12+ years at Kukulkan Club',
    bioEs:
      'Líder de instrucción en Club Kukulkan. Especializado en defensa personal aplicada, control emocional y formación integral de nuevos practicantes.',
    bioEn:
      'Lead instructor at Kukulkan Club. Specializes in practical self defense, composure under stress, and mentoring new athletes from day one.',
  },
  {
    id: 'carlos-mendoza-box',
    name: 'Carlos Mendoza',
    defaultImage: coachCarlosImg,
    roleEs: 'Coach Principal de Boxeo',
    roleEn: 'Head Boxing Coach',
    specialtyEs: 'Boxeo Técnico · Manoplas · Contragolpeo',
    specialtyEn: 'Technical Boxing · Pad Work · Counterpunching',
    experienceEs: '8 años en ring y esquina',
    experienceEn: '8 years ring & corner experience',
    bioEs:
      'Entrenador de boxeo enfocado en desplazamiento limpio, defensa cerrada y ritmo de combate tanto para iniciantes como competidores.',
    bioEn:
      'Boxing coach focused on crisp footwork, tight defense, and fighting rhythm for both beginners and active competitors.',
  },
  {
    id: 'diego-santillan-mma',
    name: 'Diego Santillán',
    defaultImage: coachDiegoImg,
    roleEs: 'Coach de Peleas MMA',
    roleEn: 'MMA Fight Coach',
    specialtyEs: 'MMA · Transiciones · Sparring Supervisado',
    specialtyEn: 'MMA · Transitions · Supervised Sparring',
    experienceEs: '9 años en artes marciales mixtas',
    experienceEn: '9 years mixed martial arts',
    bioEs:
      'Instructor de combate mixto especializado en enlazar golpeo, derribo y control en piso con metodología progresiva y segura.',
    bioEn:
      'Mixed martial arts instructor specializing in linking striking, takedowns, and ground control through safe progressive drills.',
  },
  {
    id: 'hector-ramirez',
    name: 'Héctor Ramírez',
    defaultImage: coachHectorImg,
    roleEs: 'Coach de Lucha Grecorromana',
    roleEn: 'Greco-Roman Wrestling Coach',
    specialtyEs: 'Lucha Grecorromana · Clinch · Proyecciones',
    specialtyEn: 'Greco-Roman Wrestling · Clinch · Throws',
    experienceEs: '10 años en lucha olímpica y grappling',
    experienceEn: '10 years wrestling & grappling',
    bioEs:
      'Formador en lucha grecorromana y clinch de alto nivel. Desarrolla balance, potencia de cadera y control corporal en el cuerpo a cuerpo.',
    bioEn:
      'Greco-Roman wrestling and clinch specialist. Builds balance, hip power, and upper-body dominance in close-quarters grappling.',
  },
];

export const MMA_HERO_IMG_KEY = 'mmabox_hero';

export function getMmaCoachCustomizationKey(coachId: string): string {
  return `mmabox_coach_${coachId}`;
}

const KEYS = {
  hero: 'compas_mmabox_hero_v1',
  activitiesHeading: 'compas_mmabox_activities_heading_v1',
  activities: 'compas_mmabox_activities_v1',
  coachesHeading: 'compas_mmabox_coaches_heading_v1',
  coaches: 'compas_mmabox_coaches_v1',
};

export function loadMmaHero(): BosqueHeroContent {
  try {
    const raw = localStorage.getItem(KEYS.hero);
    if (raw) return { ...DEFAULT_MMA_HERO, ...JSON.parse(raw) };
  } catch {
    // ignore
  }
  return { ...DEFAULT_MMA_HERO };
}

export function saveMmaHero(hero: BosqueHeroContent): void {
  try {
    localStorage.setItem(KEYS.hero, JSON.stringify(hero));
  } catch (err) {
    console.error('Failed to save MMA hero content:', err);
  }
  void writeCloudEntry('page_config', KEYS.hero, hero);
}

export function loadMmaActivitiesHeading(): BosqueSectionHeading {
  try {
    const raw = localStorage.getItem(KEYS.activitiesHeading);
    if (raw) return { ...DEFAULT_MMA_ACTIVITIES_HEADING, ...JSON.parse(raw) };
  } catch {
    // ignore
  }
  return { ...DEFAULT_MMA_ACTIVITIES_HEADING };
}

export function saveMmaActivitiesHeading(heading: BosqueSectionHeading): void {
  try {
    localStorage.setItem(KEYS.activitiesHeading, JSON.stringify(heading));
  } catch (err) {
    console.error('Failed to save MMA activities heading:', err);
  }
  void writeCloudEntry('page_config', KEYS.activitiesHeading, heading);
}

export function loadMmaCoachesHeading(): BosqueSectionHeading {
  try {
    const raw = localStorage.getItem(KEYS.coachesHeading);
    if (raw) return { ...DEFAULT_MMA_COACHES_HEADING, ...JSON.parse(raw) };
  } catch {
    // ignore
  }
  return { ...DEFAULT_MMA_COACHES_HEADING };
}

export function saveMmaCoachesHeading(heading: BosqueSectionHeading): void {
  try {
    localStorage.setItem(KEYS.coachesHeading, JSON.stringify(heading));
  } catch (err) {
    console.error('Failed to save MMA coaches heading:', err);
  }
  void writeCloudEntry('page_config', KEYS.coachesHeading, heading);
}

export function loadMmaActivities(): MmaActivityContent[] {
  try {
    const raw = localStorage.getItem(KEYS.activities);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  return DEFAULT_MMA_ACTIVITIES.map((a) => ({
    ...a,
    focusEs: [...a.focusEs],
    focusEn: [...a.focusEn],
  }));
}

export function saveMmaActivities(activities: MmaActivityContent[]): void {
  try {
    localStorage.setItem(KEYS.activities, JSON.stringify(activities));
  } catch (err) {
    console.error('Failed to save MMA activities:', err);
  }
  void writeCloudEntry('page_config', KEYS.activities, activities);
}

export function loadMmaCoaches(): CoachProfile[] {
  try {
    const raw = localStorage.getItem(KEYS.coaches);
    if (raw) {
      const parsed = JSON.parse(raw) as Array<Partial<CoachProfile>>;
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((c) => {
          const defaultMatch = DEFAULT_MMA_COACHES.find((dc) => dc.id === c.id);
          return {
            id: c.id || `coach-${Date.now()}`,
            name: c.name || defaultMatch?.name || 'Coach',
            defaultImage: c.defaultImage || defaultMatch?.defaultImage || coachRodrigoImg,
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
  return DEFAULT_MMA_COACHES.map((c) => ({ ...c }));
}

export function saveMmaCoaches(coaches: CoachProfile[]): void {
  try {
    localStorage.setItem(KEYS.coaches, JSON.stringify(coaches));
  } catch (err) {
    console.error('Failed to save MMA coaches:', err);
  }
  void writeCloudEntry('page_config', KEYS.coaches, coaches);
}

export function getMmaImageConfig(
  storageKey: string,
  fallbackDefault: ImageCustomization = { ...DEFAULT_IMAGE_CUSTOMIZATION, ...DEFAULT_COACH_IMAGE_CONFIG }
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

export { DEFAULT_COACH_IMAGE_CONFIG, DEFAULT_HERO_IMAGE_CONFIG };
