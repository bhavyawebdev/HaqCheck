import React, { useState } from 'react';
import { 
  FileText, 
  ListOrdered, 
  IndianRupee, 
  Landmark, 
  ExternalLink, 
  Mic, 
  Check 
} from 'lucide-react';
import { ScreenType } from '../types';

interface GuidancePageProps {
  onNavigate: (screen: ScreenType) => void;
}

export const GuidancePage: React.FC<GuidancePageProps> = ({ onNavigate }) => {
  const [checkedItems, setCheckedItems] = useState<{ [key: string]: boolean }>({
    doc1: false,
    doc2: false,
    doc3: false,
  });

  const toggleCheck = (key: string) => {
    setCheckedItems(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  return (
    <div className="w-full min-h-screen bg-[#FAF9F5] flex flex-col font-sans">
      
      {/* Main Container */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-12 w-full flex-1">
        
        {/* Title Header */}
        <div className="mb-6 sm:mb-8 space-y-1.5 sm:space-y-2">
          <div className="text-xs font-bold tracking-widest text-[#666] uppercase">
            YOUR PERSONALISED GUIDANCE
          </div>
          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-[#111] tracking-tight">
            Aadhaar Address Update
          </h1>
          <p className="text-xs sm:text-base text-[#666]">
            Everything you need to prepare for your next step.
          </p>
        </div>

        {/* 2-Column Guidance Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          
          {/* Left Column: What you need & What to do */}
          <div className="lg:col-span-7 bg-white rounded-xl border border-[#E3E2DA] shadow-xs p-5 sm:p-8 space-y-6 sm:space-y-8">
            
            {/* Section 1: What you need */}
            <div className="space-y-3.5 sm:space-y-4">
              <div className="flex items-center space-x-2.5 pb-1 sm:pb-2">
                <FileText className="w-5 h-5 text-[#333]" />
                <h2 className="text-lg sm:text-xl font-bold text-[#111]">
                  What you need
                </h2>
              </div>

              <div className="space-y-3">
                {/* Item 1 */}
                <div 
                  onClick={() => toggleCheck('doc1')}
                  className="flex items-start space-x-3 cursor-pointer group select-none"
                >
                  <div className={`w-5 h-5 rounded border mt-0.5 flex items-center justify-center transition-colors shrink-0 ${
                    checkedItems.doc1 
                      ? 'bg-[#163e35] border-[#163e35] text-white' 
                      : 'border-[#999] group-hover:border-[#163e35] bg-white'
                  }`}>
                    {checkedItems.doc1 && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                  <div className="text-xs sm:text-sm leading-snug">
                    <span className="font-bold text-[#111]">Electricity bill</span>{' '}
                    <span className="text-[#666]">(issued within the last 3 months)</span>
                  </div>
                </div>

                {/* Item 2 */}
                <div 
                  onClick={() => toggleCheck('doc2')}
                  className="flex items-start space-x-3 cursor-pointer group select-none"
                >
                  <div className={`w-5 h-5 rounded border mt-0.5 flex items-center justify-center transition-colors shrink-0 ${
                    checkedItems.doc2 
                      ? 'bg-[#163e35] border-[#163e35] text-white' 
                      : 'border-[#999] group-hover:border-[#163e35] bg-white'
                  }`}>
                    {checkedItems.doc2 && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                  <div className="text-xs sm:text-sm leading-snug">
                    <span className="font-bold text-[#111]">Active 12-digit Aadhaar number</span>{' '}
                    <span className="text-[#666]">(linked with mobile for OTP)</span>
                  </div>
                </div>

                {/* Item 3 */}
                <div 
                  onClick={() => toggleCheck('doc3')}
                  className="flex items-start space-x-3 cursor-pointer group select-none"
                >
                  <div className={`w-5 h-5 rounded border mt-0.5 flex items-center justify-center transition-colors shrink-0 ${
                    checkedItems.doc3 
                      ? 'bg-[#163e35] border-[#163e35] text-white' 
                      : 'border-[#999] group-hover:border-[#163e35] bg-white'
                  }`}>
                    {checkedItems.doc3 && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                  <div className="text-xs sm:text-sm leading-snug">
                    <span className="font-bold text-[#111]">Valid standard address proof</span>{' '}
                    <span className="text-[#666]">(alternative if utility bill is unavailable)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Divider */}
            <hr className="border-[#EBEAE3]" />

            {/* Section 2: What to do */}
            <div className="space-y-4 sm:space-y-5">
              <div className="flex items-center space-x-2.5 pb-1">
                <ListOrdered className="w-5 h-5 text-[#333]" />
                <h2 className="text-lg sm:text-xl font-bold text-[#111]">
                  What to do
                </h2>
              </div>

              <div className="space-y-3.5 sm:space-y-4">
                {/* Step 01 */}
                <div className="flex items-start space-x-3 sm:space-x-3.5">
                  <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#E2EDE7] text-[#163e35] font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    01
                  </span>
                  <div className="space-y-0.5">
                    <h3 className="text-xs sm:text-base font-bold text-[#111]">
                      Visit myAadhaar
                    </h3>
                    <p className="text-xs sm:text-sm text-[#666] leading-relaxed">
                      Go to the official UIDAI portal and log in with your Aadhaar and OTP.
                    </p>
                  </div>
                </div>

                {/* Step 02 */}
                <div className="flex items-start space-x-3 sm:space-x-3.5">
                  <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#E2EDE7] text-[#163e35] font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    02
                  </span>
                  <div className="space-y-0.5">
                    <h3 className="text-xs sm:text-base font-bold text-[#111]">
                      Upload Document
                    </h3>
                    <p className="text-xs sm:text-sm text-[#666] leading-relaxed">
                      Select 'Update Address in Aadhaar' and upload your self-attested electricity bill scan.
                    </p>
                  </div>
                </div>

                {/* Step 03 */}
                <div className="flex items-start space-x-3 sm:space-x-3.5">
                  <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#E2EDE7] text-[#163e35] font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    03
                  </span>
                  <div className="space-y-0.5">
                    <h3 className="text-xs sm:text-base font-bold text-[#111]">
                      Pay & Track
                    </h3>
                    <p className="text-xs sm:text-sm text-[#666] leading-relaxed">
                      Pay the official fee and save your Service Request Number (SRN) to track status.
                    </p>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Your next step */}
          <div className="lg:col-span-5 bg-white rounded-xl border border-[#E3E2DA] shadow-xs p-5 sm:p-7 space-y-5 sm:space-y-6">
            
            <h2 className="text-lg sm:text-xl font-bold text-[#111]">
              Your next step
            </h2>

            {/* Check fees item */}
            <div className="flex items-start space-x-3 sm:space-x-3.5">
              <div className="w-6 h-6 rounded flex items-center justify-center text-[#111] shrink-0 mt-0.5">
                <IndianRupee className="w-5 h-5 text-[#111]" />
              </div>
              <div className="space-y-0.5 sm:space-y-1">
                <h3 className="text-xs sm:text-base font-bold text-[#111]">
                  Check current official fees
                </h3>
                <p className="text-xs sm:text-sm text-[#666] leading-relaxed">
                  Statutory demographic update fees are verified directly on UIDAI.
                </p>
              </div>
            </div>

            {/* Official Portal item */}
            <div className="flex items-start space-x-3 sm:space-x-3.5">
              <div className="w-6 h-6 rounded flex items-center justify-center text-[#111] shrink-0 mt-0.5">
                <Landmark className="w-5 h-5 text-[#111]" />
              </div>
              <div className="space-y-0.5 sm:space-y-1">
                <h3 className="text-xs sm:text-base font-bold text-[#111]">
                  Official Portal
                </h3>
                <a 
                  href="https://myaadhaar.uidai.gov.in" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-xs sm:text-sm text-[#163e35] underline font-medium hover:text-[#11312a] break-all inline-block"
                >
                  myaadhaar.uidai.gov.in
                </a>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5 sm:space-y-3 pt-2">
              <a
                href="https://myaadhaar.uidai.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 sm:py-3.5 px-4 bg-[#163e35] text-white rounded-lg font-medium text-xs sm:text-sm flex items-center justify-center space-x-2 hover:bg-[#11312a] transition-all shadow-sm text-center"
              >
                <span>Visit Official Portal</span>
                <ExternalLink className="w-4 h-4" />
              </a>

              <button
                onClick={() => onNavigate('voice-active')}
                className="w-full py-3 sm:py-3.5 px-4 bg-white text-[#222] border border-[#DDD] rounded-lg font-medium text-xs sm:text-sm flex items-center justify-center space-x-2 hover:bg-[#FAF9F5] transition-all text-center"
              >
                <Mic className="w-4 h-4 text-[#555]" />
                <span>Continue Conversation</span>
              </button>
            </div>

            {/* Microcopy disclaimer */}
            <div className="pt-1 sm:pt-2">
              <p className="text-[11px] sm:text-[11.5px] text-[#888] leading-relaxed">
                Requirements may change. Confirm current details on the official government portal.
              </p>
            </div>

          </div>

        </div>

      </main>

    </div>
  );
};
