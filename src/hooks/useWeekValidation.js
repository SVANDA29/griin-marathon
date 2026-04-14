// hooks/useWeekValidation.js
// Hook React : charge les activités Strava de la semaine courante
// et retourne les résultats de validation pour chaque séance

import { useState, useEffect, useCallback } from 'react';
import { getWeekByNumber, getCurrentWeek, PLAN_START } from '@/data/trainingPlan';
import { validateWeek, computeWeekScore, countValidated } from '@/lib/sessionValidator';

// ─── Mock activités pour la démo (remplacées par l'API Strava en prod) ────────
function getMockActivities(weekNum) {
  const base = new Date(PLAN_START);
  base.setDate(base.getDate() + (weekNum - 1) * 7);

  const d = (offset, hour = 7) => {
    const date = new Date(base);
    date.setDate(date.getDate() + offset);
    date.setHours(hour, 0, 0, 0);
    return date.toISOString();
  };

  return [
    {
      id: 1001, name: 'Run matinal', sport_type: 'Run',
      date: d(0), distanceKm: 10.2, durationLabel: '1h04',
      paceLabel: "6'16\"", avgHeartRate: 129, avgCadence: 172, isZone2: true,
    },
    {
      id: 1002, name: 'Rameur cardio', sport_type: 'Rowing',
      date: d(1), distanceKm: 0, durationLabel: '38 min',
      paceLabel: null, avgHeartRate: 126, avgCadence: null, isZone2: true,
    },
    {
      id: 1003, name: 'Fractionné', sport_type: 'Run',
      date: d(2), distanceKm: 6.1, durationLabel: '38 min',
      paceLabel: "6'14\"", avgHeartRate: 148, avgCadence: 176, isZone2: false,
    },
    {
      id: 1004, name: 'Pilates core', sport_type: 'Workout',
      date: d(3), distanceKm: 0, durationLabel: '47 min',
      paceLabel: null, avgHeartRate: 108, avgCadence: null, isZone2: true,
    },
    {
      id: 1005, name: 'Allure marathon', sport_type: 'Run',
      date: d(4), distanceKm: 11.4, durationLabel: '1h04',
      paceLabel: "5'38\"", avgHeartRate: 144, avgCadence: 177, isZone2: false,
    },
    // Dimanche non encore réalisé → absent du mock
  ];
}

/**
 * Hook principal de validation de semaine
 * @param {number} weekNum - numéro de semaine du plan (1–27), défaut = semaine courante
 */
export function useWeekValidation(weekNum = null) {
  const targetWeek = weekNum || getCurrentWeek();
  const weekData = getWeekByNumber(targetWeek);

  const [activities, setActivities] = useState([]);
  const [validationResults, setValidationResults] = useState([]);
  const [weekScore, setWeekScore] = useState(0);
  const [sessionCount, setSessionCount] = useState({ done: 0, total: 0 });
  const [loading, setLoading] = useState(true);
  const [isConnected, setIsConnected] = useState(false);

  const computeValidations = useCallback((acts) => {
    const results = validateWeek(weekData.days, acts, weekData.startDate);
    setValidationResults(results);
    setWeekScore(computeWeekScore(results));
    setSessionCount(countValidated(results));
  }, [weekData]);

  const fetchActivities = useCallback(async () => {
    setLoading(true);
    try {
      const start = new Date(weekData.startDate).toISOString();
      const end = new Date(weekData.endDate);
      end.setDate(end.getDate() + 1);

      const res = await fetch(
        `/api/strava/activities?after=${start}&before=${end.toISOString()}&per_page=20`
      );

      if (res.status === 401) {
        // Non authentifié → utiliser le mock
        setIsConnected(false);
        const mock = getMockActivities(targetWeek);
        setActivities(mock);
        computeValidations(mock);
        return;
      }

      if (!res.ok) throw new Error('API error');

      const { activities: data } = await res.json();
      setIsConnected(true);
      setActivities(data);
      computeValidations(data);
    } catch {
      // Fallback mock en cas d'erreur
      const mock = getMockActivities(targetWeek);
      setActivities(mock);
      computeValidations(mock);
    } finally {
      setLoading(false);
    }
  }, [targetWeek, weekData, computeValidations]);

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  return {
    weekData,
    weekNum: targetWeek,
    validationResults,
    weekScore,
    sessionCount,
    activities,
    loading,
    isConnected,
    refresh: fetchActivities,
  };
}
