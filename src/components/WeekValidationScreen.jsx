'use client';
import { useState } from 'react';
import { RefreshCw, CheckCircle, AlertCircle, Clock, XCircle, Minus } from 'lucide-react';
import { useWeekValidation } from '@/hooks/useWeekValidation';
import { getCurrentWeek } from '@/data/trainingPlan';

// ─── Config visuelle par statut ───────────────────────────────────────────────
const STATUS_CONFIG = {
  validated: {
    ring: 'bg-green-100',
    icon: <CheckCircle size={16} className="text-green-600" />,
    badge: 'bg-green-100 text-green-800',
    label: 'Validé',
  },
  partial: {
    ring: 'bg-amber-100',
    icon: <AlertCircle size={16} className="text-amber-500" />,
    badge: 'bg-amber-100 text-amber-800',
    label: 'Partiel',
  },
  missed: {
    ring: 'bg-red-100',
    icon: <XCircle size={16} className="text-red-500" />,
    badge: 'bg-red-100 text-red-800',
    label: 'Manqué',
  },
  pending: {
    ring: 'border-2 border-gray-200',
    icon: <Clock size={16} className="text-gray-300" />,
    badge: 'bg-gray-100 text-gray-500',
    label: 'En attente',
  },
  rest: {
    ring: 'bg-gray-100',
    icon: <Minus size={16} className="text-gray-400" />,
    badge: 'bg-gray-100 text-gray-400',
    label: 'Repos',
  },
};

const TYPE_ICON_COLOR = {
  run: '#FC4C02', rowing: '#2563EB', pilates: '#7C3AED', rest: '#9CA3AF',
};

function SportIcon({ type, size = 12 }) {
  const color = TYPE_ICON_COLOR[type] || '#9CA3AF';
  if (type === 'run') return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5">
      <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
    </svg>
  );
  if (type === 'rowing') return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5">
      <path d="M3 17c3-3 6-4 9-1s6 2 9-1"/><path d="M3 9c3-3 6-4 9-1s6 2 9-1"/>
    </svg>
  );
  if (type === 'pilates') return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5">
      <circle cx="12" cy="12" r="10"/><path d="M8 12h8M12 8v8"/>
    </svg>
  );
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
    </svg>
  );
}

function ScoreRing({ score, size = 56 }) {
  const r = 22;
  const circ = 2 * Math.PI * r;
  const filled = (score / 100) * circ;
  const color = score >= 80 ? '#059669' : score >= 50 ? '#F59E0B' : '#EF4444';
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" style={{ flexShrink: 0 }}>
      <circle cx="28" cy="28" r={r} fill="none" stroke="#F3F4F6" strokeWidth="4" />
      <circle
        cx="28" cy="28" r={r} fill="none" stroke={color} strokeWidth="4"
        strokeDasharray={`${filled} ${circ}`}
        strokeLinecap="round"
        transform="rotate(-90 28 28)"
        style={{ transition: 'stroke-dasharray 0.6s ease' }}
      />
      <text x="28" y="33" textAnchor="middle" fontSize="13" fontWeight="800" fill={color}>{score}</text>
    </svg>
  );
}

function SessionRow({ result, isToday }) {
  const { day, status, badges, warning, matchedActivity } = result;
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.pending;
  const bgRing = TYPE_ICON_COLOR[day.type] || '#9CA3AF';

  return (
    <div
      className={`flex items-start gap-3 py-3 border-b border-gray-50 last:border-none ${isToday ? 'bg-orange-50/50 -mx-4 px-4 rounded-lg' : ''}`}
    >
      {/* Status ring */}
      <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${cfg.ring}`}>
        {cfg.icon}
      </div>

      {/* Sport icon */}
      <div
        className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: `${bgRing}18` }}
      >
        <SportIcon type={day.type} size={14} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          <p className="text-[13px] font-bold text-gray-900">{day.dayName}</p>
          {isToday && (
            <span className="text-[9px] font-black bg-[#FC4C02] text-white px-1.5 py-0.5 rounded-full">
              AUJOURD'HUI
            </span>
          )}
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${cfg.badge}`}>
            {cfg.label}
          </span>
          {badges?.map(b => (
            <span key={b} className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-green-100 text-green-800">
              {b}
            </span>
          ))}
        </div>

        {/* Activité détectée */}
        {matchedActivity && status !== 'rest' && (
          <div className="mt-1.5 bg-gray-50 rounded-lg px-2.5 py-1.5 flex items-center gap-2">
            <SportIcon type={day.type} size={11} />
            <p className="text-[11px] font-semibold text-gray-700 truncate">
              {matchedActivity.name} · {matchedActivity.distanceKm > 0 ? `${matchedActivity.distanceKm} km · ` : ''}
              {matchedActivity.durationLabel}
              {matchedActivity.avgHeartRate ? ` · ${matchedActivity.avgHeartRate} bpm` : ''}
            </p>
          </div>
        )}

        {/* Pas d'activité */}
        {!matchedActivity && status === 'pending' && day.type !== 'rest' && (
          <p className="text-[11px] text-gray-400 mt-1">Aucune activité détectée</p>
        )}

        {/* Warning */}
        {warning && (
          <div className="mt-1.5 flex items-start gap-1.5 bg-amber-50 rounded-lg px-2.5 py-1.5">
            <AlertCircle size={11} className="text-amber-500 flex-shrink-0 mt-0.5" />
            <p className="text-[10px] text-amber-700 font-medium leading-relaxed">{warning}</p>
          </div>
        )}
      </div>
    </div>
  );
}

const PHASE_COLORS = {
  'Base': 'bg-blue-100 text-blue-700',
  'Construction': 'bg-orange-100 text-orange-700',
  'Développement spécifique': 'bg-red-100 text-red-700',
  'Pic de forme': 'bg-purple-100 text-purple-700',
  'Affûtage': 'bg-green-100 text-green-700',
};

export default function WeekValidationScreen() {
  const currentWeek = getCurrentWeek();
  const [selectedWeek, setSelectedWeek] = useState(currentWeek);
  const {
    weekData, validationResults, weekScore,
    sessionCount, loading, isConnected, refresh,
  } = useWeekValidation(selectedWeek);

  const todayDayIdx = (() => { const d = new Date().getDay(); return d === 0 ? 6 : d - 1; })();
  const formatDate = (iso) => new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  const pct = sessionCount.total > 0 ? Math.round((sessionCount.done / sessionCount.total) * 100) : 0;
  const scoreColor = weekScore >= 80 ? 'text-green-600' : weekScore >= 50 ? 'text-amber-500' : 'text-red-500';

  return (
    <div>
      {/* Header */}
      <div className="bg-[#FC4C02] px-4 pt-12 pb-5 text-white">
        <div className="flex justify-between items-start mb-4">
          <div>
            <p className="text-[11px] font-semibold opacity-80 tracking-wider uppercase">
              Semaine {weekData.weekNumber} · {formatDate(weekData.startDate)}–{formatDate(weekData.endDate)}
            </p>
            <p className="text-lg font-black mt-0.5">Validation des séances</p>
          </div>
          <div className="flex flex-col items-center bg-white/20 rounded-xl px-3 py-2">
            <p className="text-2xl font-black leading-none">{sessionCount.done}/{sessionCount.total}</p>
            <p className="text-[10px] opacity-80 mt-0.5">complétées</p>
          </div>
        </div>

        {/* Progress bar */}
        <div>
          <div className="flex justify-between text-[10px] font-semibold opacity-80 mb-1.5">
            <span>Progression semaine</span>
            <span>{pct}%</span>
          </div>
          <div className="h-1.5 bg-white/25 rounded-full overflow-hidden">
            <div
              className="h-full bg-white rounded-full transition-all duration-700"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Week selector */}
      <div className="bg-white border-b border-gray-100 px-3 py-2.5 flex gap-2 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
        {Array.from({ length: getCurrentWeek() }, (_, i) => i + 1).map(w => (
          <button
            key={w}
            onClick={() => setSelectedWeek(w)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
              selectedWeek === w ? 'bg-[#FC4C02] text-white' :
              w === currentWeek ? 'bg-orange-100 text-[#FC4C02]' : 'bg-gray-100 text-gray-500'
            }`}
          >
            S{w}
          </button>
        ))}
      </div>

      {/* Score + meta */}
      <div className="bg-white mx-3 mt-3 rounded-xl shadow-sm p-4 flex items-center gap-4">
        <ScoreRing score={weekScore} />
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-sm font-bold text-gray-900">Score semaine</p>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${PHASE_COLORS[weekData.phase] || 'bg-gray-100 text-gray-600'}`}>
              {weekData.phase}
            </span>
            {!isConnected && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-100 text-orange-700">
                Mock data
              </span>
            )}
          </div>
          <p className={`text-2xl font-black ${scoreColor} mt-0.5`}>{weekScore}/100</p>
          <p className="text-[11px] text-gray-400 mt-0.5">
            {weekScore >= 80 ? 'Excellente semaine · Continue comme ça !' :
             weekScore >= 50 ? 'Semaine correcte · Quelques séances à rattraper.' :
             'Semaine difficile · Identifie les obstacles.'}
          </p>
        </div>
        <button
          onClick={refresh}
          className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0"
        >
          <RefreshCw size={14} className={`text-gray-500 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Sessions list */}
      <div className="bg-white mx-3 mt-3 mb-4 rounded-xl shadow-sm p-4">
        <p className="text-sm font-bold text-gray-900 mb-1">Détail des séances</p>
        <p className="text-xs text-gray-400 mb-3">Correspondance automatique Strava · Fenêtre ±1 jour</p>
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <RefreshCw size={20} className="text-gray-300 animate-spin" />
          </div>
        ) : (
          validationResults.map((result, i) => (
            <SessionRow
              key={result.day.dayIndex}
              result={result}
              isToday={selectedWeek === currentWeek && result.day.dayIndex === todayDayIdx}
            />
          ))
        )}
      </div>

      {/* Rules card */}
      <div className="bg-white mx-3 mb-4 rounded-xl shadow-sm p-4">
        <p className="text-sm font-bold text-gray-900 mb-3">Règles de validation</p>
        <div className="flex flex-col gap-2">
          {[
            { color: '#FC4C02', text: 'Type de sport correct (Run / Rowing / Workout selon le jour)' },
            { color: '#FC4C02', text: 'Fenêtre ±1 jour de tolérance pour les décalages' },
            { color: '#F59E0B', text: 'Durée ≥ 70% de la durée prévue → Validé · 40–70% → Partiel' },
            { color: '#7C3AED', text: 'Allure vérifiée ± 10 sec sur les séances marathon vendredi' },
            { color: '#059669', text: 'Badge Z2 automatique si FC moyenne < 135 bpm' },
          ].map(({ color, text }) => (
            <div key={text} className="flex gap-2.5 items-start">
              <div className="w-1.5 h-1.5 rounded-sm mt-1.5 flex-shrink-0" style={{ background: color }} />
              <p className="text-[11px] text-gray-600 leading-relaxed">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
