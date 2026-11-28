import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, 
  Volume2, 
  ShieldCheck, 
  ExternalLink, 
  CreditCard, 
  FileText, 
  ListOrdered, 
  IndianRupee, 
  CheckCircle2, 
  MessageSquare,
  AlertCircle
} from 'lucide-react';
import { ScreenType, VoiceState } from '../types';

interface VoiceAssistantPageProps {
  initialScreenMode?: 'voice-active' | 'voice-initial' | 'voice-preview';
  onNavigate: (screen: ScreenType) => void;
  language: string;
}

interface Message {
  id: string;
  sender: 'citizen' | 'assistant';
  text: string;
  time: string;
}

export const VoiceAssistantPage: React.FC<VoiceAssistantPageProps> = ({
  initialScreenMode = 'voice-active',
  onNavigate,
  language
}) => {
  const [activePreviewTab, setActivePreviewTab] = useState<number>(
    initialScreenMode === 'voice-preview' ? 1 : initialScreenMode === 'voice-initial' ? 1 : 2
  );
  
  const [voiceState, setVoiceState] = useState<VoiceState>(
    initialScreenMode === 'voice-initial' ? 'ready' : initialScreenMode === 'voice-active' ? 'listening' : 'ready'
  );

  const isInitialEmpty = initialScreenMode === 'voice-initial' && activePreviewTab === 1 && voiceState === 'ready';

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'm1',
      sender: 'citizen',
      text: '“I want to update my address in Aadhaar.”',
      time: '10:42 AM'
    },
    {
      id: 'm2',
      sender: 'assistant',
      text: 'I can help you with that. Do you have a document showing your new address?',
      time: '10:42 AM'
    },
    {
      id: 'm3',
      sender: 'citizen',
      text: '“Yes, I have an electricity bill.”',
      time: '10:43 AM'
    },
    {
      id: 'm4',
      sender: 'assistant',
      text: 'An electricity bill (issued within the last 3 months) in your name is a valid Proof of Address for UIDAI. Let\'s verify the process and steps required.',
      time: '10:43 AM'
    }
  ]);

  const [hasGuidance, setHasGuidance] = useState<boolean>(initialScreenMode !== 'voice-initial');
  const [speechSupported, setSpeechSupported] = useState<boolean>(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      setSpeechSupported(true);
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = language === 'Hindi' ? 'hi-IN' : language === 'Gujarati' ? 'gu-IN' : 'en-IN';

      recognition.onstart = () => {
        setVoiceState('listening');
      };

      recognition.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0])
          .map((result: any) => result.transcript)
          .join('');

        if (event.results[0].isFinal) {
          handleUserVoiceInput(transcript);
        }
      };

      recognition.onerror = (event: any) => {
        if (event.error === 'not-allowed') {
          setVoiceState('permission');
        } else {
          setVoiceState('ready');
        }
      };

      recognitionRef.current = recognition;
    }
  }, [language]);

  const handleUserVoiceInput = (text: string) => {
    setVoiceState('processing');

    const newCitizenMsg: Message = {
      id: `citizen-${Date.now()}`,
      sender: 'citizen',
      text: `“${text}”`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, newCitizenMsg]);
    setHasGuidance(true);

    setTimeout(() => {
      setVoiceState('speaking');
      
      const replyText = text.toLowerCase().includes('electricity') || text.toLowerCase().includes('bill')
        ? 'An electricity bill (issued within the last 3 months) in your name is a valid Proof of Address for UIDAI. Let\'s verify the process and steps required.'
        : 'I have identified UIDAI Aadhaar Address Update. You will need your 12-digit Aadhaar number and a valid address document like an electricity bill. The fee is ₹50.';

      const newAssistantMsg: Message = {
        id: `assistant-${Date.now()}`,
        sender: 'assistant',
        text: replyText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, newAssistantMsg]);
      replayAudio(replyText);
    }, 1200);
  };

  const replayAudio = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      if (language === 'Hindi') utterance.lang = 'hi-IN';
      else if (language === 'Gujarati') utterance.lang = 'gu-IN';
      else utterance.lang = 'en-IN';

      utterance.onend = () => {
        setVoiceState('ready');
      };
      utterance.onerror = () => {
        setVoiceState('ready');
      };

      window.speechSynthesis.speak(utterance);
    }
  };

  const toggleListening = () => {
    if (voiceState === 'listening') {
      cancelVoice();
      return;
    }

    if (speechSupported && recognitionRef.current) {
      try {
        recognitionRef.current.start();
        setVoiceState('listening');
      } catch (err) {
        simulateVoiceTurn();
      }
    } else {
      simulateVoiceTurn();
    }
  };

  const simulateVoiceTurn = () => {
    setVoiceState('listening');
    setHasGuidance(true);

    setTimeout(() => {
      setVoiceState('processing');

      setTimeout(() => {
        setVoiceState('speaking');
        replayAudio("An electricity bill in your name is a valid Proof of Address for UIDAI. Let's verify the process and steps required.");
        
        setTimeout(() => {
          setVoiceState('ready');
        }, 2500);
      }, 1000);
    }, 2000);
  };

  const cancelVoice = () => {
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch(e) {}
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setVoiceState('ready');
  };

  const handlePreviewTabSelect = (tabIndex: number) => {
    setActivePreviewTab(tabIndex);
    switch (tabIndex) {
      case 1:
        setVoiceState('ready');
        break;
      case 2:
        setVoiceState('listening');
        break;
      case 3:
        setVoiceState('processing');
        break;
      case 4:
        setVoiceState('speaking');
        break;
      case 5:
        setVoiceState('guidance');
        setHasGuidance(true);
        break;
      case 6:
        setVoiceState('permission');
        break;
      default:
        setVoiceState('ready');
    }
  };

  return (
    <div className="w-full min-h-screen bg-[#FAF9F5] flex flex-col font-sans">
      
      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 w-full flex-1">
        
        {/* Header Title Section */}
        <div className="mb-6 sm:mb-8 space-y-1.5 sm:space-y-2">
          <div className="flex items-center space-x-2 text-xs font-bold tracking-widest text-[#555] uppercase">
            <span className="w-2 h-2 rounded-full bg-[#163e35]"></span>
            <span>VOICE ASSISTANCE</span>
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-[#111] tracking-tight">
            Tell us how we can help.
          </h1>

          <p className="text-xs sm:text-base text-[#666] max-w-2xl leading-relaxed">
            Speak naturally in your preferred language. HaqCheck listens continuously to understand your request and outline requirements.
          </p>
        </div>

        {/* 2-Column Voice Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          
          {/* LEFT COLUMN: Voice Box + Conversation History */}
          <div className="lg:col-span-7 space-y-5 sm:space-y-6">
            
            {/* Top Voice Controller Box */}
            <div className="bg-white rounded-xl border border-[#E3E2DA] shadow-xs p-5 sm:p-7 relative transition-all">
              
              {/* Voice State Preview Tab Bar (Screen 6 bar) */}
              <div className="mb-5 sm:mb-6 pb-3 sm:pb-4 border-b border-[#F0EFEA]">
                <div className="flex items-center space-x-1.5 text-[10.5px] font-bold text-[#666] uppercase mb-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#163e35]"></span>
                  <span>VOICE STATE PREVIEW</span>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                  {[
                    { idx: 1, label: '1. Ready' },
                    { idx: 2, label: '2. Listening' },
                    { idx: 3, label: '3. Processing' },
                    { idx: 4, label: '4. Speaking' },
                    { idx: 5, label: '5. Guidance' },
                    { idx: 6, label: '6. Permission' },
                  ].map((tab) => (
                    <button
                      key={tab.idx}
                      onClick={() => handlePreviewTabSelect(tab.idx)}
                      className={`px-1.5 sm:px-2 py-1.5 rounded text-[10px] sm:text-[10.5px] font-medium border text-center transition ${
                        activePreviewTab === tab.idx
                          ? 'bg-[#163e35] text-white border-[#163e35] font-semibold shadow-xs'
                          : 'bg-[#FAF9F5] text-[#555] border-[#E0DFD7] hover:bg-[#F2F1EA]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* State A: Listening / Active Waveform (Screen 4 & State 2) */}
              {voiceState === 'listening' ? (
                <div className="flex flex-col items-center justify-center py-4 sm:py-6 space-y-3 sm:space-y-4">
                  {/* Waveform + Mic */}
                  <div className="flex items-center space-x-3 sm:space-x-4">
                    {/* Left Animated Wave Bars */}
                    <div className="flex items-center space-x-1 h-8 sm:h-10">
                      <span className="w-1 h-3 sm:h-4 bg-[#163e35] rounded-full animate-wave-1"></span>
                      <span className="w-1 h-6 sm:h-7 bg-[#163e35] rounded-full animate-wave-2"></span>
                      <span className="w-1 h-2 sm:h-3 bg-[#163e35] rounded-full animate-wave-3"></span>
                      <span className="w-1 h-7 sm:h-8 bg-[#163e35] rounded-full animate-wave-4"></span>
                      <span className="w-1 h-4 sm:h-5 bg-[#163e35] rounded-full animate-wave-5"></span>
                    </div>

                    {/* Central Green Mic Button */}
                    <button
                      onClick={toggleListening}
                      className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#163e35] flex items-center justify-center text-white shadow-lg hover:scale-105 active:scale-95 transition-all group shrink-0"
                      title="Click to pause or finish speaking"
                    >
                      <Mic className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-200" />
                    </button>

                    {/* Right Animated Wave Bars */}
                    <div className="flex items-center space-x-1 h-8 sm:h-10">
                      <span className="w-1 h-5 sm:h-6 bg-[#163e35] rounded-full animate-wave-2"></span>
                      <span className="w-1 h-2 sm:h-3 bg-[#163e35] rounded-full animate-wave-5"></span>
                      <span className="w-1 h-7 sm:h-8 bg-[#163e35] rounded-full animate-wave-1"></span>
                      <span className="w-1 h-4 sm:h-5 bg-[#163e35] rounded-full animate-wave-3"></span>
                      <span className="w-1 h-3 sm:h-4 bg-[#163e35] rounded-full animate-wave-4"></span>
                    </div>
                  </div>

                  {/* Status Indicator & Cancel Link */}
                  <div className="flex items-center space-x-2.5 sm:space-x-3 text-xs sm:text-sm font-medium">
                    <span className="flex items-center space-x-1.5 text-[#163e35] bg-[#EEF7F2] px-2.5 sm:px-3 py-0.5 rounded-full border border-[#D5EADB]">
                      <span className="w-1.5 sm:w-2 h-1.5 sm:h-2 rounded-full bg-emerald-600 animate-ping"></span>
                      <span>Listening...</span>
                    </span>
                    <span className="text-[#CCC]">·</span>
                    <button
                      onClick={cancelVoice}
                      className="text-[#666] hover:text-[#111] underline transition cursor-pointer text-xs"
                    >
                      Cancel
                    </button>
                  </div>

                  {/* Helper Text */}
                  <p className="text-[11px] sm:text-xs text-[#777] text-center max-w-sm pt-0.5">
                    Speak clearly or pause when finished. Continuous voice enabled.
                  </p>
                </div>
              ) : voiceState === 'permission' ? (
                /* Permission Error State */
                <div className="flex flex-col items-center justify-center py-5 sm:py-6 text-center space-y-2.5">
                  <div className="w-11 h-11 rounded-full bg-red-50 text-red-600 flex items-center justify-center border border-red-200">
                    <AlertCircle className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-[#111]">Microphone Access Required</h3>
                  <p className="text-xs text-[#666] max-w-xs">
                    Please allow microphone permissions in your browser, or tap below to run in demo simulation mode.
                  </p>
                  <button
                    onClick={simulateVoiceTurn}
                    className="px-3.5 py-1.5 bg-[#163e35] text-white rounded text-xs font-semibold hover:bg-[#11312a] transition"
                  >
                    Run Demo Audio
                  </button>
                </div>
              ) : (
                /* State B: Ready / Idle Mic (Screen 5, Screen 6 Tab 1) */
                <div className="flex flex-col items-center justify-center py-6 sm:py-8 space-y-2.5 sm:space-y-3">
                  <button
                    onClick={toggleListening}
                    className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#163e35] flex items-center justify-center text-white shadow-md hover:scale-105 active:scale-95 transition-all group"
                  >
                    <Mic className="w-6 h-6 sm:w-7 sm:h-7 text-emerald-200" />
                  </button>

                  <div className="text-center space-y-0.5">
                    <h3 className="text-base sm:text-lg font-bold text-[#111]">
                      How can we help?
                    </h3>
                    <p className="text-xs sm:text-sm text-[#777]">
                      Tap the microphone to start speaking.
                    </p>
                  </div>
                </div>
              )}

            </div>

            {/* Bottom Conversation Box */}
            <div className="bg-white rounded-xl border border-[#E3E2DA] shadow-xs p-4 sm:p-7 space-y-4 sm:space-y-5">
              
              {/* Box Header */}
              <div className="flex items-center justify-between pb-2.5 sm:pb-3 border-b border-[#F0EFEA]">
                <h2 className="text-base sm:text-lg font-bold text-[#111]">
                  Conversation
                </h2>
                {!isInitialEmpty && (
                  <span className="text-xs text-[#888] font-medium">
                    Synchronized
                  </span>
                )}
              </div>

              {/* Empty State (Screen 5) */}
              {isInitialEmpty ? (
                <div className="flex flex-col items-center justify-center py-10 sm:py-12 text-center space-y-2.5">
                  <div className="w-10 h-10 rounded-lg bg-[#FAF9F5] border border-[#DDD] flex items-center justify-center text-[#163e35]">
                    <MessageSquare className="w-5 h-5 text-emerald-700" />
                  </div>
                  <div className="space-y-1 max-w-md">
                    <p className="text-xs sm:text-sm font-semibold text-[#222]">
                      Your spoken conversation will appear here once you begin speaking.
                    </p>
                    <p className="text-[11px] sm:text-xs text-[#777]">
                      Tap the microphone above to ask about citizen schemes, ID updates, or documentation.
                    </p>
                  </div>
                </div>
              ) : (
                /* Populated Conversation (Screens 4 & 6) */
                <div className="space-y-3 sm:space-y-4">
                  {messages.map((msg) => (
                    <div 
                      key={msg.id}
                      className={`p-3.5 sm:p-4 rounded-xl border transition-all ${
                        msg.sender === 'citizen'
                          ? 'bg-[#FAF9F6] border-[#E8E7E0]'
                          : 'bg-white border-[#E0DFD7] shadow-2xs'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5 sm:mb-2">
                        <div className="flex items-center space-x-2">
                          {msg.sender === 'assistant' ? (
                            <>
                              <div className="w-5 h-5 rounded-md bg-[#163e35] flex items-center justify-center text-white shrink-0">
                                <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                              </div>
                              <span className="text-xs font-bold text-[#111]">
                                HaqCheck Assistant
                              </span>
                            </>
                          ) : (
                            <span className="text-[10.5px] sm:text-[11px] font-extrabold tracking-wider text-[#666] uppercase">
                              CITIZEN
                            </span>
                          )}
                        </div>

                        <div className="flex items-center space-x-2">
                          {msg.sender === 'assistant' ? (
                            <button
                              onClick={() => replayAudio(msg.text)}
                              className="inline-flex items-center space-x-1 text-[10.5px] sm:text-[11px] text-[#555] hover:text-[#163e35] transition"
                              title="Replay this voice guidance aloud"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                              <span>Replay voice audio</span>
                            </button>
                          ) : (
                            <span className="text-[10px] sm:text-[11px] text-[#888]">
                              {msg.time}
                            </span>
                          )}
                        </div>
                      </div>

                      <p className={`text-xs sm:text-sm leading-relaxed ${
                        msg.sender === 'citizen' ? 'text-[#222] font-medium' : 'text-[#333]'
                      }`}>
                        {msg.text}
                      </p>
                    </div>
                  ))}
                </div>
              )}

            </div>

          </div>

          {/* RIGHT COLUMN: Your Guidance Box */}
          <div className="lg:col-span-5 bg-white rounded-xl border border-[#E3E2DA] shadow-xs p-5 sm:p-7 space-y-5 sm:space-y-6">
            
            {/* Header */}
            <h2 className="text-base sm:text-xl font-bold text-[#111] pb-2 border-b border-[#F0EFEA]">
              Your Guidance
            </h2>

            {/* Empty Guidance State (Screen 5) */}
            {isInitialEmpty || (!hasGuidance && initialScreenMode === 'voice-initial') ? (
              <div className="flex flex-col items-center justify-center py-12 sm:py-16 text-center space-y-2.5">
                <div className="w-10 h-10 rounded-lg bg-[#FAF9F5] border border-[#DDD] flex items-center justify-center text-[#163e35]">
                  <FileText className="w-5 h-5 text-emerald-700" />
                </div>
                <div className="space-y-1 max-w-xs">
                  <p className="text-xs sm:text-sm font-semibold text-[#222]">
                    Service guidance, verified steps, and required documents will generate as you speak with HaqCheck.
                  </p>
                  <p className="text-[11px] sm:text-xs text-[#777]">
                    Guidance is verified directly against official government portals.
                  </p>
                </div>
              </div>
            ) : (
              /* Populated Guidance State (Screens 4 & 6) */
              <div className="space-y-4 sm:space-y-6">
                
                {/* Service Badge Header */}
                <div className="flex items-start space-x-3 pb-2.5 sm:pb-3 border-b border-[#F0EFEA]">
                  <div className="w-9 h-9 rounded-lg bg-[#163e35] flex items-center justify-center text-white shrink-0 mt-0.5">
                    <CreditCard className="w-5 h-5 text-emerald-300" />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-[#111] leading-tight">
                      Aadhaar Address Update
                    </h3>
                    <p className="text-xs text-[#777]">
                      UIDAI Official Procedure
                    </p>
                  </div>
                </div>

                {/* Required Documents Section */}
                <div className="space-y-2.5 sm:space-y-3">
                  <div className="flex items-center space-x-2 text-xs font-bold text-[#222]">
                    <FileText className="w-4 h-4 text-[#555]" />
                    <span>Required Documents</span>
                  </div>

                  <div className="space-y-2 text-xs">
                    {/* Item 1 - Highlighted match in green banner */}
                    <div className="flex items-start space-x-2.5 p-2.5 bg-[#EEF7F2] border border-[#D3E8DC] rounded-lg text-[#163e35]">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold">Electricity Bill:</span> Not older than 3 months, in citizen's name.
                      </div>
                    </div>

                    {/* Item 2 */}
                    <div className="flex items-start space-x-2.5 px-2.5 py-1 text-[#444]">
                      <span className="w-3.5 h-3.5 rounded-full border border-[#999] flex items-center justify-center text-[9px] shrink-0 mt-0.5">○</span>
                      <span>12-digit Aadhaar Number.</span>
                    </div>

                    {/* Item 3 */}
                    <div className="flex items-start space-x-2.5 px-2.5 py-1 text-[#444]">
                      <span className="w-3.5 h-3.5 rounded-full border border-[#999] flex items-center justify-center text-[9px] shrink-0 mt-0.5">○</span>
                      <span>Mobile number linked with Aadhaar (for OTP verification).</span>
                    </div>
                  </div>
                </div>

                {/* Application Process Section */}
                <div className="space-y-2.5 sm:space-y-3">
                  <div className="flex items-center space-x-2 text-xs font-bold text-[#222]">
                    <ListOrdered className="w-4 h-4 text-[#555]" />
                    <span>Application Process</span>
                  </div>

                  <div className="space-y-2 text-xs text-[#444]">
                    <div className="flex items-start space-x-2.5">
                      <span className="font-bold text-[#111] w-3">1</span>
                      <span>Visit official myAadhaar portal (myaadhaar.uidai.gov.in)</span>
                    </div>
                    <div className="flex items-start space-x-2.5">
                      <span className="font-bold text-[#111] w-3">2</span>
                      <span>Authenticate via OTP sent to registered mobile number</span>
                    </div>
                    <div className="flex items-start space-x-2.5">
                      <span className="font-bold text-[#111] w-3">3</span>
                      <span>Upload self-attested electricity bill scan (PDF/JPEG)</span>
                    </div>
                    <div className="flex items-start space-x-2.5">
                      <span className="font-bold text-[#111] w-3">4</span>
                      <span>Receive Service Request Number (SRN) for tracking</span>
                    </div>
                  </div>
                </div>

                {/* Applicable Fees Section */}
                <div className="space-y-1.5 sm:space-y-2">
                  <div className="flex items-center space-x-1.5 text-xs font-bold text-[#222]">
                    <IndianRupee className="w-3.5 h-3.5 text-[#555]" />
                    <span>Applicable Fees</span>
                  </div>
                  
                  <div className="p-2.5 sm:p-3 bg-[#FAF9F5] border border-[#E5E4DD] rounded-lg text-xs font-medium text-[#222]">
                    <span className="font-bold text-[#111]">₹50</span> online update charge via UIDAI portal.
                  </div>
                </div>

                {/* Official Source Link */}
                <div className="space-y-1.5">
                  <div className="flex items-center space-x-1.5 text-xs font-bold text-[#222]">
                    <ExternalLink className="w-3.5 h-3.5 text-[#555]" />
                    <span>Official Source</span>
                  </div>
                  <a
                    href="https://myaadhaar.uidai.gov.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-[#163e35] hover:underline flex items-center space-x-1 font-medium"
                  >
                    <span>myaadhaar.uidai.gov.in</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                {/* CTA Button -> Takes user directly to Screen 3 */}
                <div className="pt-2">
                  <button
                    onClick={() => onNavigate('guidance')}
                    className="w-full py-3 sm:py-3.5 px-4 bg-[#163e35] text-white rounded-lg font-medium text-xs sm:text-sm flex items-center justify-center space-x-2 hover:bg-[#11312a] transition-all shadow-sm active:scale-[0.99]"
                  >
                    <span>View Complete Guidance</span>
                    <span>→</span>
                  </button>
                </div>

              </div>
            )}

          </div>

        </div>

      </main>

    </div>
  );
};
