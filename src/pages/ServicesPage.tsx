import React from 'react';
import { Mic, ArrowRight, CreditCard, Award, FileSpreadsheet, Users, Zap } from 'lucide-react';
import { ScreenType } from '../types';
import { SERVICES } from '../data/servicesData';
import { GovernmentBuildingSvg } from '../components/GovernmentBuildingSvg';

interface ServicesPageProps {
  onNavigate: (screen: ScreenType) => void;
  onSelectService?: (serviceId: string) => void;
}

export const ServicesPage: React.FC<ServicesPageProps> = ({ onNavigate, onSelectService }) => {
  
  const getServiceIcon = (type: string) => {
    switch (type) {
      case 'aadhaar':
        return (
          <div className="w-10 h-10 rounded-lg bg-[#FAF9F5] border border-[#DDD] flex items-center justify-center text-[#333] shrink-0">
            <CreditCard className="w-5 h-5 text-[#333]" />
          </div>
        );
      case 'ncl':
        return (
          <div className="w-10 h-10 rounded-lg bg-[#FAF9F5] border border-[#DDD] flex items-center justify-center text-[#333] shrink-0">
            <Award className="w-5 h-5 text-[#333]" />
          </div>
        );
      case 'birth':
        return (
          <div className="w-10 h-10 rounded-lg bg-[#FAF9F5] border border-[#DDD] flex items-center justify-center text-[#333] shrink-0">
            <FileSpreadsheet className="w-5 h-5 text-[#333]" />
          </div>
        );
      case 'ration':
        return (
          <div className="w-10 h-10 rounded-lg bg-[#FAF9F5] border border-[#DDD] flex items-center justify-center text-[#333] shrink-0">
            <Users className="w-5 h-5 text-[#333]" />
          </div>
        );
      case 'electricity':
        return (
          <div className="w-10 h-10 rounded-lg bg-[#FAF9F5] border border-[#DDD] flex items-center justify-center text-[#333] shrink-0">
            <Zap className="w-5 h-5 text-[#333]" />
          </div>
        );
      default:
        return (
          <div className="w-10 h-10 rounded-lg bg-[#FAF9F5] border border-[#DDD] flex items-center justify-center text-[#333] shrink-0">
            <CreditCard className="w-5 h-5 text-[#333]" />
          </div>
        );
    }
  };

  const handleStartService = (serviceId: string) => {
    if (onSelectService) {
      onSelectService(serviceId);
    }
    if (serviceId === 'aadhaar-address-update') {
      onNavigate('guidance');
    } else {
      onNavigate('voice-active');
    }
  };

  return (
    <div className="w-full min-h-screen bg-[#FAF9F5] flex flex-col font-sans">
      
      {/* Top Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-12 pb-10 sm:pb-16 w-full">
        
        {/* Breadcrumbs */}
        <div className="text-xs sm:text-sm text-[#777] mb-4 sm:mb-6 flex items-center space-x-1.5 font-medium">
          <span 
            onClick={() => onNavigate('landing')}
            className="cursor-pointer hover:text-[#111] transition"
          >
            Home
          </span>
          <span>/</span>
          <span className="text-[#222]">Services</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Text */}
          <div className="lg:col-span-7 space-y-4 sm:space-y-5">
            <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight text-[#111] leading-tight">
              Find the right government<br />
              service.
            </h1>

            <p className="text-sm sm:text-base text-[#555] max-w-xl leading-relaxed">
              Explore supported civic services and understand what you need before applying. We help you prepare your paperwork with complete clarity.
            </p>

            <div className="pt-2">
              <button
                onClick={() => onNavigate('voice-active')}
                className="inline-flex items-center space-x-2.5 px-6 py-3.5 bg-[#163e35] text-white rounded-md font-medium text-sm sm:text-base hover:bg-[#11312a] transition-all shadow-sm active:scale-[0.99]"
              >
                <Mic className="w-4 h-4 text-emerald-300" />
                <span>Start Speaking</span>
              </button>
            </div>
          </div>

          {/* Right Government Building Illustration */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end opacity-75">
            <GovernmentBuildingSvg className="w-56 sm:w-80 h-auto" />
          </div>

        </div>
      </section>

      {/* Services List Section */}
      <section className="bg-white border-y border-[#E8E7E0] py-10 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="mb-6 sm:mb-8 space-y-1">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111] tracking-tight">
              Explore government services.
            </h2>
            <p className="text-xs sm:text-sm text-[#666]">
              Choose a service to begin personalised voice guidance.
            </p>
          </div>

          {/* List of 5 Services */}
          <div className="divide-y divide-[#EBEAE3] border-y border-[#EBEAE3]">
            {SERVICES.map((service) => (
              <div 
                key={service.id}
                onClick={() => handleStartService(service.id)}
                className="py-4 sm:py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 hover:bg-[#FAF9F5] px-2 sm:px-4 rounded-lg transition-all cursor-pointer group"
              >
                <div className="flex items-start space-x-3.5 sm:space-x-4">
                  {getServiceIcon(service.iconType)}
                  <div className="space-y-0.5 sm:space-y-1">
                    <h3 className="text-base sm:text-lg font-bold text-[#111] group-hover:text-[#163e35] transition">
                      {service.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#666] leading-relaxed max-w-2xl">
                      {service.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center sm:self-center pl-13 sm:pl-0 shrink-0">
                  <span className="text-xs sm:text-sm font-semibold text-[#222] group-hover:text-[#163e35] flex items-center space-x-1.5 transition">
                    <span>Start Guidance</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* Bottom Dark Green Banner */}
      <section className="bg-[#12362b] text-white py-12 sm:py-16 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center pb-6 sm:pb-8 border-b border-[#1f4b3e]">
            
            {/* Left Prompt */}
            <div className="lg:col-span-7 space-y-2.5 sm:space-y-3">
              <span className="text-xs font-bold tracking-widest text-emerald-400 uppercase">
                VOICE-FIRST CIVIC ASSISTANCE
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
                Not sure which service you need?
              </h2>
              <p className="text-xs sm:text-base text-gray-300 leading-relaxed max-w-xl">
                Tell HaqCheck what you need in English, Hindi or Gujarati. Our conversational assistant will identify the applicable schemes and documents.
              </p>
            </div>

            {/* Right Branding in Banner */}
            <div className="lg:col-span-5 flex flex-col lg:items-end justify-center space-y-1.5 sm:space-y-2">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-7 bg-[#D8D8D2] rounded flex items-center justify-center font-mono text-[10px] text-[#555] font-semibold border border-[#C5C5BE]">
                  img
                </div>
                <span className="font-extrabold tracking-tight text-lg text-white uppercase">
                  HAQCHECK.
                </span>
              </div>
              <p className="text-xs text-gray-300 text-left lg:text-right max-w-xs">
                2026 HaqCheck civic platform strictly for citizen empowerment.
              </p>
            </div>

          </div>

          {/* Legal note below banner */}
          <div className="pt-4 sm:pt-6">
            <p className="text-[11px] sm:text-xs text-gray-400 leading-relaxed max-w-3xl">
              HaqCheck is an independent civic assistance platform. Public schemes, entitlements, and official requirements should be confirmed through official government portals.
            </p>
          </div>

        </div>
      </section>

    </div>
  );
};
