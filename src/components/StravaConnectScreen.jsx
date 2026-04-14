'use client';
import { useEffect, useState } from 'react';
import { CheckCircle, XCircle, RefreshCw, ExternalLink } from 'lucide-react';
import { getStravaAuthUrl } from '@/lib/strava';

export default function StravaConnectScreen({ onConnected }) {
  const [status, setStatus] = useState('checking'); // 'checking' | 'connected' | 'disconnected' | 'error'
  const [athlete, setAthlete] = useState(null);

  useEffect(() => {
    // Vérifier si déjà connecté en testant l'API
    async function checkConnection() {
      try {
        const res = await fetch('/api/strava/activities?per_page=1');
        if (res.ok) {
          const data = await res.json();
          setStatus('connected');
          onConnected?.();
        } else {
          setStatus('disconnected');
        }
      } catch {
        setStatus('disconnected');
      }
    }

    // Détecter le retour du callback OAuth
    const params = new URLSearchParams(window.location.search);
    if (params.get('connected') === 'true') {
      setStatus('connected');
      // Nettoyer l'URL
      window.history.replaceState({}, '', '/');
      onConnected?.();
    } else if (params.get('error')) {
      setStatus('error');
    } else {
      checkConnection();
    }
  }, [onConnected]);

  const handleConnect = () => {
    const url = getStravaAuthUrl();
    window.location.href = url;
  };

  if (status === 'checking') {
    return (
      <div className="flex items-center justify-center h-40">
        <RefreshCw size={24} className="text-gray-300 animate-spin" />
      </div>
    );
  }

  if (status === 'connected') {
    return (
      <div className="bg-white rounded-xl shadow-sm mx-3 my-3 p-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <CheckCircle size={20} className="text-green-600" />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-900">Strava connecté</p>
            <p className="text-xs text-gray-500 mt-0.5">
              Données Huawei Watch synchronisées automatiquement
            </p>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-2 bg-green-50 rounded-lg px-3 py-2">
          <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
          <p className="text-xs font-semibold text-green-700">Actif · Lecture activités en temps réel</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-[#FC4C02] px-4 pt-14 pb-8 text-white text-center">
        <div className="w-16 h-16 bg-white/20 rounded-2xl mx-auto mb-4 flex items-center justify-center">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
          </svg>
        </div>
        <p className="text-xl font-black">Connecter Strava</p>
        <p className="text-sm opacity-80 mt-1.5 leading-relaxed max-w-xs mx-auto">
          Tes activités Huawei Watch seront lues automatiquement via Strava
        </p>
      </div>

      <div className="flex-1 px-4 py-6 flex flex-col gap-4">
        {/* Ce qui sera lu */}
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-sm font-bold text-gray-900 mb-3">Données lues depuis Strava</p>
          <div className="flex flex-col gap-2.5">
            {[
              { icon: '→', label: 'Distance, durée, allure de chaque sortie' },
              { icon: '→', label: 'Fréquence cardiaque moyenne et max' },
              { icon: '→', label: 'Cadence de course (spm)' },
              { icon: '→', label: 'Type de sport (Run, Rowing, Workout)' },
            ].map(({ label }) => (
              <div key={label} className="flex gap-2.5 items-center">
                <div className="w-1.5 h-1.5 rounded-full bg-[#FC4C02] flex-shrink-0" />
                <p className="text-xs text-gray-600">{label}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 p-2.5 bg-gray-50 rounded-lg">
            <p className="text-[10px] text-gray-500 leading-relaxed">
              Accès en <span className="font-bold text-gray-700">lecture seule</span> — l'application ne modifie jamais tes activités Strava.
              Scope : <span className="font-mono font-bold">activity:read_all</span>
            </p>
          </div>
        </div>

        {/* Prérequis */}
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-sm font-bold text-gray-900 mb-3">Prérequis</p>
          <div className="flex flex-col gap-2">
            {[
              { ok: true,  text: 'Compte Strava actif avec tes activités' },
              { ok: true,  text: 'Huawei Health synchronisé avec Strava' },
              { ok: null,  text: 'Fichier .env.local configuré avec tes clés API' },
            ].map(({ ok, text }) => (
              <div key={text} className="flex items-center gap-2.5">
                {ok === true  && <CheckCircle size={14} className="text-green-500 flex-shrink-0" />}
                {ok === null  && <div className="w-3.5 h-3.5 border-2 border-gray-300 rounded-full flex-shrink-0" />}
                {ok === false && <XCircle size={14} className="text-red-400 flex-shrink-0" />}
                <p className="text-xs text-gray-600">{text}</p>
              </div>
            ))}
          </div>
        </div>

        {status === 'error' && (
          <div className="bg-red-50 rounded-xl p-4 border border-red-100">
            <p className="text-sm font-bold text-red-700">Connexion refusée</p>
            <p className="text-xs text-red-600 mt-1 leading-relaxed">
              L'autorisation Strava a échoué. Vérifie que l'URL de callback dans les paramètres Strava est exactement :<br/>
              <span className="font-mono font-bold">http://localhost:3000/api/auth/strava/callback</span>
            </p>
          </div>
        )}

        {/* CTA */}
        <button
          onClick={handleConnect}
          className="w-full flex items-center justify-center gap-3 bg-[#FC4C02] text-white rounded-xl py-4 text-sm font-black shadow-sm active:opacity-90 transition-opacity"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
          </svg>
          Se connecter avec Strava
          <ExternalLink size={14} className="opacity-70" />
        </button>

        <p className="text-center text-[10px] text-gray-400 leading-relaxed px-4">
          Tu seras redirigé vers strava.com pour autoriser l'accès.
          Aucun mot de passe n'est partagé avec cette application.
        </p>
      </div>
    </div>
  );
}
