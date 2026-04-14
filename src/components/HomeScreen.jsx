'use client';
import { useEffect, useState } from 'react';
import { Zap } from 'lucide-react';
import ActivitySummary from './ActivitySummary';
import { getDaysUntilRace, getCurrentWeek, getWeekByNumber } from '@/data/trainingPlan';

const MOCK_ACTIVITY = {
  id: 1,
  name: 'Sortie longue dimanche',
  type: 'Run',
  sport_type: 'Run',
  date: new Date().toISOString(),
  distanceKm: 18.4,
  durationLabel: '1h44',
  paceLabel: "5'41\"",
  avgHeartRate: 128,
  avgCadence: 174,
  isZone2: true,
};

const DAY_NAMES = ['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'];

export default function HomeScreen() {
  const [daysLeft, setDaysLeft] = useState(0);
  const [currentWeek, setCurrentWeek] = useState(1);
  const [todaySession, setTodaySession] = useState(null);
  const [stravaConnected] = useState(false);

  useEffect(() => {
    setDaysLeft(getDaysUntilRace());
    const week = getCurrentWeek();
    setCurrentWeek(week);
    const weekData = getWeekByNumber(week);
    const todayIdx = new Date().getDay();
    const adjustedIdx = todayIdx === 0 ? 6 : todayIdx - 1;
    setTodaySession(weekData.days[adjustedIdx]);
  }, []);

  const progressPct = Math.round((currentWeek / 27) * 100);

  const sessionIcons = {
    run: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FC4C02" strokeWidth="2.5">
        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
      </svg>
    ),
    rowing: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2.5">
        <path d="M3 17c3-3 6-4 9-1s6 2 9-1"/>
        <path d="M3 9c3-3 6-4 9-1s6 2 9-1"/>
      </svg>
    ),
    pilates: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7C3AED" strokeWidth="2.5">
        <circle cx="12" cy="12" r="10"/><path d="M8 12h8M12 8v8"/>
      </svg>
    ),
    rest: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2.5">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
      </svg>
    ),
  };

  return (
    <div>
      {/* Header orange */}
      <div className="bg-[#FC4C02] px-4 pt-12 pb-5 text-white">
        <div className="flex justify-between items-start mb-4">
          <div>
            <p className="text-[11px] font-semibold opacity-80 tracking-wider uppercase">Marathon d'Anvers</p>
            <p className="text-4xl font-black leading-tight">{daysLeft}</p>
            <p className="text-sm opacity-85">jours restants · 18 oct. 2026</p>
          </div>
          <div className="bg-white/20 rounded-xl px-3 py-2.5 text-right">
            <p className="text-[10px] font-semibold opacity-80">OBJECTIF</p>
            <p className="text-xl font-black">Sub-4h</p>
            <p className="text-xs opacity-80">5'40"/km</p>
          </div>
        </div>

        {/* Progress bar */}
        <div>
          <div className="flex justify-between text-[10px] font-semibold opacity-80 mb-1.5">
            <span>Avancement du plan</span>
            <span>{progressPct}%</span>
          </div>
          <div className="h-1.5 bg-white/25 rounded-full overflow-hidden">
            <div
              className="h-full bg-white rounded-full transition-all duration-700"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] opacity-70 mt-1">
            <span>Sem. {currentWeek}/27</span>
            <span>{27 - currentWeek} sem. restantes</span>
          </div>
        </div>
      </div>

      {/* Quick stats */}
      <div className="flex gap-2 mx-3 my-3">
        {[
          { label: 'Km ce mois', value: '--', sub: 'via Strava' },
          { label: 'Séances sem.', value: '0/4', sub: 'complétées' },
          { label: 'Allure moy.', value: '--', sub: '"/km' },
        ].map(({ label, value, sub }) => (
          <div key={label} className="flex-1 bg-white rounded-xl shadow-sm p-3 text-center">
            <p className="text-[9px] font-semibold text-gray-400 uppercase tracking-wide">{label}</p>
            <p className="text-lg font-black text-gray-900 mt-0.5">{value}</p>
            <p className="text-[9px] text-gray-400">{sub}</p>
          </div>
        ))}
      </div>

      {/* Latest Strava activity */}
      <ActivitySummary activity={stravaConnected ? null : MOCK_ACTIVITY} />

      {/* Today's session */}
      {todaySession && (
        <div className="bg-white rounded-xl shadow-sm mx-3 mb-3 p-4">
          <p className="text-sm font-bold text-gray-900 mb-3">Séance du jour</p>
          <div className="flex gap-3 items-start">
            <div className="w-9 h-9 bg-orange-50 rounded-xl flex items-center justify-center flex-shrink-0">
              {sessionIcons[todaySession.type] || sessionIcons.rest}
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900">
                {DAY_NAMES[todaySession.dayIndex]} · {todaySession.title}
              </p>
              <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{todaySession.description}</p>
              {todaySession.notes && (
                <p className="text-[11px] text-gray-400 mt-1 italic">{todaySession.notes}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Strava CTA */}
      <div className="mx-3 mb-4">
        <button
          className="w-full flex items-center justify-center gap-2 bg-[#FC4C02] text-white rounded-xl py-3.5 text-sm font-bold"
          onClick={() => { const id = process.env.NEXT_PUBLIC_STRAVA_CLIENT_ID; if (!id || id === 'REMPLACER_PAR_TON_CLIENT_ID') { alert('Configurez NEXT_PUBLIC_STRAVA_CLIENT_ID dans .env.local'); return; } const url = `https://www.strava.com/oauth/authorize?client_id=${id}&redirect_uri=${encodeURIComponent(window.location.origin + '/api/auth/strava/callback')}&response_type=code&scope=activity:read_all`; window.location.href = url; }}
        >
          <Zap size={16} />
          Connecter Strava
        </button>
      </div>
    </div>
  );
}
