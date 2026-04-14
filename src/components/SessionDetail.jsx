'use client';
import { useState } from 'react';
import { ArrowLeft, Zap, Activity, Heart, Clock, Target, AlertTriangle, CheckCircle, Info } from 'lucide-react';
import { estimateFCMax, getZones, PACES_BY_ZONE } from '@/lib/heartRateZones';

const USER_AGE = 59;
const FC_MAX = estimateFCMax(USER_AGE); // 166 bpm

const TABS = [
  { id: 'objectifs', label: 'Objectifs' },
  { id: 'structure', label: 'Structure' },
  { id: 'zones', label: 'Zones FC' },
  { id: 'conseils', label: 'Conseils' },
];

function ZoneBar({ zone, fcMax, isCurrent }) {
  const pct = Math.round((zone.max / fcMax) * 100);
  return (
    <div
      className={`rounded-xl p-3 ${isCurrent ? 'ring-2 ring-[#FC4C02]' : ''}`}
      style={{ background: zone.bgColor }}
    >
      <div className="flex justify-between items-center mb-1.5">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-sm" style={{ background: zone.color }} />
          <span className="text-xs font-bold text-gray-900">
            {zone.label}
            {isCurrent && (
              <span className="ml-2 text-[9px] font-black text-[#FC4C02] bg-orange-100 px-1.5 py-0.5 rounded-full">
                AUJOURD'HUI
              </span>
            )}
          </span>
        </div>
        <span className="text-xs font-bold" style={{ color: zone.textColor }}>
          {zone.min}–{zone.max} bpm
        </span>
      </div>
      <div className="h-1.5 bg-white/60 rounded-full overflow-hidden">
        <div className="h-full rounded-full" style={{ background: zone.color, width: `${pct}%` }} />
      </div>
      <p className="text-[10px] mt-1.5" style={{ color: zone.textColor }}>{zone.description}</p>
      <p className="text-[10px] mt-0.5 font-semibold" style={{ color: zone.textColor }}>
        Allure cible : {PACES_BY_ZONE[zone.id]?.label}
      </p>
    </div>
  );
}

function ObjectifsTab({ session }) {
  const objectives = [
    {
      icon: <Zap size={14} className="text-[#FC4C02]" />,
      bg: 'bg-orange-50',
      title: 'Ancrer l\'allure marathon',
      desc: `Graver le rythme ${session.targetPace || "5'40\"/km"} dans la mémoire musculaire. L'allure doit devenir automatique, sans effort conscient.`,
    },
    {
      icon: <Activity size={14} className="text-purple-600" />,
      bg: 'bg-purple-50',
      title: 'Économie de course',
      desc: 'Maintenir une cadence de 174–178 spm. Foulée efficace, bras actifs, regard droit devant.',
    },
    {
      icon: <Heart size={14} className="text-green-600" />,
      bg: 'bg-green-50',
      title: 'Gestion cardiaque',
      desc: 'FC cible 140–150 bpm en Zone 3. Si FC dépasse 155 bpm, réduire l\'allure immédiatement.',
    },
  ];

  const metrics = [
    { label: 'Allure cible', value: session.targetPace || "5'40\"", unit: '/km', note: '± 5 sec acceptable', noteColor: 'text-[#FC4C02]' },
    { label: 'FC cible', value: '140–150', unit: 'bpm', note: 'Zone 3', noteColor: 'text-purple-600' },
    { label: 'Cadence', value: '174–178', unit: 'spm', note: 'Optimal marathon', noteColor: 'text-green-600' },
    { label: 'Distance', value: '~11', unit: 'km', note: 'Échauff. inclus', noteColor: 'text-gray-400' },
  ];

  return (
    <>
      <div className="bg-white rounded-xl shadow-sm mx-3 mb-3 p-4">
        <p className="text-sm font-bold text-gray-900 mb-3">Objectifs de la séance</p>
        <div className="flex flex-col gap-3">
          {objectives.map(({ icon, bg, title, desc }) => (
            <div key={title} className="flex gap-3 items-start">
              <div className={`w-7 h-7 ${bg} rounded-lg flex items-center justify-center flex-shrink-0`}>
                {icon}
              </div>
              <div>
                <p className="text-[13px] font-bold text-gray-900">{title}</p>
                <p className="text-[11px] text-gray-500 mt-0.5 leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm mx-3 mb-3 p-4">
        <p className="text-sm font-bold text-gray-900 mb-3">Métriques cibles</p>
        <div className="grid grid-cols-2 gap-2">
          {metrics.map(({ label, value, unit, note, noteColor }) => (
            <div key={label} className="bg-gray-50 rounded-lg p-3">
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide">{label}</p>
              <p className="text-base font-black text-gray-900 mt-0.5">
                {value} <span className="text-xs font-normal text-gray-500">{unit}</span>
              </p>
              <p className={`text-[10px] font-semibold mt-0.5 ${noteColor}`}>{note}</p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function StructureTab({ session, currentWeek }) {
  const steps = [
    {
      num: 1,
      title: 'Échauffement',
      duration: '15 min',
      durationColor: 'text-blue-700',
      durationBg: 'bg-blue-100',
      desc: "Course facile à 6'20\"/km · FC < 125 bpm · Montée progressive. 3 accélérations de 20s en fin d'échauffement.",
    },
    {
      num: 2,
      title: 'Corps de séance',
      duration: `${session.duration - 25} min`,
      durationColor: 'text-orange-700',
      durationBg: 'bg-orange-100',
      desc: `Allure marathon constante 5'40\"/km · FC 140–150 bpm · Cadence 174+ spm. Contrôle toutes les 5 minutes sur la montre.`,
    },
    {
      num: 3,
      title: 'Retour au calme',
      duration: '10 min',
      durationColor: 'text-green-700',
      durationBg: 'bg-green-100',
      desc: "Trot léger à 6'45\"/km · FC redescend sous 120 bpm · Étirements dynamiques post-course.",
    },
  ];

  const progression = [
    { weeks: 'Sem. 5–8', duration: 30, maxDuration: 75 },
    { weeks: 'Sem. 9–16', duration: 45, maxDuration: 75 },
    { weeks: 'Sem. 17–20', duration: 60, maxDuration: 75, current: true },
    { weeks: 'Sem. 21–24', duration: 75, maxDuration: 75 },
  ];

  return (
    <>
      <div className="bg-white rounded-xl shadow-sm mx-3 mb-3 p-4">
        <p className="text-sm font-bold text-gray-900 mb-3">Structure de la séance</p>
        <div className="divide-y divide-gray-50">
          {steps.map(({ num, title, duration, durationColor, durationBg, desc }) => (
            <div key={num} className="flex gap-3 py-3 first:pt-0 last:pb-0">
              <div className="w-6 h-6 rounded-full bg-[#FC4C02] text-white text-[10px] font-black flex items-center justify-center flex-shrink-0 mt-0.5">
                {num}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <p className="text-[13px] font-bold text-gray-900">{title}</p>
                  <span className={`text-[11px] font-bold ${durationColor} ${durationBg} px-2 py-0.5 rounded-full`}>
                    {duration}
                  </span>
                </div>
                <p className="text-[11px] text-gray-500 mt-1 leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm mx-3 mb-3 p-4">
        <p className="text-sm font-bold text-gray-900 mb-3">Progression du volume spécifique</p>
        <div className="flex flex-col gap-3">
          {progression.map(({ weeks, duration, maxDuration, current }) => (
            <div key={weeks} className="flex items-center gap-3">
              <span className={`text-xs w-24 flex-shrink-0 ${current ? 'font-bold text-[#FC4C02]' : 'text-gray-400'}`}>
                {weeks}{current ? ' ←' : ''}
              </span>
              <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    background: current ? '#FC4C02' : '#D1D5DB',
                    width: `${(duration / maxDuration) * 100}%`,
                  }}
                />
              </div>
              <span className={`text-xs font-bold w-12 text-right ${current ? 'text-[#FC4C02]' : 'text-gray-400'}`}>
                {duration} min
              </span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function ZonesTab() {
  const zones = getZones(FC_MAX);
  return (
    <>
      <div className="bg-white rounded-xl shadow-sm mx-3 mb-3 p-4">
        <p className="text-sm font-bold text-gray-900 mb-3">
          Zones cardiaques · FCmax {FC_MAX} bpm
        </p>
        <div className="flex flex-col gap-2">
          {zones.map((zone) => (
            <ZoneBar key={zone.id} zone={zone} fcMax={FC_MAX} isCurrent={zone.id === 3} />
          ))}
        </div>
        <div className="mt-3 p-2.5 bg-gray-50 rounded-lg">
          <p className="text-[10px] text-gray-500 leading-relaxed">
            <span className="font-bold text-gray-700">FCmax estimée {FC_MAX} bpm</span> — Formule Gellish : 207 − (0.7 × 59 ans). Affinez avec un test terrain sur 5 km ou 1000m.
          </p>
        </div>
      </div>
    </>
  );
}

function ConseilsTab({ session }) {
  const warnings = [
    { type: 'danger', icon: <AlertTriangle size={13} />, text: `FC > 155 bpm → réduire immédiatement l'allure à 6'00"/km` },
    { type: 'warning', icon: <Info size={13} />, text: `Allure > 5'35"/km → risque de sur-allure, épargner pour dimanche` },
    { type: 'success', icon: <CheckCircle size={13} />, text: `Séance réussie si allure 5'35"–5'45" ET FC < 150 bpm sur la majorité` },
  ];

  const warningStyles = {
    danger: { bg: 'bg-red-50', text: 'text-red-800', icon: 'text-red-600' },
    warning: { bg: 'bg-amber-50', text: 'text-amber-800', icon: 'text-amber-600' },
    success: { bg: 'bg-green-50', text: 'text-green-800', icon: 'text-green-600' },
  };

  const tips = [
    { icon: <Clock size={12} className="text-blue-600" />, bg: 'bg-blue-50', title: 'Timing', text: 'Matin ou fin d\'après-midi. Éviter les 2h après un repas copieux.' },
    { icon: <Heart size={12} className="text-green-600" />, bg: 'bg-green-50', title: 'Hydratation', text: '500 ml d\'eau 2h avant. En été : prévoir une gourde. Pas de café 1h avant si sensible.' },
    { icon: <Zap size={12} className="text-[#FC4C02]" />, bg: 'bg-orange-50', title: 'Chaussures', text: 'Chaussures de compétition ou carbon plate si disponible. Simuler les conditions du jour J.' },
  ];

  return (
    <>
      <div className="bg-white rounded-xl shadow-sm mx-3 mb-3 p-4">
        <p className="text-sm font-bold text-gray-900 mb-3">Conseils pré-séance</p>
        <div className="divide-y divide-gray-50">
          {tips.map(({ icon, bg, title, text }) => (
            <div key={title} className="flex gap-3 py-2.5 first:pt-0 last:pb-0 items-start">
              <div className={`w-7 h-7 ${bg} rounded-lg flex items-center justify-center flex-shrink-0`}>{icon}</div>
              <div>
                <p className="text-xs font-bold text-gray-900">{title}</p>
                <p className="text-[11px] text-gray-500 mt-0.5 leading-relaxed">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm mx-3 mb-3 p-4">
        <p className="text-sm font-bold text-gray-900 mb-3">Signaux d'alerte</p>
        <div className="flex flex-col gap-2">
          {warnings.map(({ type, icon, text }) => {
            const s = warningStyles[type];
            return (
              <div key={text} className={`flex gap-2.5 items-start p-2.5 rounded-lg ${s.bg}`}>
                <span className={s.icon}>{icon}</span>
                <p className={`text-[11px] font-medium leading-relaxed ${s.text}`}>{text}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm mx-3 mb-4 p-4">
        <p className="text-sm font-bold text-gray-900 mb-2">Récupération post-séance</p>
        <p className="text-xs text-gray-500 leading-relaxed">
          Étirements quadriceps, mollets et fléchisseurs de hanche (10 min). Protéines dans les 30 min.
          Repos ou marche samedi.{' '}
          <span className="font-bold text-gray-900">
            Sortie longue dimanche à 6h00 de récupération minimum.
          </span>
        </p>
      </div>
    </>
  );
}

export default function SessionDetail({ session, weekNumber, onBack }) {
  const [activeTab, setActiveTab] = useState('objectifs');

  if (!session) return null;

  const typeConfig = {
    run: { bg: 'bg-orange-50', icon: <Zap size={18} className="text-[#FC4C02]" /> },
    rowing: { bg: 'bg-blue-50', icon: <Activity size={18} className="text-blue-600" /> },
    pilates: { bg: 'bg-purple-50', icon: <Activity size={18} className="text-purple-600" /> },
    rest: { bg: 'bg-gray-50', icon: <Clock size={18} className="text-gray-400" /> },
  };
  const cfg = typeConfig[session.type] || typeConfig.rest;

  return (
    <div>
      {/* Header */}
      <div className="bg-[#FC4C02] px-4 pt-10 pb-4 text-white">
        <div className="flex items-center gap-3 mb-3">
          <button
            onClick={onBack}
            className="bg-white/20 rounded-lg px-3 py-1.5 text-xs font-semibold flex items-center gap-1"
          >
            <ArrowLeft size={12} />
            Retour
          </button>
          <span className="text-[11px] font-semibold opacity-80 uppercase tracking-wide">
            Sem. {weekNumber} · {session.dayName}
          </span>
        </div>
        <div className="flex justify-between items-start">
          <div>
            <p className="text-xl font-black leading-tight">{session.title}</p>
            <p className="text-xs opacity-85 mt-1">{session.description}</p>
          </div>
          {session.duration > 0 && (
            <div className="bg-white/20 rounded-xl px-3 py-2 text-center flex-shrink-0 ml-3">
              <p className="text-[10px] opacity-80 font-semibold">DURÉE</p>
              <p className="text-lg font-black">{session.duration} min</p>
            </div>
          )}
        </div>
        <div className="flex gap-2 mt-3 flex-wrap">
          <span className="text-[10px] font-bold bg-white/20 text-white px-2.5 py-1 rounded-full capitalize">
            {session.sport || 'Repos'}
          </span>
          {session.intensity !== 'none' && (
            <span className="text-[10px] font-bold bg-white/20 text-white px-2.5 py-1 rounded-full capitalize">
              Intensité {session.intensity === 'high' ? 'haute' : session.intensity === 'medium' ? 'modérée' : 'faible'}
            </span>
          )}
          {session.type === 'run' && session.duration > 0 && (
            <span className="text-[10px] font-bold bg-white/20 text-white px-2.5 py-1 rounded-full">
              ~{Math.round((session.duration / 60) * 10)} km
            </span>
          )}
        </div>
      </div>

      {/* Tabs */}
      {session.type !== 'rest' && (
        <>
          <div className="bg-white border-b border-gray-100 flex">
            {TABS.map(({ id, label }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex-1 py-3 text-xs font-bold border-b-2 transition-all ${
                  activeTab === id ? 'text-[#FC4C02] border-[#FC4C02]' : 'text-gray-400 border-transparent'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="pt-3 pb-4">
            {activeTab === 'objectifs' && <ObjectifsTab session={session} />}
            {activeTab === 'structure' && <StructureTab session={session} currentWeek={weekNumber} />}
            {activeTab === 'zones' && <ZonesTab />}
            {activeTab === 'conseils' && <ConseilsTab session={session} />}
          </div>
        </>
      )}

      {session.type === 'rest' && (
        <div className="bg-white rounded-xl shadow-sm mx-3 mt-3 p-5 text-center">
          <div className="w-12 h-12 bg-gray-100 rounded-full mx-auto flex items-center justify-center mb-3">
            <Clock size={22} className="text-gray-400" />
          </div>
          <p className="text-sm font-bold text-gray-900">Journée de repos</p>
          <p className="text-xs text-gray-500 mt-1.5 leading-relaxed max-w-xs mx-auto">
            Hydratation · Alimentation soignée · Sommeil prioritaire.
            Marche légère possible. La récupération est une partie de l'entraînement.
          </p>
        </div>
      )}
    </div>
  );
}
