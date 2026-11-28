import React, { useState } from 'react';
import { Globe, ArrowLeft, Menu, X } from 'lucide-react';
import { ScreenType } from '../types';

interface NavbarProps {
  currentScreen: ScreenType;
  onNavigate: (screen: ScreenType) => void;
  language: string;
  onLanguageChange: (lang: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentScreen,
  onNavigate,
  language,
  onLanguageChange,
}) => {
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isVoiceScreen = currentScreen === 'voice-active' || currentScreen === 'voice-initial' || currentScreen === 'voice-preview';
  const isGuidanceScreen = currentScreen === 'guidance';

  const languages = [
    { code: 'English', label: 'English' },
    { code: 'Hindi', label: 'हिन्दी (Hindi)' },
    { code: 'Gujarati', label: 'ગુજરાતી (Gujarati)' },
  ];

  return (
    <header className="w-full bg-[#FAF9F5] border-b border-[#E8E7E0] sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
        
        {/* Left Section: Logo & Breadcrumbs/Back */}
        <div className="flex items-center space-x-3 sm:space-x-6">
          <div 
            onClick={() => onNavigate('landing')}
            className="flex items-center space-x-2.5 cursor-pointer group"
          >
            {/* Logo box matching "img" placeholder in screenshots */}
            <div className="w-10 h-7 sm:w-12 sm:h-8 bg-[#D8D8D2] rounded flex items-center justify-center font-mono text-[11px] text-[#555] font-medium border border-[#C5C5BE] shadow-xs group-hover:bg-[#cececd] transition">
              img
            </div>
            <span className="font-extrabold tracking-tight text-lg sm:text-xl text-[#111] uppercase font-sans">
              HAQCHECK.
            </span>
          </div>

          {/* Conditional Back links matching screenshots 3, 4, 5, 6 */}
          {isGuidanceScreen && (
            <div className="hidden sm:flex items-center border-l border-[#D5D5CD] pl-5">
              <button 
                onClick={() => onNavigate('voice-active')}
                className="inline-flex items-center text-sm font-medium text-[#444] hover:text-[#111] transition"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Conversation
              </button>
            </div>
          )}

          {isVoiceScreen && (
            <div className="hidden sm:flex items-center border-l border-[#D5D5CD] pl-5">
              <button 
                onClick={() => onNavigate('services')}
                className="inline-flex items-center text-sm font-medium text-[#444] hover:text-[#111] transition"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Services
              </button>
            </div>
          )}
        </div>

        {/* Center Nav (Screens 1 and 2 standard navigation) */}
        {!isVoiceScreen && !isGuidanceScreen && (
          <nav className="hidden md:flex items-center space-x-8 text-sm font-medium text-[#333]">
            <button 
              onClick={() => onNavigate('landing')}
              className={`hover:text-[#111] transition py-1 ${currentScreen === 'landing' ? 'text-[#111] font-semibold' : ''}`}
            >
              About
            </button>
            <button 
              onClick={() => onNavigate('services')}
              className={`hover:text-[#111] transition py-1 relative ${currentScreen === 'services' ? 'text-[#111] font-semibold after:content-[\'\'] after:absolute after:bottom-[-4px] after:left-0 after:right-0 after:h-[2px] after:bg-[#111]' : ''}`}
            >
              Services
            </button>
            <button 
              onClick={() => onNavigate('landing')}
              className="hover:text-[#111] transition py-1"
            >
              How it Works
            </button>
            <button 
              onClick={() => onNavigate('landing')}
              className="hover:text-[#111] transition py-1"
            >
              Languages
            </button>
            <button 
              onClick={() => onNavigate('landing')}
              className="hover:text-[#111] transition py-1"
            >
              Resources
            </button>
          </nav>
        )}

        {/* Right Section: Language + Actions */}
        <div className="flex items-center space-x-2.5 sm:space-x-4">
          {/* Language Dropdown */}
          <div className="relative">
            <button
              onClick={() => setLangDropdownOpen(!langDropdownOpen)}
              className="inline-flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded border border-[#D5D5CD] text-xs sm:text-sm font-medium text-[#333] bg-white hover:bg-[#F3F2EB] transition"
            >
              <Globe className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-[#555]" />
              <span>{language}</span>
              <span className="text-[10px] ml-0.5">▼</span>
            </button>

            {langDropdownOpen && (
              <div className="absolute right-0 mt-2 w-44 bg-white rounded-md shadow-lg border border-[#E0DFD7] py-1 z-50">
                {languages.map((l) => (
                  <button
                    key={l.code}
                    onClick={() => {
                      onLanguageChange(l.code);
                      setLangDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2 text-xs sm:text-sm hover:bg-[#F3F2EB] transition ${
                      language === l.code ? 'font-semibold text-[#163e35] bg-[#EEF5F1]' : 'text-[#333]'
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Action Button: "Contact Us" or "End Session" */}
          {isVoiceScreen ? (
            <button
              onClick={() => onNavigate('services')}
              className="px-3 sm:px-3.5 py-1.5 text-xs sm:text-sm font-medium text-[#333] border border-[#222] rounded hover:bg-[#EAE8DD] transition"
            >
              End Session
            </button>
          ) : (
            <button
              onClick={() => onNavigate('services')}
              className="px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-medium text-[#111] border border-[#222] rounded hover:bg-[#EAE8DD] transition hidden sm:inline-block"
            >
              Contact Us
            </button>
          )}

          {/* Mobile hamburger menu toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-1.5 rounded text-[#333] hover:bg-[#EAE8DD] border border-[#D5D5CD]"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#FAF9F5] border-b border-[#D5D5CD] px-4 pt-3 pb-4 space-y-2.5">
          {isGuidanceScreen && (
            <button 
              onClick={() => { onNavigate('voice-active'); setMobileMenuOpen(false); }}
              className="flex items-center w-full text-left py-2 text-sm font-medium text-[#333] border-b border-[#EAE8E0]"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Conversation
            </button>
          )}
          {isVoiceScreen && (
            <button 
              onClick={() => { onNavigate('services'); setMobileMenuOpen(false); }}
              className="flex items-center w-full text-left py-2 text-sm font-medium text-[#333] border-b border-[#EAE8E0]"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Services
            </button>
          )}
          <button 
            onClick={() => { onNavigate('landing'); setMobileMenuOpen(false); }}
            className={`block w-full text-left py-1.5 text-sm font-medium ${currentScreen === 'landing' ? 'font-bold text-[#111]' : 'text-[#444]'}`}
          >
            About
          </button>
          <button 
            onClick={() => { onNavigate('services'); setMobileMenuOpen(false); }}
            className={`block w-full text-left py-1.5 text-sm font-medium ${currentScreen === 'services' ? 'font-bold text-[#111]' : 'text-[#444]'}`}
          >
            Services
          </button>
          <button 
            onClick={() => { onNavigate('landing'); setMobileMenuOpen(false); }}
            className="block w-full text-left py-1.5 text-sm font-medium text-[#444]"
          >
            How it Works
          </button>
          <button 
            onClick={() => { onNavigate('landing'); setMobileMenuOpen(false); }}
            className="block w-full text-left py-1.5 text-sm font-medium text-[#444]"
          >
            Languages
          </button>
          <button 
            onClick={() => { onNavigate('landing'); setMobileMenuOpen(false); }}
            className="block w-full text-left py-1.5 text-sm font-medium text-[#444]"
          >
            Resources
          </button>
          <button 
            onClick={() => { onNavigate('services'); setMobileMenuOpen(false); }}
            className="w-full mt-2 py-2 text-center text-sm font-medium text-[#111] border border-[#222] rounded bg-white"
          >
            Contact Us
          </button>
        </div>
      )}
    </header>
  );
};
