'use client';
import { Heart, Zap, Timer, MapPin, Activity } from 'lucide-react';

export default function ActivitySummary({ activity }) {
  if (!activity) {
    return (
      <div className="bg-white rounded-xl shadow-sm mx-3 mb-3 p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-bold text-gray-900">Dernière activité Strava</p>
          <span className="text-xs font-semibold text-gray-400 bg-gray-100 px-2 py-1 rounded-full">
            Non connecté
          </span>
        </div>
        <div className="flex flex-col items-center justify-center py-6 gap-2">
          <Activity size={32} className="text-gray-300" />
          <p className="text-sm text-gray-400">Connectez Strava pour voir vos activités</p>
        </div>
      </div>
    );
  }

  const { name, type, date, distanceKm, durationLabel, paceLabel, avgHeartRate, avgCadence, isZone2 } = activity;
  const activityDate = new Date(date);
  const dateLabel = activityDate.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });

  return (
    <div className="bg-white rounded-xl shadow-sm mx-3 mb-3 p-4">
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-bold text-gray-900">Dernière activité Strava</p>
        <span className="text-xs font-semibold text-[#FC4C02] bg-orange-50 px-2 py-1 rounded-full">
          {type}
        </span>
      </div>

      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center flex-shrink-0">
          <Zap size={18} className="text-[#FC4C02]" />
        </div>
        <div>
          <p className="text-sm font-bold text-gray-900">{name}</p>
          <p className="text-xs text-gray-500 capitalize">{dateLabel}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 mb-3">
        <div className="bg-gray-50 rounded-lg p-3">
          <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide">Distance</p>
          <p className="text-lg font-black text-gray-900 mt-0.5">
            {distanceKm} <span className="text-xs font-normal text-gray-500">km</span>
          </p>
        </div>
        <div className="bg-gray-50 rounded-lg p-3">
          <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide">Durée</p>
          <p className="text-lg font-black text-gray-900 mt-0.5">
            {durationLabel}
          </p>
        </div>
        <div className="bg-gray-50 rounded-lg p-3">
          <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide">Allure moy.</p>
          <p className="text-lg font-black text-gray-900 mt-0.5">
            {paceLabel} <span className="text-xs font-normal text-gray-500">/km</span>
          </p>
        </div>
        <div className="bg-gray-50 rounded-lg p-3">
          <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide">FC moyenne</p>
          <div className="flex items-center gap-1.5 mt-0.5">
            <p className="text-lg font-black text-gray-900">
              {avgHeartRate || '--'} <span className="text-xs font-normal text-gray-500">bpm</span>
            </p>
            {isZone2 && avgHeartRate && (
              <span className="text-[9px] font-bold bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full">Z2</span>
            )}
          </div>
        </div>
        <div className="bg-gray-50 rounded-lg p-3 col-span-2">
          <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide">Cadence moyenne</p>
          <p className="text-lg font-black text-gray-900 mt-0.5">
            {avgCadence || '--'} <span className="text-xs font-normal text-gray-500">spm</span>
          </p>
        </div>
      </div>

      {isZone2 && avgHeartRate && (
        <div className="flex items-center gap-2 bg-green-50 rounded-lg px-3 py-2">
          <Heart size={14} className="text-green-600 flex-shrink-0" />
          <p className="text-xs font-semibold text-green-700">FC &lt; 135 bpm · Zone 2 optimale ✓</p>
        </div>
      )}
      {avgHeartRate && !isZone2 && (
        <div className="flex items-center gap-2 bg-orange-50 rounded-lg px-3 py-2">
          <Heart size={14} className="text-[#FC4C02] flex-shrink-0" />
          <p className="text-xs font-semibold text-orange-700">FC au-dessus de Zone 2 · Vérifier l'intensité</p>
        </div>
      )}
    </div>
  );
}
