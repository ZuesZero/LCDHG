import { ImageCustomization, DEFAULT_IMAGE_CUSTOMIZATION } from '../types';
import { writeCloudEntry } from './cloudSync';
import {
  BosqueHeroContent,
  BosqueSectionHeading,
  CoachProfile,
} from './bosqueCustomization';
import staffHeroImg from '../assets/images/staff_hero_community_1795908142630.jpg';
import staffCoordinatorImg from '../assets/images/staff_coordinator_portrait_1795908142768.jpg';
import staffMentorImg from '../assets/images/staff_mentor_portrait_1795908143135.jpg';
import staffSupportImg from '../assets/images/staff_support_portrait_1795908142800.jpg';
import staffSocialLaborImg from '../assets/images/staff_social_labor_portrait_1795908144461.jpg';

export type StaffAreaKey =
  | 'staff_coordinators'
  | 'certified_coaches'
  | 'community_support'
  | 'social_labor';

export interface StaffAreaContent {
  id: StaffAreaKey;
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

export const DEFAULT_STAFF_HERO_IMAGE = staffHeroImg;

export const DEFAULT_STAFF_HERO: BosqueHeroContent = {
  eyebrowEs: 'Liderazgo · Apoyo Comunitario · Labor Social · Guadalajara',
  eyebrowEn: 'Leadership · Community Support · Social Labor · Guadalajara',
  titlePrefix: 'COMPAS',
  titleHighlight: 'STAFF',
  descriptionEs:
    'Nuestro equipo de Staff coordina la logística de cada entrenamiento, certifica a nuestros coaches y mentores, acompaña a los nuevos integrantes y organiza brigadas reales de labor social en beneficio de nuestra comunidad en Guadalajara.',
  descriptionEn:
    'Our Staff team coordinates training logistics, oversees certified coaches and mentors, guides incoming members through our community support team, and leads real social labor activities across Guadalajara.',
};

export const DEFAULT_STAFF_AREAS_HEADING: BosqueSectionHeading = {
  eyebrowEs: 'Organización y Labor Social',
  eyebrowEn: 'Organization & Social Impact',
  titleEs: 'Áreas de Staff y Labor Social',
  titleEn: 'Staff Pillars & Social Labor',
  subtitleEs:
    'Selecciona un área para conocer sus responsabilidades, coordinación y participación comunitaria.',
  subtitleEn:
    'Select an area to review responsibilities, coordination cadence, and community outreach.',
};

export const DEFAULT_STAFF_TEAM_HEADING: BosqueSectionHeading = {
  eyebrowEs: 'Coordinación, Mentores y Servicio',
  eyebrowEn: 'Coordinators, Mentors & Service',
  titleEs: 'Nuestro Equipo de Staff',
  titleEn: 'Our Staff Team',
};

export const DEFAULT_STAFF_AREAS: StaffAreaContent[] = [
  {
    id: 'staff_coordinators',
    titleEs: 'Coordinadores de Staff',
    titleEn: 'Staff Coordinators',
    scheduleEs: 'Lunes a Sábado · Planeación & Campo',
    scheduleEn: 'Monday - Saturday · Planning & Field',
    levelEs: 'Dirección Operativa',
    levelEn: 'Operations Leadership',
    leadCoach: 'Fernando Morales',
    summaryEs:
      'Responsables de la organización general del grupo, programación de sesiones semanales, logística de sedes y atención directa a nuevos integrantes que desean sumarse a Los Compas De Hierro GDL.',
    summaryEn:
      'Responsible for overall group organization, weekly session scheduling, venue logistics, and welcoming new members joining Los Compas De Hierro GDL.',
    focusEs: [
      'Coordinación de horarios entre Bosque Los Colomos y Club Kukulkan',
      'Recepción y orientación inicial para nuevos miembros del equipo',
      'Supervisión de orden, puntualidad y estándares de convivencia',
    ],
    focusEn: [
      'Schedule coordination across Bosque Los Colomos and Kukulkan Club',
      'Onboarding and orientation for incoming community members',
      'Oversight of group order, punctuality, and brotherhood standards',
    ],
    gearEs: 'Contacto directo antes o después de cada entrenamiento en sede.',
    gearEn: 'Direct check-in before or after every scheduled field session.',
  },
  {
    id: 'certified_coaches',
    titleEs: 'Coaches Certificados y Mentores',
    titleEn: 'Certified Coaches & Mentors',
    scheduleEs: 'Todas las Sesiones · Acompañamiento',
    scheduleEn: 'All Sessions · Mentorship',
    levelEs: 'Guía Técnica y Personal',
    levelEn: 'Technical & Character Mentorship',
    leadCoach: 'Luis De La Rosa',
    summaryEs:
      'Instructores preparados en acondicionamiento físico, combate y mentoría masculina basada en disciplina, carácter, responsabilidad personal y superación constante.',
    summaryEn:
      'Trained instructors in physical conditioning, combat fundamentals, and structured mentorship built around discipline, character, accountability, and steady growth.',
    focusEs: [
      'Progresión segura y técnica correcta en fuerza, boxeo y MMA',
      'Mentoría cercana para jóvenes y adultos en metas físicas y hábitos diarios',
      'Evaluación periódica de avances y formación de nuevos líderes',
    ],
    focusEn: [
      'Safe technical progression across strength, boxing, and MMA',
      'Close mentorship for youth and adults on training and daily habits',
      'Regular progress reviews and leadership development within the group',
    ],
    gearEs: 'Actitud de aprendizaje, constancia y respeto al grupo.',
    gearEn: 'Willingness to learn, consistency, and respect for the group.',
  },
  {
    id: 'community_support',
    titleEs: 'Equipo de Apoyo Comunitario',
    titleEn: 'Community Support Team',
    scheduleEs: 'Sesiones & Eventos Especiales',
    scheduleEn: 'Sessions & Special Events',
    levelEs: 'Logística, Seguridad & Respaldo',
    levelEn: 'Logistics, Safety & Member Care',
    leadCoach: 'Mateo Salgado',
    summaryEs:
      'Integrantes dedicados al soporte en campo: hidratación, botiquín de primeros auxilios, control de equipo de entrenamiento y acompañamiento continuo para que nadie quede atrás.',
    summaryEn:
      'Dedicated field support crew handling hydration stations, first-aid readiness, shared training equipment, and peer check-ins so no member is left behind.',
    focusEs: [
      'Botiquín preventivo, puntos de hidratación y apoyo inmediato en circuito',
      'Resguardo y traslado de manoplas, cuerdas, costales y material común',
      'Seguimiento solidario cuando algún compañero atraviesa retos personales',
    ],
    focusEn: [
      'First-aid readiness, hydration stations, and on-site circuit support',
      'Care and transport of pads, ropes, heavy bags, and shared gear',
      'Peer check-ins and practical support when teammates face tough moments',
    ],
    gearEs: 'Botella de agua reutilizable y disposición para apoyar al compañero.',
    gearEn: 'Reusable water bottle and readiness to back up fellow members.',
  },
  {
    id: 'social_labor',
    titleEs: 'Actividades de Labor Social',
    titleEn: 'Social Labor Activities',
    scheduleEs: 'Jornadas Mensuales · Domingos 08:00',
    scheduleEn: 'Monthly Drives · Sundays 08:00',
    levelEs: 'Abierto a Voluntarios y Familias',
    levelEn: 'Open to Volunteers & Families',
    leadCoach: 'Emiliano Ríos',
    summaryEs:
      'Iniciativas solidarias en Guadalajara enfocadas en retribuir a la ciudad: limpieza y rehabilitación de parques, colectas de despensa y ropa, y clínicas deportivas gratuitas para jóvenes.',
    summaryEn:
      'Solidarity drives in Guadalajara focused on giving back: park cleanups and restoration, food and clothing collections, and free youth athletic mentorship clinics.',
    focusEs: [
      'Jornadas de limpieza, reforestación y mantenimiento de áreas deportivas públicas',
      'Entrega de despensas solidarias, cobijas y artículos básicos a familias',
      'Talleres deportivos y pláticas de valores para nuevas generaciones',
    ],
    focusEn: [
      'Public park cleanup, tree care, and outdoor training rig restoration drives',
      'Distribution of food baskets, blankets, and essentials to local families',
      'Free athletic workshops and values-based mentorship for younger generations',
    ],
    gearEs: 'Guantes de trabajo, gorra, agua y aportación voluntaria según convocatoria.',
    gearEn: 'Work gloves, cap, water, and voluntary drive contributions per notice.',
  },
];

export const DEFAULT_STAFF_TEAM: CoachProfile[] = [
  {
    id: 'fernando-morales-coord',
    name: 'Fernando Morales',
    defaultImage: staffCoordinatorImg,
    roleEs: 'Coordinador General de Staff',
    roleEn: 'Head Staff Coordinator',
    specialtyEs: 'Logística · Horarios · Recepción de Miembros',
    specialtyEn: 'Logistics · Scheduling · Member Onboarding',
    experienceEs: '6+ años coordinando operaciones',
    experienceEn: '6+ years coordinating operations',
    bioEs:
      'Encargado de alinear horarios, sedes y comunicación oficial para que cada entrenamiento y convocatoria comunitaria funcione con orden.',
    bioEn:
      'Oversees schedules, venue coordination, and official group communications so every training session and community drive runs smoothly.',
  },
  {
    id: 'luis-delarosa-mentor',
    name: 'Luis De La Rosa',
    defaultImage: staffMentorImg,
    roleEs: 'Coach Certificado & Mentor Principal',
    roleEn: 'Certified Coach & Lead Mentor',
    specialtyEs: 'Mentoría · Valores Masculinos · Fuerza',
    specialtyEn: 'Mentorship · Brotherhood Values · Strength',
    experienceEs: '10+ años formando atletas y líderes',
    experienceEn: '10+ years mentoring athletes & leaders',
    bioEs:
      'Guía técnica y formativa enfocada en forjar carácter, disciplina diaria y ejemplo positivo para las nuevas generaciones.',
    bioEn:
      'Technical and personal mentor focused on building character, daily discipline, and positive leadership for upcoming generations.',
  },
  {
    id: 'mateo-salgado-support',
    name: 'Mateo Salgado',
    defaultImage: staffSupportImg,
    roleEs: 'Líder de Apoyo Comunitario',
    roleEn: 'Community Support Team Lead',
    specialtyEs: 'Primeros Auxilios · Hidratación · Respaldo',
    specialtyEn: 'First Aid · Hydration · Field Support',
    experienceEs: '5 años en soporte y seguridad',
    experienceEn: '5 years in field support & safety',
    bioEs:
      'Coordina el equipo de apoyo en campo, botiquín preventivo e integración de nuevos compañeros desde su primer día.',
    bioEn:
      'Leads the field support team, manages safety and first-aid readiness, and ensures newcomers feel supported from day one.',
  },
  {
    id: 'emiliano-rios-social',
    name: 'Emiliano Ríos',
    defaultImage: staffSocialLaborImg,
    roleEs: 'Coordinador de Labor Social',
    roleEn: 'Social Labor Coordinator',
    specialtyEs: 'Brigadas · Colectas · Impacto Juvenil',
    specialtyEn: 'Community Drives · Outreach · Youth Impact',
    experienceEs: '7 años en servicio comunitario',
    experienceEn: '7 years in community outreach',
    bioEs:
      'Organiza jornadas de limpieza de espacios públicos, entrega de despensas solidarias y actividades comunitarias en Guadalajara.',
    bioEn:
      'Organizes public park restoration days, solidarity food drives, and youth outreach initiatives across Guadalajara.',
  },
];

export const DEFAULT_HERO_IMAGE_CONFIG: ImageCustomization = {
  ...DEFAULT_IMAGE_CUSTOMIZATION,
  aspectRatio: '16/9',
  objectFit: 'cover',
  positionY: 42,
};

export const DEFAULT_STAFF_IMAGE_CONFIG: ImageCustomization = {
  ...DEFAULT_IMAGE_CUSTOMIZATION,
  aspectRatio: '1/1',
  objectFit: 'cover',
  positionY: 22,
};

export const STAFF_HERO_IMG_KEY = 'staff_page_hero';

export function getStaffMemberCustomizationKey(memberId: string): string {
  return `staff_member_${memberId}`;
}

export function getStaffImageConfig(
  key: string,
  fallback: ImageCustomization
): ImageCustomization {
  try {
    const raw =
      localStorage.getItem(`compas_img_custom_${key}`) ||
      localStorage.getItem(`compas_img_cfg_${key}`);
    if (raw) {
      return { ...fallback, ...JSON.parse(raw) };
    }
  } catch {
    // ignore
  }
  return { ...fallback };
}

const KEYS = {
  hero: 'compas_staff_hero_v1',
  areasHeading: 'compas_staff_areas_heading_v1',
  areas: 'compas_staff_areas_v1',
  teamHeading: 'compas_staff_team_heading_v1',
  team: 'compas_staff_team_v1',
};

export function loadStaffHero(): BosqueHeroContent {
  try {
    const raw = localStorage.getItem(KEYS.hero);
    if (raw) return { ...DEFAULT_STAFF_HERO, ...JSON.parse(raw) };
  } catch {
    // ignore
  }
  return { ...DEFAULT_STAFF_HERO };
}

export function saveStaffHero(data: BosqueHeroContent): void {
  localStorage.setItem(KEYS.hero, JSON.stringify(data));
  void writeCloudEntry('page_config', KEYS.hero, data);
}

export function loadStaffAreasHeading(): BosqueSectionHeading {
  try {
    const raw = localStorage.getItem(KEYS.areasHeading);
    if (raw) return { ...DEFAULT_STAFF_AREAS_HEADING, ...JSON.parse(raw) };
  } catch {
    // ignore
  }
  return { ...DEFAULT_STAFF_AREAS_HEADING };
}

export function saveStaffAreasHeading(data: BosqueSectionHeading): void {
  localStorage.setItem(KEYS.areasHeading, JSON.stringify(data));
  void writeCloudEntry('page_config', KEYS.areasHeading, data);
}

export function loadStaffAreas(): StaffAreaContent[] {
  try {
    const raw = localStorage.getItem(KEYS.areas);
    if (raw) {
      const parsed = JSON.parse(raw) as StaffAreaContent[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  return DEFAULT_STAFF_AREAS.map((a) => ({
    ...a,
    focusEs: [...a.focusEs],
    focusEn: [...a.focusEn],
  }));
}

export function saveStaffAreas(data: StaffAreaContent[]): void {
  localStorage.setItem(KEYS.areas, JSON.stringify(data));
  void writeCloudEntry('page_config', KEYS.areas, data);
}

export function loadStaffTeamHeading(): BosqueSectionHeading {
  try {
    const raw = localStorage.getItem(KEYS.teamHeading);
    if (raw) return { ...DEFAULT_STAFF_TEAM_HEADING, ...JSON.parse(raw) };
  } catch {
    // ignore
  }
  return { ...DEFAULT_STAFF_TEAM_HEADING };
}

export function saveStaffTeamHeading(data: BosqueSectionHeading): void {
  localStorage.setItem(KEYS.teamHeading, JSON.stringify(data));
  void writeCloudEntry('page_config', KEYS.teamHeading, data);
}

export function loadStaffTeam(): CoachProfile[] {
  try {
    const raw = localStorage.getItem(KEYS.team);
    if (raw) {
      const parsed = JSON.parse(raw) as CoachProfile[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  return DEFAULT_STAFF_TEAM.map((m) => ({ ...m }));
}

export function saveStaffTeam(data: CoachProfile[]): void {
  localStorage.setItem(KEYS.team, JSON.stringify(data));
  void writeCloudEntry('page_config', KEYS.team, data);
}
