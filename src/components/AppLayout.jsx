'use client';
import { useState } from 'react';
import { Home, Calendar, TrendingUp, CheckSquare, Flag, User } from 'lucide-react';
import HomeScreen from './HomeScreen';
import PlanScreen from './PlanScreen';
import ProgressionScreen from './ProgressionScreen';
import WeekValidationScreen from './WeekValidationScreen';
import RaceBriefingScreen from './RaceBriefingScreen';
import ProfileScreen from './ProfileScreen';

export default function AppLayout() {
  const [activeTab, setActiveTab] = useState('home');

  const tabs = [
    { id: 'home',       label: 'Accueil',   Icon: Home },
    { id: 'plan',       label: 'Plan',       Icon: Calendar },
    { id: 'progress',   label: 'Stats',      Icon: TrendingUp },
    { id: 'validate',   label: 'Séances',    Icon: CheckSquare },
    { id: 'race',       label: 'Course',     Icon: Flag },
    { id: 'profile',    label: 'Profil',     Icon: User },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 max-w-md mx-auto relative">
      <main className="flex-1 overflow-y-auto pb-20">
        {activeTab === 'home' && <HomeScreen />}
        {activeTab === 'plan'     && <PlanScreen />}
        {activeTab === 'progress'  && <ProgressionScreen />}
        {activeTab === 'validate'  && <WeekValidationScreen />}
        {activeTab === 'race'      && <RaceBriefingScreen />}
        {activeTab === 'profile'  && <ProfileScreen />}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t border-gray-100 z-50">
        <div className="flex h-16">
          {tabs.map(({ id, label, Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className="flex-1 flex flex-col items-center justify-center gap-1 transition-all"
            >
              <Icon
                size={22}
                strokeWidth={2}
                className={activeTab === id ? 'text-[#FC4C02]' : 'text-gray-400'}
              />
              <span
                className={`text-[10px] font-semibold ${activeTab === id ? 'text-[#FC4C02]' : 'text-gray-400'}`}
              >
                {label}
              </span>
              {activeTab === id && (
                <div className="absolute bottom-1 w-1 h-1 rounded-full bg-[#FC4C02]" />
              )}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
