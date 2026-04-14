'use client';
import { useEffect, useRef, useState } from 'react';
import { TrendingDown, TrendingUp, Activity } from 'lucide-react';

// ─── Mock data (à remplacer par les données Strava réelles) ───────────────────
// Format attendu depuis l'API : { week: 'S1', km: 28, avgPaceSec: 366, avgHR: 139 }
const MOCK_WEEKS = [
  { week: 'S1',  km: 28, avgPaceSec: 366, avgHR: 139 },
  { week: 'S2',  km: 31, avgPaceSec: 362, avgHR: 138 },
  { week: 'S3',  km: 33, avgPaceSec: 358, avgHR: 137 },
  { week: 'S4',  km: 30, avgPaceSec: 360, avgHR: 138 },
  { week: 'S5',  km: 36, avgPaceSec: 355, avgHR: 136 },
  { week: 'S6',  km: 38, avgPaceSec: 352, avgHR: 135 },
  { week: 'S7',  km: 35, avgPaceSec: 356, avgHR: 137 },
  { week: 'S8',  km: 40, avgPaceSec: 349, avgHR: 134 },
  { week: 'S9',  km: 42, avgPaceSec: 347, avgHR: 134 },
  { week: 'S10', km: 44, avgPaceSec: 344, avgHR: 133 },
  { week: 'S11', km: 41, avgPaceSec: 348, avgHR: 135 },
  { week: 'S12', km: 48, avgPaceSec: 341, avgHR: 132 },
  { week: 'S13', km: 50, avgPaceSec: 340, avgHR: 131 },
  { week: 'S14', km: 52, avgPaceSec: 338, avgHR: 131 },
];

// Plan prévu (généré depuis trainingPlan.js dans une vraie implémentation)
const PLAN_KM = [28, 32, 34, 32, 38, 40, 38, 42, 44, 46, 44, 50, 52, 54];

const TARGET_PACE_SEC = 340; // 5'40"/km
const TARGET_HR = 135;       // Seuil Zone 2

function paceLabel(sec) {
  return `${Math.floor(sec / 60)}'${String(sec % 60).padStart(2, '0')}"`;
}

// ─── Chart composant réutilisable ─────────────────────────────────────────────
function ChartCanvas({ id, ariaLabel, children }) {
  return (
    <div style={{ position: 'relative', height: 180 }}>
      <canvas id={id} role="img" aria-label={ariaLabel}>
        {children}
      </canvas>
    </div>
  );
}

// ─── Metric card ──────────────────────────────────────────────────────────────
function MetricCard({ label, value, unit, valueColor = 'text-gray-900' }) {
  return (
    <div className="flex-1 bg-gray-50 rounded-lg p-2.5">
      <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide">{label}</p>
      <p className={`text-base font-black mt-0.5 ${valueColor}`}>
        {value} <span className="text-xs font-normal text-gray-400">{unit}</span>
      </p>
    </div>
  );
}

// ─── Legend item ──────────────────────────────────────────────────────────────
function LegendItem({ color, label, dashed = false }) {
  return (
    <span className="flex items-center gap-1 text-[11px] text-gray-500">
      <span
        className="w-2.5 h-2.5 rounded-sm flex-shrink-0"
        style={{
          background: dashed ? 'transparent' : color,
          border: dashed ? `1px dashed ${color}` : 'none',
        }}
      />
      {label}
    </span>
  );
}

// ─── Km chart ─────────────────────────────────────────────────────────────────
function KmChart({ data }) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  const totalKm = data.reduce((s, w) => s + w.km, 0);
  const maxKm = Math.max(...data.map(w => w.km));
  const avgKm = Math.round(totalKm / data.length);
  const firstKm = data[0]?.km || 1;
  const lastKm = data[data.length - 1]?.km || 1;
  const pctGrowth = Math.round(((lastKm - firstKm) / firstKm) * 100);

  useEffect(() => {
    const Chart = window.Chart;
    if (!Chart || !canvasRef.current) return;
    chartRef.current?.destroy();
    chartRef.current = new Chart(canvasRef.current, {
      type: 'bar',
      data: {
        labels: data.map(w => w.week),
        datasets: [
          {
            label: 'Km réels',
            data: data.map(w => w.km),
            backgroundColor: '#FC4C02',
            borderRadius: 4,
            barPercentage: 0.6,
          },
          {
            label: 'Plan prévu',
            data: PLAN_KM.slice(0, data.length),
            backgroundColor: '#F3F4F6',
            borderRadius: 4,
            barPercentage: 0.6,
            borderColor: '#D1D5DB',
            borderWidth: 1,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: (ctx) => `${ctx.dataset.label}: ${ctx.raw} km` } },
        },
        scales: {
          x: { grid: { display: false }, ticks: { font: { size: 10 }, color: '#9CA3AF' } },
          y: {
            min: 15,
            max: 70,
            grid: { color: '#F3F4F6' },
            ticks: { font: { size: 10 }, color: '#9CA3AF', stepSize: 10 },
          },
        },
      },
    });
    return () => chartRef.current?.destroy();
  }, [data]);

  return (
    <div className="bg-white rounded-xl shadow-sm mx-3 mb-3 p-4">
      <div className="flex justify-between items-start mb-3">
        <div>
          <p className="text-sm font-bold text-gray-900">Volume kilométrique</p>
          <p className="text-xs text-gray-500 mt-0.5">Évolution sur {data.length} semaines</p>
        </div>
        <span className="text-[10px] font-bold bg-orange-50 text-orange-800 px-2 py-1 rounded-full">
          +{pctGrowth}% vs S1
        </span>
      </div>
      <div className="flex gap-2 mb-3">
        <MetricCard label="Moy. hebdo" value={`${avgKm}`} unit="km" />
        <MetricCard label="Meilleure sem." value={`${maxKm}`} unit="km" />
        <MetricCard label="Total cumulé" value={`${totalKm}`} unit="km" />
      </div>
      <div className="flex gap-3 mb-2 flex-wrap">
        <LegendItem color="#FC4C02" label="Km réels" />
        <LegendItem color="#D1D5DB" label="Plan prévu" dashed />
      </div>
      <div style={{ position: 'relative', height: 180 }}>
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Volume kilométrique hebdomadaire réel vs plan prévu"
        >
          Volume de {firstKm} à {lastKm} km sur {data.length} semaines.
        </canvas>
      </div>
    </div>
  );
}

// ─── Pace chart ───────────────────────────────────────────────────────────────
function PaceChart({ data }) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  const paces = data.map(w => w.avgPaceSec);
  const bestPace = Math.min(...paces);
  const avgPace = Math.round(paces.reduce((s, p) => s + p, 0) / paces.length);
  const improvement = paces[0] - paces[paces.length - 1];

  useEffect(() => {
    const Chart = window.Chart;
    if (!Chart || !canvasRef.current) return;
    chartRef.current?.destroy();
    chartRef.current = new Chart(canvasRef.current, {
      type: 'line',
      data: {
        labels: data.map(w => w.week),
        datasets: [
          {
            label: 'Allure réelle',
            data: paces,
            borderColor: '#7C3AED',
            backgroundColor: 'rgba(124,58,237,0.08)',
            pointBackgroundColor: '#7C3AED',
            pointRadius: 4,
            pointHoverRadius: 6,
            tension: 0.3,
            fill: true,
            borderWidth: 2,
          },
          {
            label: "Cible 5'40\"",
            data: Array(data.length).fill(TARGET_PACE_SEC),
            borderColor: '#FC4C02',
            borderDash: [4, 3],
            pointRadius: 0,
            borderWidth: 1.5,
            fill: false,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: (ctx) => `${ctx.dataset.label}: ${paceLabel(ctx.raw)}` } },
        },
        scales: {
          x: { grid: { display: false }, ticks: { font: { size: 10 }, color: '#9CA3AF' } },
          y: {
            min: 330,
            max: 380,
            reverse: true,
            grid: { color: '#F3F4F6' },
            ticks: { font: { size: 10 }, color: '#9CA3AF', callback: (v) => paceLabel(v) },
          },
        },
      },
    });
    return () => chartRef.current?.destroy();
  }, [data]);

  return (
    <div className="bg-white rounded-xl shadow-sm mx-3 mb-3 p-4">
      <div className="flex justify-between items-start mb-3">
        <div>
          <p className="text-sm font-bold text-gray-900">Allure moyenne des sorties</p>
          <p className="text-xs text-gray-500 mt-0.5">Toutes séances course confondues</p>
        </div>
        <span className="text-[10px] font-bold bg-green-50 text-green-800 px-2 py-1 rounded-full">
          -{improvement}s vs S1
        </span>
      </div>
      <div className="flex gap-2 mb-3">
        <MetricCard label="Allure moy." value={paceLabel(avgPace)} unit="/km" />
        <MetricCard label="Meilleure" value={paceLabel(bestPace)} unit="/km" />
        <MetricCard label="Objectif" value={paceLabel(TARGET_PACE_SEC)} unit="/km" valueColor="text-[#FC4C02]" />
      </div>
      <div className="flex gap-3 mb-2 flex-wrap">
        <LegendItem color="#7C3AED" label="Allure réelle" />
        <LegendItem color="#FC4C02" label="Cible 5'40&quot;" dashed />
      </div>
      <div style={{ position: 'relative', height: 180 }}>
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Allure moyenne par semaine vs objectif 5'40 par km"
        >
          Allure de {paceLabel(paces[0])} à {paceLabel(paces[paces.length - 1])} sur {data.length} semaines.
        </canvas>
      </div>
    </div>
  );
}

// ─── FC chart ─────────────────────────────────────────────────────────────────
function FCChart({ data }) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  const hrs = data.map(w => w.avgHR);
  const avgHR = Math.round(hrs.reduce((s, h) => s + h, 0) / hrs.length);
  const lastHR = hrs[hrs.length - 1];
  const improvement = hrs[0] - lastHR;
  const weeksUnderZ2 = hrs.filter(h => h < TARGET_HR).length;

  useEffect(() => {
    const Chart = window.Chart;
    if (!Chart || !canvasRef.current) return;
    chartRef.current?.destroy();
    chartRef.current = new Chart(canvasRef.current, {
      type: 'line',
      data: {
        labels: data.map(w => w.week),
        datasets: [
          {
            label: 'FC moyenne',
            data: hrs,
            borderColor: '#EF4444',
            backgroundColor: 'rgba(239,68,68,0.07)',
            pointBackgroundColor: hrs.map(h => h < TARGET_HR ? '#059669' : '#EF4444'),
            pointRadius: 4,
            pointHoverRadius: 6,
            tension: 0.3,
            fill: true,
            borderWidth: 2,
          },
          {
            label: 'Seuil Z2 (135 bpm)',
            data: Array(data.length).fill(TARGET_HR),
            borderColor: '#059669',
            borderDash: [4, 3],
            pointRadius: 0,
            borderWidth: 1.5,
            fill: false,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: (ctx) => `${ctx.dataset.label}: ${ctx.raw} bpm` } },
        },
        scales: {
          x: { grid: { display: false }, ticks: { font: { size: 10 }, color: '#9CA3AF' } },
          y: {
            min: 125,
            max: 148,
            grid: { color: '#F3F4F6' },
            ticks: { font: { size: 10 }, color: '#9CA3AF', stepSize: 5, callback: (v) => `${v}` },
          },
        },
      },
    });
    return () => chartRef.current?.destroy();
  }, [data]);

  return (
    <div className="bg-white rounded-xl shadow-sm mx-3 mb-3 p-4">
      <div className="flex justify-between items-start mb-3">
        <div>
          <p className="text-sm font-bold text-gray-900">Fréquence cardiaque moyenne</p>
          <p className="text-xs text-gray-500 mt-0.5">Points verts = séances sous Z2</p>
        </div>
        <span className="text-[10px] font-bold bg-green-50 text-green-800 px-2 py-1 rounded-full">
          -{improvement} bpm vs S1
        </span>
      </div>
      <div className="flex gap-2 mb-3">
        <MetricCard label="FC moy." value={`${avgHR}`} unit="bpm" />
        <MetricCard label="Dernière sem." value={`${lastHR}`} unit="bpm" />
        <MetricCard label="Sous Z2" value={`${weeksUnderZ2}/${data.length}`} unit="sem." valueColor="text-green-600" />
      </div>
      <div className="flex gap-3 mb-2 flex-wrap">
        <LegendItem color="#EF4444" label="FC réelle" />
        <LegendItem color="#059669" label="Seuil Z2 (135 bpm)" dashed />
      </div>
      <div style={{ position: 'relative', height: 180 }}>
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Fréquence cardiaque moyenne par semaine avec seuil Zone 2 à 135 bpm"
        >
          FC de {hrs[0]} à {lastHR} bpm sur {data.length} semaines.
        </canvas>
      </div>
    </div>
  );
}

// ─── Summary card ─────────────────────────────────────────────────────────────
function SummaryCard({ data }) {
  const kmGrowth = Math.round(((data[data.length-1].km - data[0].km) / data[0].km) * 100);
  const paceImprovement = data[0].avgPaceSec - data[data.length-1].avgPaceSec;
  const hrImprovement = data[0].avgHR - data[data.length-1].avgHR;
  const isOnTrack = data[data.length-1].avgPaceSec <= TARGET_PACE_SEC + 10;

  return (
    <div className="bg-white rounded-xl shadow-sm mx-3 mb-4 p-4">
      <p className="text-sm font-bold text-gray-900 mb-3">Résumé de la progression</p>
      <div className="flex flex-col gap-2.5">
        {[
          { color: '#FC4C02', label: 'Volume hebdomadaire', value: `+${kmGrowth}%`, pct: Math.min(kmGrowth * 1.5, 100) },
          { color: '#7C3AED', label: 'Allure marathon', value: `-${paceImprovement}s/km`, pct: Math.min(paceImprovement * 5, 100) },
          { color: '#059669', label: 'Efficacité cardiaque', value: `-${hrImprovement} bpm`, pct: Math.min(hrImprovement * 15, 100) },
        ].map(({ color, label, value, pct }) => (
          <div key={label} className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-sm flex-shrink-0" style={{ background: color }} />
              <span className="text-xs font-semibold text-gray-700">{label}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-1 w-14 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full rounded-full" style={{ background: color, width: `${pct}%` }} />
              </div>
              <span className="text-xs font-bold" style={{ color }}>{value}</span>
            </div>
          </div>
        ))}
      </div>
      <div className={`mt-3 p-2.5 rounded-lg ${isOnTrack ? 'bg-green-50' : 'bg-orange-50'}`}>
        <p className={`text-xs font-semibold leading-relaxed ${isOnTrack ? 'text-green-700' : 'text-orange-700'}`}>
          {isOnTrack
            ? 'FC en baisse à allure constante → adaptation aérobie en cours. Trajectoire favorable pour le Sub-4h.'
            : "Allure encore au-dessus de l'objectif. Continuer le travail de zone 2 pour progresser."}
        </p>
      </div>
    </div>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────
const TABS = [
  { id: 'km', label: 'Km / sem.' },
  { id: 'pace', label: 'Allure' },
  { id: 'fc', label: 'FC moyenne' },
];

export default function ProgressionScreen() {
  const [activeTab, setActiveTab] = useState('km');

  return (
    <div>
      <script src="https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.js" />

      <div className="bg-[#FC4C02] px-4 pt-12 pb-4 text-white">
        <p className="text-[11px] font-semibold opacity-80 tracking-wider uppercase">Progression</p>
        <p className="text-lg font-black">Analyse de l'entraînement</p>
        <p className="text-xs opacity-80 mt-0.5">Semaines 1–14 · Données Strava</p>
      </div>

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
        {activeTab === 'km' && <KmChart data={MOCK_WEEKS} />}
        {activeTab === 'pace' && <PaceChart data={MOCK_WEEKS} />}
        {activeTab === 'fc' && <FCChart data={MOCK_WEEKS} />}
        <SummaryCard data={MOCK_WEEKS} />
      </div>
    </div>
  );
}
