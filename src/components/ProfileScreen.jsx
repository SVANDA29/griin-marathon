'use client';
import { CheckCircle, XCircle } from 'lucide-react';

export default function ProfileScreen() {
  const weekStructure = [
    { day: 'Lundi', session: "Course — Endurance fondamentale ~1h · 6'15\"/km" },
    { day: 'Mardi', session: 'Rameur — Cardio croisé < 45 min' },
    { day: 'Mercredi', session: 'Course — Fractionné / Qualité' },
    { day: 'Jeudi', session: 'Pilates — Renforcement / Mobilité ~45 min' },
    { day: 'Vendredi', session: "Course — Allure marathon 5'40\"/km" },
    { day: 'Samedi', session: 'Repos complet' },
    { day: 'Dimanche', session: 'Course — Sortie longue progressive' },
  ];

  return (
    <div>
      {/* Header */}
      <div className="bg-[#FC4C02] px-4 pt-12 pb-6 text-white text-center">
        <div className="w-16 h-16 rounded-full bg-white/25 mx-auto mb-3 flex items-center justify-center">
          <span className="text-2xl font-black">SV</span>
        </div>
        <p className="text-lg font-black">Stéphane Vandaele</p>
        <p className="text-xs opacity-80 mt-0.5">Marseille · 59 ans · 12 marathons</p>
      </div>

      {/* Stats */}
      <div className="bg-white rounded-xl shadow-sm mx-3 mt-3 p-4">
        <p className="text-sm font-bold text-gray-900 mb-3">Statistiques athlète</p>
        <div className="grid grid-cols-2 gap-2">
          {[
            { label: 'Marathons', value: '12' },
            { label: 'Objectif', value: '3h59' },
            { label: 'Allure cible', value: "5'40\"/km" },
            { label: 'FC Zone 2', value: '< 135 bpm' },
          ].map(({ label, value }) => (
            <div key={label} className="bg-gray-50 rounded-lg p-3">
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide">{label}</p>
              <p className="text-base font-black text-gray-900 mt-0.5">{value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Connexions */}
      <div className="bg-white rounded-xl shadow-sm mx-3 mt-3 p-4">
        <p className="text-sm font-bold text-gray-900 mb-3">Sources de données</p>

        <div className="flex items-center justify-between py-2.5 border-b border-gray-50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-orange-50 rounded-xl flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FC4C02" strokeWidth="2.5">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
              </svg>
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900">Strava API</p>
              <p className="text-xs text-gray-400">Montre Huawei Watch</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <XCircle size={14} className="text-orange-400" />
            <span className="text-xs font-semibold text-orange-600">Non connecté</span>
          </div>
        </div>

        <div className="flex items-center justify-between py-2.5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-green-50 rounded-xl flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#16A34A" strokeWidth="2.5">
                <rect x="3" y="3" width="18" height="18" rx="2"/>
                <path d="M3 9h18M9 21V9"/>
              </svg>
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900">Plan d'entraînement</p>
              <p className="text-xs text-gray-400">27 sem. · 18 oct. 2026</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle size={14} className="text-green-500" />
            <span className="text-xs font-semibold text-green-600">Actif</span>
          </div>
        </div>
      </div>

      {/* Weekly structure */}
      <div className="bg-white rounded-xl shadow-sm mx-3 mt-3 mb-4 p-4">
        <p className="text-sm font-bold text-gray-900 mb-3">Structure hebdomadaire fixe</p>
        <div className="flex flex-col gap-2.5">
          {weekStructure.map(({ day, session }) => (
            <div key={day} className="flex gap-3">
              <span className="text-xs text-gray-400 font-medium w-16 flex-shrink-0 pt-0.5">{day}</span>
              <span className="text-xs text-gray-700 font-medium leading-relaxed">{session}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
