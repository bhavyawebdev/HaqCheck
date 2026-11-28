import React, { useState, useEffect } from 'react';
import { ScreenType } from './types';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ScreenSelector } from './components/ScreenSelector';
import { LandingPage } from './pages/LandingPage';
import { ServicesPage } from './pages/ServicesPage';
import { GuidancePage } from './pages/GuidancePage';
import { VoiceAssistantPage } from './pages/VoiceAssistantPage';

export const App: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('landing');
  const [language, setLanguage] = useState<string>('English');
  const [, setSelectedServiceId] = useState<string>('aadhaar-address-update');

  const handleNavigate = (screen: ScreenType) => {
    setCurrentScreen(screen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    // Update title dynamically based on screen
    const titles: Record<ScreenType, string> = {
      'landing': 'HaqCheck — Your Rights. Your Voice.',
      'services': 'Services Catalog — HaqCheck',
      'guidance': 'Aadhaar Address Update Guidance — HaqCheck',
      'voice-active': 'Voice Assistant Active — HaqCheck',
      'voice-initial': 'Voice Assistant — HaqCheck',
      'voice-preview': 'Voice State Preview — HaqCheck'
    };
    document.title = titles[currentScreen] || 'HaqCheck';
  }, [currentScreen]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F5] text-[#191919] font-sans antialiased">
      {/* 6-Screen Switcher Bar (allows reviewer to jump directly to any screen) */}
      <ScreenSelector 
        currentScreen={currentScreen} 
        onSelectScreen={handleNavigate} 
      />

      {/* Branded Header / Navbar */}
      <Navbar 
        currentScreen={currentScreen}
        onNavigate={handleNavigate}
        language={language}
        onLanguageChange={setLanguage}
      />

      {/* Screen Views */}
      <div className="flex-1 flex flex-col">
        {currentScreen === 'landing' && (
          <LandingPage onNavigate={handleNavigate} />
        )}

        {currentScreen === 'services' && (
          <ServicesPage 
            onNavigate={handleNavigate} 
            onSelectService={setSelectedServiceId} 
          />
        )}

        {currentScreen === 'guidance' && (
          <GuidancePage onNavigate={handleNavigate} />
        )}

        {currentScreen === 'voice-active' && (
          <VoiceAssistantPage 
            key="voice-active"
            initialScreenMode="voice-active" 
            onNavigate={handleNavigate} 
            language={language} 
          />
        )}

        {currentScreen === 'voice-initial' && (
          <VoiceAssistantPage 
            key="voice-initial"
            initialScreenMode="voice-initial" 
            onNavigate={handleNavigate} 
            language={language} 
          />
        )}

        {currentScreen === 'voice-preview' && (
          <VoiceAssistantPage 
            key="voice-preview"
            initialScreenMode="voice-preview" 
            onNavigate={handleNavigate} 
            language={language} 
          />
        )}
      </div>

      {/* Branded Footer */}
      <Footer 
        currentScreen={currentScreen} 
        onNavigate={handleNavigate} 
      />
    </div>
  );
};

export default App;
