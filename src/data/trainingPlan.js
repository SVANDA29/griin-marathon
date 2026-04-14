// Plan d'entraînement Marathon Anvers - 27 semaines
// Du 14 avril 2026 au 18 octobre 2026

export const PLAN_START = new Date('2026-04-14');
export const RACE_DATE = new Date('2026-10-18T09:00:00');
export const TARGET_PACE = "5'40\"/km";
export const TARGET_TIME = "3:59:59";

function getLongRunDuration(week) {
  if (week <= 4) return { label: '1h15', minutes: 75 };
  if (week <= 8) return { label: '1h30', minutes: 90 };
  if (week <= 12) return { label: '1h45', minutes: 105 };
  if (week <= 16) return { label: '2h00', minutes: 120 };
  if (week <= 20) return { label: '2h20', minutes: 140 };
  if (week <= 24) return { label: '2h45', minutes: 165 };
  if (week === 25) return { label: '2h00', minutes: 120 };
  if (week === 26) return { label: '1h30', minutes: 90 };
  return { label: '1h00', minutes: 60 };
}

function getIntervals(week) {
  if (week <= 4) return 'Fartlek 4×3 min à 5\'00\"/km';
  if (week <= 8) return 'Fartlek 4×5 min à 5\'00\"/km';
  if (week <= 12) return 'Intervalles 5×1000m à 4\'55\"/km';
  if (week <= 16) return 'Intervalles 6×1000m à 4\'50\"/km';
  if (week <= 20) return 'Tempo 2×15 min à 5\'20\"/km';
  if (week <= 24) return 'Tempo 2×20 min à 5\'15\"/km';
  return 'Fractionné court 6×400m';
}

function getMarathonPaceWork(week) {
  if (week <= 8) return '30 min à 5\'40\"/km';
  if (week <= 16) return '45 min à 5\'40\"/km';
  if (week <= 22) return '60 min à 5\'40\"/km';
  if (week <= 24) return '75 min à 5\'40\"/km';
  return '30 min à 5\'40\"/km';
}

function generateWeek(weekNum) {
  const startDate = new Date(PLAN_START);
  startDate.setDate(startDate.getDate() + (weekNum - 1) * 7);

  const isAfûtage = weekNum >= 25;
  const longRun = getLongRunDuration(weekNum);

  const days = [
    {
      dayIndex: 0,
      dayName: 'Lundi',
      type: 'run',
      sport: 'Run',
      title: 'Endurance fondamentale',
      description: `Course facile ~1h à 6'15\"/km · Zone 2 · FC < 135 bpm`,
      duration: 60,
      intensity: 'low',
      icon: 'run',
      targetPace: "6'15\"/km",
      notes: 'Récupération active · Conversation possible · Jamais essoufflé',
    },
    {
      dayIndex: 1,
      dayName: 'Mardi',
      type: 'rowing',
      sport: 'Rowing',
      title: 'Rameur',
      description: `Cardio croisé < 45 min · Zone 2 · FC 120–135 bpm`,
      duration: 40,
      intensity: 'low',
      icon: 'row',
      notes: 'Travail cardio sans impact · Idéal récupération active',
    },
    {
      dayIndex: 2,
      dayName: 'Mercredi',
      type: 'run',
      sport: 'Run',
      title: 'Fractionné / Qualité',
      description: getIntervals(weekNum),
      duration: 55,
      intensity: 'high',
      icon: 'run',
      notes: 'Échauffement 15 min + récup 10 min · Surveiller la FC',
    },
    {
      dayIndex: 3,
      dayName: 'Jeudi',
      type: 'pilates',
      sport: 'Workout',
      title: 'Pilates',
      description: `Renforcement core · Mobilité · ~45 min`,
      duration: 45,
      intensity: 'low',
      icon: 'pilates',
      notes: 'Gainage · Hanches · Chaîne postérieure · Étirements',
    },
    {
      dayIndex: 4,
      dayName: 'Vendredi',
      type: 'run',
      sport: 'Run',
      title: 'Allure marathon',
      description: `Travail spécifique · ${getMarathonPaceWork(weekNum)} · 5'40\"/km`,
      duration: weekNum <= 8 ? 45 : weekNum <= 20 ? 70 : 90,
      intensity: 'medium',
      icon: 'run',
      targetPace: "5'40\"/km",
      notes: `Allure cible marathon · ${TARGET_PACE} · Rythme contrôlé`,
    },
    {
      dayIndex: 5,
      dayName: 'Samedi',
      type: 'rest',
      sport: null,
      title: 'Repos',
      description: 'Repos complet ou marche légère',
      duration: 0,
      intensity: 'none',
      icon: 'rest',
      notes: 'Hydratation · Alimentation soignée · Sommeil prioritaire',
    },
    {
      dayIndex: 6,
      dayName: 'Dimanche',
      type: 'run',
      sport: 'Run',
      title: isAfûtage ? 'Sortie longue (affûtage)' : 'Sortie longue',
      description: `EF 6'15\"/km · ${longRun.label}${weekNum >= 20 && weekNum <= 24 ? ' · 10 km finaux à 5\'40\"' : ''}`,
      duration: longRun.minutes,
      intensity: 'medium',
      icon: 'run',
      targetPace: "6'15\"/km",
      notes: isAfûtage
        ? 'Réduction du volume · Maintenir les sensations'
        : `Course la plus longue de la semaine · ${longRun.label} en endurance fondamentale`,
    },
  ];

  const weekStart = new Date(startDate);
  const weekEnd = new Date(startDate);
  weekEnd.setDate(weekEnd.getDate() + 6);

  let phase = 'Construction';
  if (weekNum <= 4) phase = 'Base';
  else if (weekNum <= 12) phase = 'Construction';
  else if (weekNum <= 20) phase = 'Développement spécifique';
  else if (weekNum <= 24) phase = 'Pic de forme';
  else phase = 'Affûtage';

  return {
    weekNumber: weekNum,
    phase,
    startDate: weekStart.toISOString().split('T')[0],
    endDate: weekEnd.toISOString().split('T')[0],
    days,
    totalKm: Math.round(
      (days.filter(d => d.type === 'run').reduce((acc, d) => acc + d.duration, 0) / 60) * 10.5
    ),
  };
}

export const trainingPlan = Array.from({ length: 27 }, (_, i) => generateWeek(i + 1));

export function getCurrentWeek() {
  const now = new Date();
  const diff = Math.floor((now - PLAN_START) / (7 * 24 * 3600 * 1000));
  return Math.min(Math.max(1, diff + 1), 27);
}

export function getWeekByNumber(n) {
  return trainingPlan[n - 1] || trainingPlan[0];
}

export function getDaysUntilRace() {
  const now = new Date();
  return Math.ceil((RACE_DATE - now) / (24 * 3600 * 1000));
}
