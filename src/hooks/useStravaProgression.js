// hooks/useStravaProgression.js
// Agrège les activités Strava brutes en statistiques hebdomadaires
// pour alimenter les graphiques de progression

import { useState, useEffect } from 'react';
import { PLAN_START } from '@/data/trainingPlan';

/**
 * Transforme une liste d'activités Strava formatées en stats par semaine
 * @param {Array} activities - tableau d'activités formatées (via formatActivity)
 * @returns {Array} - [{week:'S1', km:28, avgPaceSec:366, avgHR:139}, ...]
 */
export function aggregateByWeek(activities) {
  if (!activities || activities.length === 0) return [];

  // Regrouper les activités de course par numéro de semaine de plan
  const weekMap = {};

  activities
    .filter(a => ['Run', 'TrailRun', 'VirtualRun'].includes(a.sport_type))
    .forEach(activity => {
      const actDate = new Date(activity.date);
      const weekNum = Math.floor((actDate - PLAN_START) / (7 * 24 * 3600 * 1000)) + 1;
      if (weekNum < 1 || weekNum > 27) return;

      const key = `S${weekNum}`;
      if (!weekMap[key]) {
        weekMap[key] = { week: key, weekNum, activities: [] };
      }
      weekMap[key].activities.push(activity);
    });

  // Calculer les stats agrégées pour chaque semaine
  return Object.values(weekMap)
    .sort((a, b) => a.weekNum - b.weekNum)
    .map(({ week, activities: acts }) => {
      const totalKm = acts.reduce((s, a) => s + (a.distanceKm || 0), 0);
      const totalDurSec = acts.reduce((s, a) => {
        // Parser la durée "1h44" → secondes
        const match = a.durationLabel.match(/(?:(\d+)h)?(\d+)/);
        if (!match) return s;
        return s + (parseInt(match[1] || 0) * 3600) + (parseInt(match[2]) * 60);
      }, 0);

      const avgPaceSec = totalKm > 0 ? Math.round(totalDurSec / totalKm) : 0;
      const hrValues = acts.filter(a => a.avgHeartRate).map(a => a.avgHeartRate);
      const avgHR = hrValues.length > 0
        ? Math.round(hrValues.reduce((s, h) => s + h, 0) / hrValues.length)
        : null;

      return {
        week,
        km: Math.round(totalKm * 10) / 10,
        avgPaceSec,
        avgHR,
      };
    });
}

/**
 * Hook React pour charger et agréger les données Strava
 * Retourne les données prêtes pour les graphiques
 */
export function useStravaProgression() {
  const [weeklyData, setWeeklyData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        // Charger toutes les activités depuis le début du plan
        const after = PLAN_START.toISOString();
        const res = await fetch(`/api/strava/activities?after=${after}&per_page=200`);

        if (res.status === 401) {
          // Non authentifié → utiliser les mock data
          setIsConnected(false);
          setWeeklyData([]);
          return;
        }

        if (!res.ok) throw new Error('Erreur API Strava');

        const { activities } = await res.json();
        setIsConnected(true);
        setWeeklyData(aggregateByWeek(activities));
      } catch (err) {
        setError(err.message);
        setIsConnected(false);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  return { weeklyData, loading, error, isConnected };
}
