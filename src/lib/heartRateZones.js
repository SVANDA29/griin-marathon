// lib/heartRateZones.js
// Calcul des zones FC selon la formule Gellish : FCmax = 207 − (0.7 × âge)

export function estimateFCMax(age) {
  return Math.round(207 - 0.7 * age);
}

export function getZones(fcMax) {
  return [
    {
      id: 1,
      label: 'Zone 1 — Récupération',
      shortLabel: 'Z1',
      min: 0,
      max: Math.round(fcMax * 0.70),
      color: '#93C5FD',
      bgColor: '#EFF6FF',
      textColor: '#1D4ED8',
      description: 'Échauffement · Retour au calme · Récupération active',
      usedIn: ['Échauffement', 'Retour au calme'],
    },
    {
      id: 2,
      label: 'Zone 2 — Endurance fondamentale',
      shortLabel: 'Z2',
      min: Math.round(fcMax * 0.70) + 1,
      max: Math.round(fcMax * 0.80),
      color: '#6EE7B7',
      bgColor: '#F0FDF4',
      textColor: '#065F46',
      description: 'Sorties longues · Endurance fondamentale · Lundi & Dimanche',
      usedIn: ['Lundi', 'Dimanche'],
    },
    {
      id: 3,
      label: 'Zone 3 — Allure marathon',
      shortLabel: 'Z3',
      min: Math.round(fcMax * 0.80) + 1,
      max: Math.round(fcMax * 0.90),
      color: '#FC4C02',
      bgColor: '#FFF7ED',
      textColor: '#9A3412',
      description: 'Vendredi allure marathon · Séance spécifique Sub-4h',
      usedIn: ['Vendredi'],
      highlighted: true,
    },
    {
      id: 4,
      label: 'Zone 4 — Seuil lactique',
      shortLabel: 'Z4',
      min: Math.round(fcMax * 0.90) + 1,
      max: Math.round(fcMax * 0.97),
      color: '#F59E0B',
      bgColor: '#FFFBEB',
      textColor: '#92400E',
      description: "Fractionné mercredi · Tempo · Ne pas dépasser sur les séances marathon",
      usedIn: ['Mercredi'],
    },
    {
      id: 5,
      label: 'Zone 5 — VO2 max',
      shortLabel: 'Z5',
      min: Math.round(fcMax * 0.97) + 1,
      max: fcMax,
      color: '#EF4444',
      bgColor: '#FEF2F2',
      textColor: '#991B1B',
      description: 'Intervalles courts uniquement · Très court en durée',
      usedIn: ['Mercredi (pointes)'],
    },
  ];
}

export function getZoneForBpm(bpm, fcMax) {
  const zones = getZones(fcMax);
  return zones.find(z => bpm >= z.min && bpm <= z.max) || zones[0];
}

export function isZone2(bpm, age = 59) {
  const fcMax = estimateFCMax(age);
  const z2 = getZones(fcMax)[1];
  return bpm >= z2.min && bpm <= z2.max;
}

// Allures associées à chaque zone pour un objectif Sub-4h
export const PACES_BY_ZONE = {
  1: { label: "6'30\"+", description: 'Récupération, marche incluse' },
  2: { label: "6'00\"–6'20\"", description: 'Endurance fondamentale' },
  3: { label: "5'35\"–5'45\"", description: 'Allure marathon Sub-4h' },
  4: { label: "5'10\"–5'30\"", description: 'Seuil, fractionné tempo' },
  5: { label: "4'40\"–5'05\"", description: 'VO2max, intervalles courts' },
};
