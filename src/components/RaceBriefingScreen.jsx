'use client';
import { useState, useEffect } from 'react';
import { getDaysUntilRace } from '@/data/trainingPlan';

// ─── Données statiques de la course ──────────────────────────────────────────
const RACE_INFO = {
  name: 'Marathon d\'Anvers',
  date: '18 octobre 2026',
  startTime: '09h00',
  startLocation: 'Grote Markt, Anvers',
  bibPickup: 'Jeudi 16 oct. · Sportpaleis',
  corral: 'Sas B · 3h30–3h59',
  estimatedFinish: '12h58',
  targetTime: '3:59:59',
  targetPace: "5'40\"/km",
  distance: '42.195 km',
};

const RACE_WEEK = [
  { day: 'Sam. 11 oct.', label: 'J-7', session: "Sortie courte 30 min · EF · FC < 130", tag: 'Course', tagStyle: 'bg-orange-50 text-orange-800' },
  { day: 'Dim. 12 oct.', label: 'J-6', session: 'Repos complet · Hydratation ++', tag: 'Repos', tagStyle: 'bg-gray-100 text-gray-500' },
  { day: 'Lun. 13 oct.', label: 'J-5', session: '30 min EF + 4×100m accélérations', tag: 'Course', tagStyle: 'bg-orange-50 text-orange-800' },
  { day: 'Mar. 14 oct.', label: 'J-4', session: 'Repos · Massage ou bain froid', tag: 'Repos', tagStyle: 'bg-gray-100 text-gray-500' },
  { day: 'Mer. 15 oct.', label: 'J-3', session: '20 min footing + 3×1 km allure marathon', tag: 'Course', tagStyle: 'bg-orange-50 text-orange-800' },
  { day: 'Jeu. 16 oct.', label: 'J-2', session: 'Repos total · Retrait dossard · Pasta party', tag: 'Logistique', tagStyle: 'bg-blue-100 text-blue-700' },
  { day: 'Ven. 17 oct.', label: 'J-1', session: '10 min trot matinal · Préparation kit · Coucher 22h', tag: 'Critique', tagStyle: 'bg-green-100 text-green-700' },
];

const SPLITS = [
  { segment: '0 → 10 km', pace: "5'50\"", color: '#2563EB', bg: 'bg-blue-50 text-blue-800', label: 'Prudent', time: '58\'10"' },
  { segment: '10 → 21 km', pace: "5'40\"", color: '#FC4C02', bg: 'bg-orange-50 text-orange-800', label: 'Objectif', time: '1h02\'20"' },
  { segment: '21 → 32 km', pace: "5'40\"", color: '#FC4C02', bg: 'bg-orange-50 text-orange-800', label: 'Objectif', time: '1h02\'20"' },
  { segment: '32 → 42 km', pace: "5'35\"", color: '#7C3AED', bg: 'bg-purple-100 text-purple-800', label: 'Accél.', time: '55\'50"' },
];

const CHECKLIST = [
  { category: 'Dossard & identité', items: ['Dossard + épingles (×4)', 'Pièce d\'identité + confirmation inscription'] },
  { category: 'Tenue', items: ['Chaussures (testées à l\'entraînement)', 'Chaussettes techniques', 'Short / collant course', 'T-shirt technique', 'Veste légère (départ froid)'] },
  { category: 'Matériel', items: ['Montre Huawei (chargée 100%)', 'Gels (×4 minimum)', 'Vaseline / anti-frottement', 'Crème solaire SPF50', 'Lunettes de soleil'] },
  { category: 'Pratique', items: ['Téléphone + chargeur', 'Espèces / CB'] },
];

const ALL_ITEMS = CHECKLIST.flatMap(c => c.items);

const NUTRITION = [
  { label: 'J-3', text: 'Augmenter les glucides · Pâtes, riz, pain · Réduire fibres et graisses' },
  { label: 'J-2', text: 'Pasta party · Hydratation 2.5 L · Pas d\'alcool' },
  { label: 'J-1', text: 'Repas connu testé à l\'entraînement · Dernier repas 20h · Eau + électrolytes' },
  { label: 'J', text: 'Petit-déj 3h avant · Toast + banane + café · Gel 15 min avant départ', highlight: true },
];

const MORNING_SCHEDULE = [
  { time: '06h00', text: 'Réveil · Petit-déjeuner habituel (toast + banane + café)' },
  { time: '07h30', text: 'Départ hôtel · Transport sas de départ' },
  { time: '08h00', text: 'Échauffement 10 min · Gel + eau 15 min avant départ' },
  { time: '08h30', text: 'En place dans le sas B · Dernier check montre Huawei' },
  { time: '09h00', text: 'DÉPART · Grote Markt · Anvers', highlight: true },
];

const TABS = [
  { id: 'plan', label: 'Plan course' },
  { id: 'semaine', label: 'J-7 à J-1' },
  { id: 'logistique', label: 'Logistique' },
  { id: 'checklist', label: 'Checklist' },
];

// ─── Composants ───────────────────────────────────────────────────────────────
function SectionCard({ children, className = '' }) {
  return (
    <div className={`bg-white rounded-xl shadow-sm mx-3 mb-3 p-4 ${className}`}>
      {children}
    </div>
  );
}

function PlanCourse() {
  return (
    <>
      <SectionCard>
        <p className="text-sm font-bold text-gray-900 mb-3">Stratégie de course · Sub-4h</p>
        <div className="bg-gray-50 rounded-xl p-3 mb-3">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-2">Découpage par segment</p>
          {SPLITS.map(({ segment, pace, color, bg, label, time }) => (
            <div key={segment} className="flex items-center gap-2 py-1.5 border-b border-gray-100 last:border-none">
              <span className="text-[10px] font-bold text-gray-400 w-20 flex-shrink-0">{segment}</span>
              <div className="flex-1 h-1 bg-gray-200 rounded-full overflow-hidden">
                <div className="h-full rounded-full" style={{ background: color, width: '100%' }} />
              </div>
              <span className="text-xs font-bold w-12 text-right" style={{ color }}>{pace}/km</span>
              <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${bg}`}>{label}</span>
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-2">
          <div className="p-3 bg-green-50 rounded-lg">
            <p className="text-xs font-bold text-green-700">Passage à mi-course visé</p>
            <p className="text-xl font-black text-green-600 mt-0.5">1h59'30"</p>
            <p className="text-[10px] text-green-600 mt-0.5">Ne pas partir plus vite · La seconde moitié se gagne</p>
          </div>
          <div className="p-3 bg-orange-50 rounded-lg">
            <p className="text-xs font-bold text-orange-800">Ravitaillements clés</p>
            <p className="text-[11px] text-orange-700 mt-1 leading-relaxed">
              Eau + gel km 20, 30, 37 · Aucun gel non testé à l'entraînement
            </p>
          </div>
          <div className="p-3 bg-purple-50 rounded-lg">
            <p className="text-xs font-bold text-purple-800">Gestion FC pendant la course</p>
            <p className="text-[11px] text-purple-700 mt-1 leading-relaxed">
              0–10 km : FC &lt; 148 · 10–30 km : FC 148–155 · 30–42 km : tout donner
            </p>
          </div>
        </div>
      </SectionCard>
    </>
  );
}

function SemaineAffutage() {
  return (
    <>
      <SectionCard>
        <p className="text-sm font-bold text-gray-900 mb-3">Programme J-7 → J-1</p>
        <div className="divide-y divide-gray-50">
          {RACE_WEEK.map(({ day, label, session, tag, tagStyle }) => (
            <div key={label} className="flex justify-between items-start py-2.5 first:pt-0 last:pb-0">
              <div>
                <p className="text-xs font-bold text-gray-900">{day} <span className="font-black text-[#FC4C02]">{label}</span></p>
                <p className="text-[11px] text-gray-500 mt-0.5 leading-relaxed">{session}</p>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex-shrink-0 ml-2 mt-0.5 ${tagStyle}`}>{tag}</span>
            </div>
          ))}
        </div>
      </SectionCard>
      <SectionCard className="mb-4">
        <p className="text-sm font-bold text-gray-900 mb-3">Nutrition J-3 → J jour</p>
        <div className="flex flex-col gap-2">
          {NUTRITION.map(({ label, text, highlight }) => (
            <div key={label} className={`flex gap-3 p-2.5 rounded-lg ${highlight ? 'bg-orange-50' : 'bg-gray-50'}`}>
              <span className={`text-xs font-black w-6 flex-shrink-0 ${highlight ? 'text-[#FC4C02]' : 'text-gray-400'}`}>{label}</span>
              <p className={`text-[11px] leading-relaxed ${highlight ? 'text-orange-800 font-semibold' : 'text-gray-600'}`}>{text}</p>
            </div>
          ))}
        </div>
      </SectionCard>
    </>
  );
}

function Logistique() {
  return (
    <>
      <SectionCard>
        <p className="text-sm font-bold text-gray-900 mb-3">Informations course</p>
        <div className="divide-y divide-gray-50">
          {[
            ['Date', RACE_INFO.date],
            ['Départ', `${RACE_INFO.startTime} · ${RACE_INFO.startLocation}`],
            ['Retrait dossard', RACE_INFO.bibPickup],
            ['Sas de départ', RACE_INFO.corral],
            ['Arrivée estimée', RACE_INFO.estimatedFinish + ' (Sub-4h)'],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between items-center py-2.5 first:pt-0 last:pb-0">
              <span className="text-xs text-gray-500">{label}</span>
              <span className={`text-xs font-bold ${label === 'Sas de départ' ? 'text-[#FC4C02]' : 'text-gray-900'}`}>{value}</span>
            </div>
          ))}
        </div>
      </SectionCard>
      <SectionCard>
        <p className="text-sm font-bold text-gray-900 mb-3">Météo prévue · 18 oct. (à vérifier)</p>
        <div className="grid grid-cols-2 gap-2 mb-3">
          <div className="bg-blue-50 rounded-lg p-3 text-center">
            <p className="text-[10px] font-bold text-blue-700 uppercase">Température</p>
            <p className="text-lg font-black text-blue-800 mt-0.5">12–16°C</p>
            <p className="text-[10px] text-blue-600">Idéale pour courir</p>
          </div>
          <div className="bg-green-50 rounded-lg p-3 text-center">
            <p className="text-[10px] font-bold text-green-700 uppercase">Conditions</p>
            <p className="text-lg font-black text-green-800 mt-0.5">Couvert</p>
            <p className="text-[10px] text-green-600">Pas de soleil direct</p>
          </div>
        </div>
        <div className="bg-amber-50 rounded-lg p-2.5">
          <p className="text-xs font-bold text-amber-800">Si T° &gt; 18°C au départ</p>
          <p className="text-[11px] text-amber-700 mt-1 leading-relaxed">
            Démarrer à 6'00"/km les 10 premiers km et boire à chaque ravitaillement
          </p>
        </div>
      </SectionCard>
      <SectionCard className="mb-4">
        <p className="text-sm font-bold text-gray-900 mb-2">Matin de la course · Planning</p>
        <div className="flex flex-col gap-2">
          {MORNING_SCHEDULE.map(({ time, text, highlight }) => (
            <div key={time} className={`flex gap-3 ${highlight ? 'bg-orange-50 -mx-2 px-2 py-1.5 rounded-lg' : ''}`}>
              <span className={`text-xs font-black w-11 flex-shrink-0 ${highlight ? 'text-[#FC4C02]' : 'text-gray-400'}`}>{time}</span>
              <p className={`text-[11px] leading-relaxed ${highlight ? 'text-orange-800 font-bold' : 'text-gray-600'}`}>{text}</p>
            </div>
          ))}
        </div>
      </SectionCard>
    </>
  );
}

function Checklist() {
  const [checked, setChecked] = useState(() => Object.fromEntries(ALL_ITEMS.map(i => [i, false])));
  const doneCount = Object.values(checked).filter(Boolean).length;
  const pct = Math.round((doneCount / ALL_ITEMS.length) * 100);
  const toggle = (item) => setChecked(prev => ({ ...prev, [item]: !prev[item] }));

  return (
    <>
      <SectionCard>
        <div className="flex justify-between items-center mb-3">
          <p className="text-sm font-bold text-gray-900">Kit course · à préparer J-2</p>
          <span className={`text-sm font-black ${doneCount === ALL_ITEMS.length ? 'text-green-600' : 'text-[#FC4C02]'}`}>
            {doneCount}/{ALL_ITEMS.length}
          </span>
        </div>
        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden mb-4">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${pct}%`, background: doneCount === ALL_ITEMS.length ? '#059669' : '#FC4C02' }}
          />
        </div>
        {CHECKLIST.map(({ category, items }) => (
          <div key={category} className="mb-3 last:mb-0">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1.5">{category}</p>
            <div className="flex flex-col gap-1">
              {items.map(item => (
                <button
                  key={item}
                  onClick={() => toggle(item)}
                  className="flex items-center gap-3 py-2 px-2 rounded-lg active:bg-gray-50 transition-colors text-left w-full"
                >
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${
                    checked[item] ? 'bg-[#FC4C02]' : 'border-2 border-gray-200'
                  }`}>
                    {checked[item] && (
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                        <polyline points="20 6 9 17 4 12"/>
                      </svg>
                    )}
                  </div>
                  <span className={`text-xs transition-all ${checked[item] ? 'text-gray-300 line-through' : 'text-gray-700 font-medium'}`}>
                    {item}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ))}
        {doneCount === ALL_ITEMS.length && (
          <div className="mt-3 p-3 bg-green-50 rounded-lg text-center">
            <p className="text-sm font-black text-green-700">Kit 100% prêt</p>
            <p className="text-xs text-green-600 mt-0.5">Tu peux y aller l'esprit tranquille</p>
          </div>
        )}
      </SectionCard>
    </>
  );
}

// ─── Écran principal ─────────────────────────────────────────────────────────
export default function RaceBriefingScreen() {
  const [activeTab, setActiveTab] = useState('plan');
  const [daysLeft, setDaysLeft] = useState(0);

  useEffect(() => {
    setDaysLeft(getDaysUntilRace());
  }, []);

  const isRaceWeek = daysLeft <= 7 && daysLeft >= 0;

  return (
    <div>
      {/* Header sombre */}
      <div className="bg-gray-900 px-4 pt-12 pb-5 text-white">
        <div className="flex justify-between items-start mb-4">
          <div>
            <p className="text-[11px] font-semibold opacity-50 tracking-wider uppercase">
              {RACE_INFO.name}
            </p>
            <p className="text-5xl font-black leading-none mt-1" style={{ color: '#FC4C02' }}>
              J−{daysLeft}
            </p>
            <p className="text-xs opacity-60 mt-1.5">{RACE_INFO.date}</p>
            {isRaceWeek && (
              <span className="inline-block mt-2 text-[10px] font-black bg-orange-500/20 text-orange-400 px-2.5 py-1 rounded-full">
                SEMAINE DE COURSE
              </span>
            )}
          </div>
          <div className="text-right">
            <p className="text-[10px] opacity-40 font-semibold uppercase">Objectif</p>
            <p className="text-2xl font-black mt-0.5" style={{ color: '#FC4C02' }}>3:59:59</p>
            <p className="text-xs opacity-50 mt-0.5">{RACE_INFO.targetPace} · {RACE_INFO.distance}</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: 'Plan suivi', value: '83%', sub: '24/27 sem.' },
            { label: 'Km totaux', value: '892', sub: 'depuis avril' },
            { label: 'Allure moy.', value: "5'43\"", sub: '/km séances AM', accent: true },
          ].map(({ label, value, sub, accent }) => (
            <div key={label} className="bg-white/7 rounded-xl p-2.5 text-center" style={{ background: 'rgba(255,255,255,0.07)' }}>
              <p className="text-[10px] opacity-50 font-semibold uppercase">{label}</p>
              <p className={`text-lg font-black mt-0.5 ${accent ? 'text-[#FC4C02]' : 'text-white'}`}>{value}</p>
              <p className="text-[9px] opacity-40 mt-0.5">{sub}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-100 flex">
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex-1 py-2.5 text-[11px] font-bold border-b-2 transition-all ${
              activeTab === id ? 'text-[#FC4C02] border-[#FC4C02]' : 'text-gray-400 border-transparent'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="pt-1">
        {activeTab === 'plan'       && <PlanCourse />}
        {activeTab === 'semaine'    && <SemaineAffutage />}
        {activeTab === 'logistique' && <Logistique />}
        {activeTab === 'checklist'  && <Checklist />}
      </div>
    </div>
  );
}
