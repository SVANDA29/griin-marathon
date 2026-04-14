// lib/sessionValidator.js
// Moteur de validation automatique : fait correspondre les activités Strava
// aux séances du plan d'entraînement

import { PLAN_START } from '@/data/trainingPlan';

// ─── Types de sport Strava acceptés par type de séance ───────────────────────
const SPORT_MAP = {
  run:     ['Run', 'TrailRun', 'VirtualRun'],
  rowing:  ['Rowing', 'VirtualRow'],
  pilates: ['Workout', 'Yoga', 'WeightTraining', 'CoreAndFlexibility', 'Pilates'],
  rest:    [], // Aucune activité attendue
};

// ─── Durées minimum pour validation (% de la durée prévue) ───────────────────
const MIN_DURATION_RATIO = 0.70; // 70% de la durée prévue = "complété"
const PARTIAL_DURATION_RATIO = 0.40; // 40–70% = "partiel"

// ─── Tolérance allure sur les séances marathon (secondes) ────────────────────
const PACE_TOLERANCE_SEC = 10; // ± 10 secondes par km

// ─── FC Zone 2 ───────────────────────────────────────────────────────────────
const ZONE2_MAX_HR = 135;

/**
 * Calcule le numéro de semaine du plan pour une date donnée
 */
export function getWeekNumForDate(date) {
  const d = new Date(date);
  const diff = Math.floor((d - PLAN_START) / (7 * 24 * 3600 * 1000));
  return diff + 1; // 1-indexed
}

/**
 * Calcule l'index du jour (0=Lundi … 6=Dimanche) pour une date
 */
export function getDayIndexForDate(date) {
  const d = new Date(date);
  const jsDay = d.getDay(); // 0=Dimanche, 1=Lundi...
  return jsDay === 0 ? 6 : jsDay - 1;
}

/**
 * Détermine le statut de validation d'une séance
 * @param {Object} plannedSession  - jour du plan { type, duration, targetPace, ... }
 * @param {Object|null} activity   - activité Strava formatée (via formatActivity), ou null
 * @returns {Object} { status, score, badges, warning, matchedActivity }
 *
 * status: 'validated' | 'partial' | 'missed' | 'rest' | 'pending'
 * score : 0–100 (utilisé pour le score hebdomadaire)
 * badges: string[] (ex. ['Z2', 'Allure ✓'])
 * warning: string|null
 */
export function validateSession(plannedSession, activity) {
  // Jour de repos : toujours OK
  if (plannedSession.type === 'rest') {
    return { status: 'rest', score: 100, badges: [], warning: null, matchedActivity: null };
  }

  // Pas encore d'activité → en attente
  if (!activity) {
    return { status: 'pending', score: 0, badges: [], warning: null, matchedActivity: null };
  }

  const result = {
    status: 'pending',
    score: 0,
    badges: [],
    warning: null,
    matchedActivity: activity,
  };

  // 1. Vérifier le type de sport
  const acceptedSports = SPORT_MAP[plannedSession.type] || [];
  const sportOk = acceptedSports.includes(activity.sport_type);
  if (!sportOk) {
    result.status = 'missed';
    result.warning = `Type de sport incorrect : ${activity.sport_type} (attendu : ${acceptedSports.join(', ')})`;
    return result;
  }

  // 2. Vérifier la durée
  const actDurationMin = parseDurationToMinutes(activity.durationLabel);
  const plannedMin = plannedSession.duration;
  const durationRatio = plannedMin > 0 ? actDurationMin / plannedMin : 1;

  if (durationRatio >= MIN_DURATION_RATIO) {
    result.status = 'validated';
    result.score = 100;
  } else if (durationRatio >= PARTIAL_DURATION_RATIO) {
    result.status = 'partial';
    result.score = 50;
    result.warning = `Durée courte : ${Math.round(actDurationMin)} min sur ${plannedMin} min prévues`;
  } else {
    result.status = 'missed';
    result.score = 20;
    result.warning = `Séance trop courte : ${Math.round(actDurationMin)} min (minimum : ${Math.round(plannedMin * PARTIAL_DURATION_RATIO)} min)`;
    return result;
  }

  // 3. Vérifier l'allure sur les séances "allure marathon"
  if (plannedSession.type === 'run' && plannedSession.targetPace) {
    const targetSec = paceToSeconds(plannedSession.targetPace);
    const actualSec = activity.avgPaceSec || paceStringToSeconds(activity.paceLabel);

    if (actualSec && targetSec) {
      const diff = Math.abs(actualSec - targetSec);
      if (diff <= PACE_TOLERANCE_SEC) {
        result.badges.push(`${activity.paceLabel}/km ✓`);
      } else if (actualSec < targetSec - PACE_TOLERANCE_SEC) {
        result.badges.push(`${activity.paceLabel}/km`);
        result.warning = `Allure trop rapide (${activity.paceLabel} vs cible ${plannedSession.targetPace}). Risque de sur-entraînement.`;
      } else {
        result.warning = result.warning || `Allure en dessous de l'objectif : ${activity.paceLabel} (cible ${plannedSession.targetPace})`;
      }
    }
  }

  // 4. Badge Zone 2 si FC < 135
  if (activity.avgHeartRate && activity.avgHeartRate < ZONE2_MAX_HR) {
    result.badges.push('Z2');
  }

  // 5. Badge durée dépassée (bonus)
  if (durationRatio >= 1.1) {
    result.badges.push(`+${Math.round((durationRatio - 1) * 100)}% durée`);
  }

  return result;
}

/**
 * Valide toute une semaine en une fois
 * @param {Array} plannedDays     - 7 jours du plan (trainingPlan[n].days)
 * @param {Array} stravaActivities - activités formatées de la semaine
 * @returns {Array} - 7 résultats de validation, un par jour
 */
export function validateWeek(plannedDays, stravaActivities, weekStartDate) {
  return plannedDays.map((day) => {
    // Chercher une activité Strava pour ce jour (± 1 jour de tolérance)
    const dayDate = new Date(weekStartDate);
    dayDate.setDate(dayDate.getDate() + day.dayIndex);

    const matched = findBestMatch(day, stravaActivities, dayDate);
    return {
      day,
      ...validateSession(day, matched),
    };
  });
}

/**
 * Trouve l'activité Strava la plus pertinente pour une séance donnée
 */
function findBestMatch(plannedDay, activities, targetDate) {
  if (!activities || activities.length === 0) return null;
  const acceptedSports = SPORT_MAP[plannedDay.type] || [];

  // Fenêtre ± 1 jour
  const window = activities.filter(a => {
    const actDate = new Date(a.date);
    const diffDays = Math.abs(
      (actDate.setHours(0,0,0,0) - targetDate.setHours(0,0,0,0)) / 86400000
    );
    return diffDays <= 1 && acceptedSports.includes(a.sport_type);
  });

  if (window.length === 0) return null;

  // Priorité : activité du jour exact, sinon la plus longue
  const sameDay = window.filter(a => {
    const actDate = new Date(a.date);
    return actDate.toDateString() === new Date(targetDate).toDateString();
  });

  const pool = sameDay.length > 0 ? sameDay : window;
  return pool.sort((a, b) => (b.distanceKm || 0) - (a.distanceKm || 0))[0];
}

/**
 * Calcule le score hebdomadaire global (0–100)
 */
export function computeWeekScore(validationResults) {
  const scorabledays = validationResults.filter(r => r.day.type !== 'rest');
  if (scorabledays.length === 0) return 100;

  const totalScore = scorabledays.reduce((sum, r) => sum + (r.score || 0), 0);
  return Math.round(totalScore / scorabledays.length);
}

/**
 * Compte les séances validées / totales (hors repos)
 */
export function countValidated(validationResults) {
  const scorable = validationResults.filter(r => r.day.type !== 'rest');
  const done = scorable.filter(r => r.status === 'validated').length;
  return { done, total: scorable.length };
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function parseDurationToMinutes(label) {
  if (!label) return 0;
  // Formats : "1h44", "44 min", "44min"
  const hMatch = label.match(/(\d+)h(\d+)?/);
  if (hMatch) return parseInt(hMatch[1]) * 60 + parseInt(hMatch[2] || 0);
  const mMatch = label.match(/(\d+)/);
  return mMatch ? parseInt(mMatch[1]) : 0;
}

function paceToSeconds(paceStr) {
  if (!paceStr) return null;
  // Format "5'40\"/km" ou "5'40""
  const m = paceStr.match(/(\d+)'(\d+)/);
  return m ? parseInt(m[1]) * 60 + parseInt(m[2]) : null;
}

function paceStringToSeconds(label) {
  return paceToSeconds(label);
}

export { SPORT_MAP, ZONE2_MAX_HR, PACE_TOLERANCE_SEC };
