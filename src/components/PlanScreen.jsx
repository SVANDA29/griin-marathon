'use client';
import { useState, useEffect, useRef } from 'react';
import { CheckCircle, Circle, ChevronRight } from 'lucide-react';
import { trainingPlan, getCurrentWeek } from '@/data/trainingPlan';
import SessionDetail from './SessionDetail';

const TYPE_CONFIG = {
  run:     { bg: 'bg-orange-50', iconColor: '#FC4C02' },
  rowing:  { bg: 'bg-blue-50',   iconColor: '#2563EB' },
  pilates: { bg: 'bg-purple-50', iconColor: '#7C3AED' },
  rest:    { bg: 'bg-gray-50',   iconColor: '#9CA3AF' },
};

const PHASE_COLORS = {
  'Base': 'bg-blue-100 text-blue-700',
  'Construction': 'bg-orange-100 text-orange-700',
  'Développement spécifique': 'bg-red-100 text-red-700',
  'Pic de forme': 'bg-purple-100 text-purple-700',
  'Affûtage': 'bg-green-100 text-green-700',
};

function DayCard({ day, isToday, isDone, onClick }) {
  const cfg = TYPE_CONFIG[day.type] || TYPE_CONFIG.rest;

  const icon = day.type === 'run' ? (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={cfg.iconColor} strokeWidth="2.5"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
  ) : day.type === 'rowing' ? (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={cfg.iconColor} strokeWidth="2.5"><path d="M3 17c3-3 6-4 9-1s6 2 9-1"/><path d="M3 9c3-3 6-4 9-1s6 2 9-1"/></svg>
  ) : day.type === 'pilates' ? (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={cfg.iconColor} strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><path d="M8 12h8M12 8v8"/></svg>
  ) : (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={cfg.iconColor} strokeWidth="2.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
  );

  return (
    <button
      onClick={onClick}
      className={`w-full text-left bg-white rounded-xl mb-2 p-3.5 flex items-center gap-3 shadow-sm border-l-4 active:scale-[0.98] transition-transform ${isToday ? 'border-[#FC4C02]' : 'border-transparent'} ${day.type === 'rest' ? 'opacity-60' : ''}`}
      style={{ marginLeft: 12, marginRight: 12, width: 'calc(100% - 24px)' }}
    >
      <div className="flex-shrink-0">
        {isDone ? <CheckCircle size={22} className="text-[#FC4C02]" /> : <Circle size={22} className="text-gray-300" />}
      </div>
      <div className={`w-9 h-9 ${cfg.bg} rounded-xl flex items-center justify-center flex-shrink-0`}>{icon}</div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-[13px] font-bold text-gray-900">{day.dayName}</p>
          {isToday && <span className="text-[9px] font-bold bg-[#FC4C02] text-white px-1.5 py-0.5 rounded-full">AUJOURD'HUI</span>}
        </div>
        <p className="text-[11px] text-gray-500 mt-0.5 truncate">{day.description}</p>
        {day.duration > 0 && <p className="text-[10px] text-gray-400 mt-0.5">{day.duration} min</p>}
      </div>
      {day.type !== 'rest' && <ChevronRight size={16} className="text-gray-300 flex-shrink-0" />}
    </button>
  );
}

export default function PlanScreen() {
  const currentWeek = getCurrentWeek();
  const [selectedWeek, setSelectedWeek] = useState(currentWeek);
  const [selectedSession, setSelectedSession] = useState(null);
  const chipsRef = useRef(null);

  useEffect(() => {
    if (chipsRef.current) {
      const chip = chipsRef.current.querySelector(`[data-week="${selectedWeek}"]`);
      if (chip) chip.scrollIntoView({ inline: 'center', behavior: 'smooth', block: 'nearest' });
    }
  }, [selectedWeek]);

  const week = trainingPlan[selectedWeek - 1];
  const todayDayIdx = (() => { const d = new Date().getDay(); return d === 0 ? 6 : d - 1; })();
  const formatDate = (iso) => new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  const isDone = (dayIdx) => {
    if (selectedWeek < currentWeek) return dayIdx !== 5;
    if (selectedWeek === currentWeek) return dayIdx < todayDayIdx && dayIdx !== 5;
    return false;
  };

  if (selectedSession) {
    return (
      <SessionDetail
        session={selectedSession}
        weekNumber={selectedWeek}
        onBack={() => setSelectedSession(null)}
      />
    );
  }

  return (
    <div>
      <div className="bg-[#FC4C02] px-4 pt-12 pb-4 text-white">
        <p className="text-[11px] font-semibold opacity-80 tracking-wider uppercase">Plan d'entraînement</p>
        <p className="text-lg font-black">27 semaines · Marathon Anvers</p>
        <p className="text-xs opacity-80 mt-0.5">14 avr. → 18 oct. 2026</p>
      </div>

      <div className="bg-white border-b border-gray-100">
        <div ref={chipsRef} className="flex gap-2 overflow-x-auto px-3 py-2.5" style={{ scrollbarWidth: 'none' }}>
          {trainingPlan.map((w) => (
            <button
              key={w.weekNumber}
              data-week={w.weekNumber}
              onClick={() => setSelectedWeek(w.weekNumber)}
              className={`flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                selectedWeek === w.weekNumber ? 'bg-[#FC4C02] text-white' :
                w.weekNumber === currentWeek ? 'bg-orange-100 text-[#FC4C02]' : 'bg-gray-100 text-gray-500'
              }`}
            >
              S{w.weekNumber}
            </button>
          ))}
        </div>
      </div>

      <div className="px-3 py-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-gray-900">Semaine {week.weekNumber} sur 27</p>
            <p className="text-xs text-gray-500">{formatDate(week.startDate)} – {formatDate(week.endDate)}</p>
          </div>
          <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${PHASE_COLORS[week.phase] || 'bg-gray-100 text-gray-600'}`}>
            {week.phase}
          </span>
        </div>
        {week.totalKm > 0 && <p className="text-xs text-gray-400 mt-1">~{week.totalKm} km estimés cette semaine</p>}
      </div>

      <div className="pb-4">
        {week.days.map((day) => (
          <DayCard
            key={day.dayIndex}
            day={day}
            isToday={selectedWeek === currentWeek && day.dayIndex === todayDayIdx}
            isDone={isDone(day.dayIndex)}
            onClick={() => setSelectedSession(day)}
          />
        ))}
      </div>
    </div>
  );
}
