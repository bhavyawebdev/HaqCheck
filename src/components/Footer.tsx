import React from 'react';
import { ScreenType } from '../types';

interface FooterProps {
  currentScreen: ScreenType;
  onNavigate: (screen: ScreenType) => void;
}

export const Footer: React.FC<FooterProps> = ({ currentScreen, onNavigate }) => {
  // Screen 1 footer
  if (currentScreen === 'landing') {
    return (
      <footer className="w-full bg-[#FAF9F5] border-t border-[#E8E7E0] py-10 sm:py-12 px-4 sm:px-6 lg:px-8 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6 sm:gap-8">
          
          {/* Logo & Civic Statement */}
          <div className="flex items-start space-x-3.5 max-w-md">
            <div className="w-10 h-7 sm:w-12 sm:h-8 bg-[#D8D8D2] rounded flex items-center justify-center font-mono text-[11px] text-[#555] font-medium border border-[#C5C5BE] shrink-0">
              img
            </div>
            <p className="text-xs sm:text-[13px] text-[#666] leading-relaxed">
              HaqCheck is an independent civic assistance platform that helps citizens understand government services, procedures, and next steps through voice guidance.
            </p>
          </div>

          {/* Supported Languages */}
          <div className="text-left md:text-center">
            <span className="text-xs font-semibold text-[#333] block mb-1">Supported Languages:</span>
            <span className="text-xs sm:text-[13px] text-[#666]">English • Hindi • Gujarati</span>
          </div>

          {/* Links */}
          <div className="flex items-center space-x-6 text-xs sm:text-[13px] text-[#444] font-medium">
            <button onClick={() => onNavigate('landing')} className="hover:text-[#111] transition">About</button>
            <button onClick={() => onNavigate('services')} className="hover:text-[#111] transition">Services</button>
            <button onClick={() => onNavigate('landing')} className="hover:text-[#111] transition">Resources</button>
          </div>
        </div>
      </footer>
    );
  }

  // Screens 2, 3, 4, 5, 6 footer
  return (
    <footer className="w-full bg-[#FAF9F5] border-t border-[#E8E7E0] py-6 sm:py-8 px-4 sm:px-6 lg:px-8 mt-auto">
      <div className="max-w-4xl mx-auto text-center space-y-2">
        {currentScreen === 'guidance' && (
          <div className="flex justify-center mb-3">
            <div className="w-9 h-6 sm:w-10 sm:h-7 bg-[#D8D8D2] rounded flex items-center justify-center font-mono text-[10px] text-[#555] font-medium border border-[#C5C5BE]">
              img
            </div>
          </div>
        )}
        <p className="text-[11.5px] sm:text-[13px] text-[#777] leading-relaxed max-w-3xl mx-auto">
          HaqCheck is an independent civic utility for citizen empowerment. Public schemes, required documentation, and fees should be confirmed through official government portals.
        </p>
        {(currentScreen === 'voice-active' || currentScreen === 'voice-initial' || currentScreen === 'voice-preview') && (
          <p className="text-[11px] sm:text-[12px] text-[#888] leading-relaxed max-w-2xl mx-auto">
            Audio streams are processed in real-time for speech-to-text guidance and are not sold or used for commercial advertising.
          </p>
        )}
      </div>
    </footer>
  );
};
