import React from 'react';
import { Mic, ArrowRight, FileText, IndianRupee, ExternalLink, ChevronRight, User, ShieldCheck } from 'lucide-react';
import { ScreenType } from '../types';
import { GovernmentBuildingSvg } from '../components/GovernmentBuildingSvg';

interface LandingPageProps {
  onNavigate: (screen: ScreenType) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate }) => {
  return (
    <div className="w-full min-h-screen bg-[#FAF9F5] flex flex-col font-sans">
      
      {/* HERO SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-16 pb-12 sm:pb-24 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          
          {/* Left Hero Column */}
          <div className="lg:col-span-6 space-y-6 sm:space-y-8">
            <div className="space-y-2">
              <h1 className="text-4xl sm:text-6xl lg:text-[68px] font-extrabold tracking-tight text-[#111] leading-[1.08]">
                Your Rights.<br />
                Your Voice.
              </h1>
            </div>

            <p className="text-base sm:text-lg text-[#555] max-w-xl leading-relaxed">
              HaqCheck helps citizens understand government services, documents, fees, and next steps through natural voice guidance in English, Hindi, and Gujarati.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-4 sm:gap-6 pt-2">
              <button
                onClick={() => onNavigate('voice-active')}
                className="inline-flex items-center space-x-2.5 px-6 py-3.5 bg-[#163e35] text-white rounded-md font-medium text-sm sm:text-base hover:bg-[#11312a] transition-all shadow-sm active:scale-[0.99]"
              >
                <Mic className="w-4 h-4 text-emerald-300" />
                <span>Start Speaking</span>
              </button>

              <button
                onClick={() => onNavigate('services')}
                className="inline-flex items-center space-x-1.5 text-sm sm:text-base font-semibold text-[#111] hover:text-[#163e35] transition group py-2"
              >
                <span>Browse Services</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>
            </div>

            {/* Architectural Building Vector Illustration */}
            <div className="pt-4 sm:pt-10 opacity-70">
              <GovernmentBuildingSvg className="w-52 sm:w-72 h-auto" />
            </div>
          </div>

          {/* Right Hero Column: Interactive Voice Assistant Preview Card */}
          <div className="lg:col-span-6 flex justify-center lg:justify-end">
            <div className="w-full max-w-xl bg-white rounded-2xl border border-[#E2E1DA] shadow-xl p-4 sm:p-6 transition-all hover:shadow-2xl">
              
              {/* Card Header */}
              <div className="flex items-center justify-between pb-3.5 border-b border-[#F0EFEA]">
                <div className="flex items-center space-x-2.5">
                  <div className="w-8 h-6 sm:w-9 sm:h-6 bg-[#D8D8D2] rounded flex items-center justify-center font-mono text-[9px] text-[#555] font-semibold border border-[#C5C5BE]">
                    img
                  </div>
                  <span className="text-xs sm:text-sm font-bold text-[#222]">
                    HaqCheck Voice Assistant
                  </span>
                </div>
                <div className="text-[11px] font-medium text-[#666] border border-[#DDD] px-2 py-0.5 rounded bg-[#FAF9F5]">
                  English ▾
                </div>
              </div>

              {/* Chat & Summary Grid inside the card */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 py-4 sm:py-5">
                
                {/* Left Mini Chat */}
                <div className="md:col-span-6 space-y-3">
                  {/* User Bubble */}
                  <div className="flex items-start space-x-2">
                    <div className="w-6 h-6 rounded-full bg-[#EDEDE8] flex items-center justify-center text-[#555] shrink-0 mt-0.5">
                      <User className="w-3.5 h-3.5" />
                    </div>
                    <div className="bg-[#F3F3EE] text-[#222] text-xs p-2.5 rounded-lg rounded-tl-none leading-relaxed border border-[#E9E8E1]">
                      I want to update my address in Aadhaar.
                    </div>
                  </div>

                  {/* Assistant Bubble */}
                  <div className="flex items-start space-x-2">
                    <div className="w-6 h-6 rounded-full bg-[#E2EDE7] flex items-center justify-center text-[#163e35] shrink-0 mt-0.5">
                      <ShieldCheck className="w-3.5 h-3.5" />
                    </div>
                    <div className="bg-[#EEF7F2] text-[#163e35] text-xs p-2.5 rounded-lg rounded-tl-none leading-relaxed border border-[#D5EADB]">
                      I can help you understand the required documents and next steps.
                    </div>
                  </div>
                </div>

                {/* Right Service Summary Panel */}
                <div className="md:col-span-6 bg-[#FAF9F6] border border-[#E7E6DF] rounded-xl p-3 sm:p-3.5 space-y-3">
                  <div className="flex items-start space-x-2 pb-2 border-b border-[#EBEAE3]">
                    <div className="w-7 h-7 rounded bg-[#163e35] flex items-center justify-center text-white shrink-0 mt-0.5">
                      <FileText className="w-3.5 h-3.5 text-emerald-200" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[#111] leading-tight">
                        Aadhaar Address Update
                      </div>
                      <div className="text-[10px] text-[#777] leading-tight">
                        Guidance to update your address in Aadhaar
                      </div>
                    </div>
                  </div>

                  {/* Quick accordion links */}
                  <div className="space-y-2 text-[11px]">
                    <div 
                      onClick={() => onNavigate('guidance')}
                      className="flex items-center justify-between text-[#444] hover:text-[#163e35] cursor-pointer group"
                    >
                      <div>
                        <div className="font-semibold text-[#222] group-hover:text-[#163e35]">Required documents</div>
                        <div className="text-[9.5px] text-[#777]">List of documents you may need</div>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-[#999] group-hover:translate-x-0.5 transition" />
                    </div>

                    <div 
                      onClick={() => onNavigate('guidance')}
                      className="flex items-center justify-between text-[#444] hover:text-[#163e35] cursor-pointer group pt-1 border-t border-[#EFEFEA]"
                    >
                      <div>
                        <div className="font-semibold text-[#222] group-hover:text-[#163e35]">Application process</div>
                        <div className="text-[9.5px] text-[#777]">Step-by-step guidance to apply</div>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-[#999] group-hover:translate-x-0.5 transition" />
                    </div>

                    <div 
                      onClick={() => onNavigate('guidance')}
                      className="flex items-center justify-between text-[#444] hover:text-[#163e35] cursor-pointer group pt-1 border-t border-[#EFEFEA]"
                    >
                      <div>
                        <div className="font-semibold text-[#222] group-hover:text-[#163e35]">Applicable fees</div>
                        <div className="text-[9.5px] text-[#777]">Check current official fees</div>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-[#999] group-hover:translate-x-0.5 transition" />
                    </div>

                    <div 
                      onClick={() => onNavigate('guidance')}
                      className="flex items-center justify-between text-[#444] hover:text-[#163e35] cursor-pointer group pt-1 border-t border-[#EFEFEA]"
                    >
                      <div>
                        <div className="font-semibold text-[#222] group-hover:text-[#163e35]">Official source</div>
                        <div className="text-[9.5px] text-[#777]">Visit the official government portal</div>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-[#999] group-hover:translate-x-0.5 transition" />
                    </div>
                  </div>
                </div>

              </div>

              {/* Card Footer: Voice Waveform & Listening State */}
              <div 
                onClick={() => onNavigate('voice-active')}
                className="mt-3 pt-3 border-t border-[#F0EFEA] flex flex-col items-center justify-center cursor-pointer hover:bg-[#FAF9F5] p-2 rounded-xl transition"
              >
                <div className="flex items-center space-x-3 mb-1.5">
                  {/* Left equalizer bars */}
                  <div className="flex items-center space-x-1 h-6">
                    <span className="w-0.5 h-3 bg-emerald-600 rounded-full animate-wave-1"></span>
                    <span className="w-0.5 h-5 bg-emerald-600 rounded-full animate-wave-2"></span>
                    <span className="w-0.5 h-2 bg-emerald-600 rounded-full animate-wave-3"></span>
                    <span className="w-0.5 h-4 bg-emerald-600 rounded-full animate-wave-4"></span>
                  </div>

                  {/* Mic circle button */}
                  <div className="w-10 h-10 rounded-full bg-[#163e35] flex items-center justify-center text-white shadow-md hover:scale-105 transition">
                    <Mic className="w-4 h-4 text-emerald-200" />
                  </div>

                  {/* Right equalizer bars */}
                  <div className="flex items-center space-x-1 h-6">
                    <span className="w-0.5 h-4 bg-emerald-600 rounded-full animate-wave-2"></span>
                    <span className="w-0.5 h-2 bg-emerald-600 rounded-full animate-wave-4"></span>
                    <span className="w-0.5 h-5 bg-emerald-600 rounded-full animate-wave-1"></span>
                    <span className="w-0.5 h-3 bg-emerald-600 rounded-full animate-wave-3"></span>
                  </div>
                </div>

                <div className="flex items-center space-x-1.5 text-xs text-[#163e35] font-medium bg-[#EEF7F2] px-3 py-0.5 rounded-full border border-[#D5EADB]">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-ping"></span>
                  <span>Listening...</span>
                </div>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* SECTION 2: Empowering citizens with trusted government guidance */}
      <section className="bg-white border-y border-[#E8E7E0] py-14 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center mb-10 sm:mb-16">
            <div className="lg:col-span-8 space-y-3 sm:space-y-4">
              <h2 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-[#111] tracking-tight leading-tight">
                Empowering citizens with<br />
                trusted government guidance.
              </h2>
              <p className="text-sm sm:text-base lg:text-lg text-[#666] max-w-2xl leading-relaxed">
                Government procedures can be complicated. HaqCheck helps citizens understand what they need, where to apply, and what to do next through simple, conversational voice guidance.
              </p>
            </div>

            {/* Dotted pattern motif on right */}
            <div className="hidden lg:flex lg:col-span-4 justify-end opacity-40">
              <div className="grid grid-cols-6 gap-3">
                {Array.from({ length: 36 }).map((_, i) => (
                  <div 
                    key={i} 
                    className="w-1.5 h-1.5 rounded-full bg-[#163e35]" 
                    style={{ opacity: Math.sin(i * 0.4) > 0 ? 0.8 : 0.2 }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* 4 Feature Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            
            {/* Card 1 */}
            <div 
              onClick={() => onNavigate('voice-active')}
              className="bg-[#FAF9F5] border border-[#E8E7DF] rounded-xl p-5 sm:p-6 space-y-3 sm:space-y-4 hover:border-[#163e35] transition-all cursor-pointer group shadow-xs"
            >
              <div className="w-10 h-10 rounded-lg bg-white border border-[#E2E1DA] flex items-center justify-center text-[#163e35] group-hover:bg-[#163e35] group-hover:text-white transition">
                <Mic className="w-5 h-5" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-[#111]">Voice Guidance</h3>
              <p className="text-xs sm:text-sm text-[#666] leading-relaxed">
                Speak naturally and receive guidance in your preferred language.
              </p>
            </div>

            {/* Card 2 */}
            <div 
              onClick={() => onNavigate('guidance')}
              className="bg-[#FAF9F5] border border-[#E8E7DF] rounded-xl p-5 sm:p-6 space-y-3 sm:space-y-4 hover:border-[#163e35] transition-all cursor-pointer group shadow-xs"
            >
              <div className="w-10 h-10 rounded-lg bg-white border border-[#E2E1DA] flex items-center justify-center text-[#163e35] group-hover:bg-[#163e35] group-hover:text-white transition">
                <FileText className="w-5 h-5" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-[#111]">Document Checklist</h3>
              <p className="text-xs sm:text-sm text-[#666] leading-relaxed">
                Understand which documents may be required before applying.
              </p>
            </div>

            {/* Card 3 */}
            <div 
              onClick={() => onNavigate('services')}
              className="bg-[#FAF9F5] border border-[#E8E7DF] rounded-xl p-5 sm:p-6 space-y-3 sm:space-y-4 hover:border-[#163e35] transition-all cursor-pointer group shadow-xs"
            >
              <div className="w-10 h-10 rounded-lg bg-white border border-[#E2E1DA] flex items-center justify-center text-[#163e35] group-hover:bg-[#163e35] group-hover:text-white transition">
                <IndianRupee className="w-5 h-5" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-[#111]">Fees & Process</h3>
              <p className="text-xs sm:text-sm text-[#666] leading-relaxed">
                Explore official charges and application procedures.
              </p>
            </div>

            {/* Card 4 */}
            <div 
              onClick={() => onNavigate('guidance')}
              className="bg-[#FAF9F5] border border-[#E8E7DF] rounded-xl p-5 sm:p-6 space-y-3 sm:space-y-4 hover:border-[#163e35] transition-all cursor-pointer group shadow-xs"
            >
              <div className="w-10 h-10 rounded-lg bg-white border border-[#E2E1DA] flex items-center justify-center text-[#163e35] group-hover:bg-[#163e35] group-hover:text-white transition">
                <ExternalLink className="w-5 h-5" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-[#111]">Official Links</h3>
              <p className="text-xs sm:text-sm text-[#666] leading-relaxed">
                Find relevant government portals and official resources.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* SECTION 3: Dark Green Banner ("How HaqCheck Works") */}
      <section className="bg-[#12362b] text-white py-14 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="mb-10 sm:mb-16 space-y-2">
            <span className="text-xs font-bold tracking-widest text-emerald-400 uppercase">
              SIMPLE 3-STEP PROCESS
            </span>
            <h2 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight">
              How HaqCheck Works
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-12">
            
            {/* Step 1 */}
            <div className="space-y-3 sm:space-y-4 border-t border-[#1e4e40] pt-5 sm:pt-6">
              <span className="text-xl sm:text-3xl font-mono font-bold text-emerald-400 block">
                01
              </span>
              <h3 className="text-lg sm:text-2xl font-bold text-white">
                Speak your requirement
              </h3>
              <p className="text-xs sm:text-base text-gray-300 leading-relaxed">
                State your question or desired government service naturally using your voice in English, Hindi, or Gujarati.
              </p>
            </div>

            {/* Step 2 */}
            <div className="space-y-3 sm:space-y-4 border-t border-[#1e4e40] pt-5 sm:pt-6">
              <span className="text-xl sm:text-3xl font-mono font-bold text-emerald-400 block">
                02
              </span>
              <h3 className="text-lg sm:text-2xl font-bold text-white">
                Receive personalised guidance
              </h3>
              <p className="text-xs sm:text-base text-gray-300 leading-relaxed">
                Get clear, step-by-step guidance on documents, applicable government fees, and the process to follow.
              </p>
            </div>

            {/* Step 3 */}
            <div className="space-y-3 sm:space-y-4 border-t border-[#1e4e40] pt-5 sm:pt-6">
              <span className="text-xl sm:text-3xl font-mono font-bold text-emerald-400 block">
                03
              </span>
              <h3 className="text-lg sm:text-2xl font-bold text-white">
                Take your next step
              </h3>
              <p className="text-xs sm:text-base text-gray-300 leading-relaxed">
                Review official links and next actions to complete your application with confidence.
              </p>
            </div>

          </div>

        </div>
      </section>

    </div>
  );
};
