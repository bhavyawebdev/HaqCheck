import React from 'react';
import { ScreenType } from '../types';

interface ScreenSelectorProps {
  currentScreen: ScreenType;
  onSelectScreen: (screen: ScreenType) => void;
}

export const ScreenSelector: React.FC<ScreenSelectorProps> = ({
  currentScreen,
  onSelectScreen,
}) => {
  const screens: { id: ScreenType; label: string; desc: string }[] = [
    { id: 'landing', label: 'Screen 1: Landing', desc: 'Home & Overview' },
    { id: 'services', label: 'Screen 2: Services', desc: 'Service Catalog' },
    { id: 'guidance', label: 'Screen 3: Guidance', desc: 'Aadhaar Checklist & Fee' },
    { id: 'voice-active', label: 'Screen 4: Voice Active', desc: 'Conversation & Guidance' },
    { id: 'voice-initial', label: 'Screen 5: Voice Initial', desc: 'Empty / Idle Mic State' },
    { id: 'voice-preview', label: 'Screen 6: State Preview', desc: 'Multi-State Test Bar' },
  ];

  return (
    <div className="bg-[#12362b] text-white px-3 py-2 text-xs border-b border-[#0e2921] sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-2">
        <div className="flex items-center space-x-2">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="font-bold text-[12px] tracking-wide text-emerald-200 uppercase">
            HaqCheck 6-Screen Viewer:
          </span>
          <span className="text-gray-300 hidden lg:inline text-[11px]">
            (Select any screen or navigate naturally through the UI)
          </span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none">
          {screens.map((s, index) => {
            const isActive = currentScreen === s.id;
            return (
              <button
                key={s.id}
                onClick={() => onSelectScreen(s.id)}
                className={`px-2.5 py-1 rounded text-[11px] font-medium whitespace-nowrap transition-all duration-150 flex items-center space-x-1 ${
                  isActive
                    ? 'bg-white text-[#12362b] font-bold shadow-sm'
                    : 'bg-[#1b4c3e] text-emerald-100 hover:bg-[#256653]'
                }`}
                title={s.desc}
              >
                <span>{index + 1}.</span>
                <span>{s.label.replace(`Screen ${index + 1}: `, '')}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
