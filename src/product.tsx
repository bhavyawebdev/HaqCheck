import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  AudioLines,
  Check,
  FileCheck2,
  ExternalLink,
  ShieldCheck,
  Search,
  CreditCard,
  Award,
  FileText,
  Users,
  Zap,
  Printer,
  Info,
  RotateCcw,
  Volume2,
  Send,
  Languages,
  Keyboard
} from 'lucide-react';
import { SERVICES } from './data/servicesData';
import { ServiceItem } from './types';
import { createVoiceSession, VoiceSession } from './lib/voiceSession';
import {
  SupportedLanguage,
  LANGUAGE_CODES,
  detectQueryLanguage,
  buildLocalizedAnswer,
  getLocalizedSuggestions,
  getBestVoice,
  prepareUtteranceText,
  chunkSpeechText,
  gujaratiToDevanagari,
  LOCALIZED_SERVICES,
  MULTILINGUAL_SERVICE_TERMS
} from './lib/multilingualAssistant';
import {
  ConversationState,
  createInitialConversationState,
  processConversationTurn
} from './lib/conversationStateMachine';

const icons = { aadhaar: CreditCard, ncl: Award, birth: FileText, ration: Users, electricity: Zap };
const categories = { aadhaar: 'Identity', ncl: 'Certificates', birth: 'Certificates', ration: 'Household', electricity: 'Household' };
const guideUrl = (s: ServiceItem) => '/guidance?service=' + s.id;

export function Home() {
  return (
    <>
      <section className="wrap hero">
        <div className="hero-copy">
          <span className="eyebrow"><span className="rule" />Civic services, made clearer</span>
          <h1>Your rights.<br />Your voice.<br /><em>Your next step.</em></h1>
          <p className="lead">Government paperwork shouldn’t leave you guessing. Find the documents, official portals, and next steps for the service you need.</p>
          <div className="actions">
            <a className="button primary" href="/assistant"><Mic size={18} />Ask HaqCheck</a>
            <a className="button secondary" href="/services">Find a service</a>
          </div>
          <p className="language-note"><Languages size={18} />Voice input in English, हिन्दी & ગુજરાતી</p>
        </div>
        <div className="hero-preview">
          <div className="preview-header">
            <span className="round-icon"><AudioLines size={26} /></span>
            <span>Less confusion.<br /><strong>More confidence.</strong></span>
            <span className="tag">A simpler start</span>
          </div>
          <span className="eyebrow">Explore a service guide</span>
          <h2>Aadhaar address update</h2>
          <p>Moving home? Get your paperwork ready before you apply.</p>
          <div className="preview-checks">
            {['Prepare your documents', 'Understand the application steps', 'Continue on the official portal'].map((t, i) => (
              <div key={t}>
                <Check size={19} />
                <span>{t}</span>
                <small>0{i + 1}</small>
              </div>
            ))}
          </div>
          <a className="button primary full" href={'/assistant?service=' + SERVICES[0].id}><Mic size={18} />Start voice guidance</a>
          <p className="preview-note"><ShieldCheck size={15} />No identity documents to upload here • <a href={guideUrl(SERVICES[0])} style={{ color: 'inherit', textDecoration: 'underline' }}>General reference guide</a></p>
        </div>
      </section>

      <section className="home-services">
        <div className="wrap">
          <div className="section-heading">
            <div>
              <span className="eyebrow">One place to get started</span>
              <h2>Everyday services.<br />Clearer answers.</h2>
            </div>
            <p>From an address change to a new certificate, start with the information that matters.</p>
          </div>
          <div className="teasers">
            {[SERVICES[0], SERVICES[2], SERVICES[3]].map(s => {
              const Icon = icons[s.iconType];
              return (
                <a className="teaser" key={s.id} href={'/assistant?service=' + s.id}>
                  <Icon size={28} />
                  <span className="eyebrow">{categories[s.iconType]}</span>
                  <h3>{s.title}</h3>
                  <span className="text-link">Start voice guidance</span>
                </a>
              );
            })}
          </div>
          <a className="button secondary" href="/services">Explore all 5 services</a>
        </div>
      </section>

      <section id="how-it-works" className="how">
        <div className="wrap">
          <span className="eyebrow">From a question to a plan</span>
          <h2>A little guidance.<br /><em>A lot less guesswork.</em></h2>
          <div className="steps">
            {[
              { icon: Mic, title: 'Tell us what you need', text: 'Choose a service or ask your question with your voice. A keyboard option is there when you need it.' },
              { icon: FileCheck2, title: 'Get your paperwork ready', text: 'Work through a service-specific checklist and understand the steps before you apply.' },
              { icon: ExternalLink, title: 'Take the next step', text: 'Visit the official portal to confirm requirements and complete your application.' }
            ].map((s, i) => (
              <article key={s.title}>
                <div><s.icon size={26} /><small>0{i + 1}</small></div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export function Directory() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All services');

  const list = SERVICES.filter(s =>
    (category === 'All services' || categories[s.iconType] === category) &&
    (s.title + ' ' + s.description).toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="wrap page">
      <div className="breadcrumbs"><a href="/">Home</a><span>/</span>Services</div>
      <div className="page-title">
        <span className="eyebrow">The service directory</span>
        <h1>What can we help<br />you with?</h1>
        <p>Find a starting point for your government paperwork.</p>
      </div>
      <div className="directory-tools">
        <label className="search">
          <Search size={20} />
          <span className="sr-only">Search services</span>
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search Aadhaar, certificates, bills…" />
        </label>
        <div className="filters">
          {['All services', 'Identity', 'Certificates', 'Household'].map(c => (
            <button aria-pressed={c === category} onClick={() => setCategory(c)} key={c}>{c}</button>
          ))}
        </div>
      </div>
      <p className="result-count" role="status">{list.length} {list.length === 1 ? 'service' : 'services'} available</p>
      <div className="service-grid">
        {list.map(s => {
          const Icon = icons[s.iconType];
          return (
            <article className="service-card" key={s.id}>
              <div className="card-top">
                <span className="icon-tile"><Icon size={24} /></span>
                <span className="tag">{categories[s.iconType]}</span>
              </div>
              <h2>{s.title}</h2>
              <p>{s.description}</p>
              <span className="metadata">{s.requiredDocuments.length} checklist items · Official portal link</span>
              <a className="text-link" href={'/assistant?service=' + s.id}>
                Start voice guidance
              </a>
            </article>
          );
        })}
      </div>
      {!list.length && (
        <div className="empty">
          <Search size={30} />
          <h2>No matching services</h2>
          <p>Try a different word or browse the full directory.</p>
          <button className="button secondary" onClick={() => { setQuery(''); setCategory('All services'); }}>Clear filters</button>
        </div>
      )}
      <div className="help-band">
        <div>
          <Mic size={27} />
          <div>
            <h2>Prefer to talk it through?</h2>
            <p>Ask about documents, steps, or where to apply.</p>
          </div>
        </div>
        <a className="button primary" href="/assistant">Open the assistant</a>
      </div>
    </div>
  );
}

export function Guide({ service, embedded = false }: { service: ServiceItem; embedded?: boolean }) {
  // Load personalized documents from voice conversation if available
  const [personalizedState, setPersonalizedState] = useState<{ docs: any[]; nextSteps: string[] } | null>(() => {
    try {
      const raw = sessionStorage.getItem('personalized:' + service.id);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const activeDocList = personalizedState?.docs && personalizedState.docs.length > 0
    ? personalizedState.docs
    : service.requiredDocuments.map((d, i) => ({
        id: `${service.id}-${i}`,
        name: d.name,
        details: d.details,
        status: 'unconfirmed'
      }));

  const [checked, setChecked] = useState<number[]>(() => {
    try {
      const v = JSON.parse(sessionStorage.getItem('checklist:' + service.id) || '[]');
      return Array.isArray(v) ? v.filter(n => Number.isInteger(n) && n >= 0 && n < activeDocList.length) : [];
    } catch {
      return [];
    }
  });

  // Re-sync checklist when switching services
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('personalized:' + service.id);
      const pers = raw ? JSON.parse(raw) : null;
      setPersonalizedState(pers);

      const count = pers?.docs?.length || service.requiredDocuments.length;
      const v = JSON.parse(sessionStorage.getItem('checklist:' + service.id) || '[]');
      setChecked(Array.isArray(v) ? v.filter(n => Number.isInteger(n) && n >= 0 && n < count) : []);
    } catch {
      setChecked([]);
    }
  }, [service.id, service.requiredDocuments.length]);

  const toggle = (i: number) => {
    const next = checked.includes(i) ? checked.filter(n => n !== i) : [...checked, i];
    setChecked(next);
    try {
      sessionStorage.setItem('checklist:' + service.id, JSON.stringify(next));
    } catch {}
  };

  const Heading = embedded ? 'h2' : 'h1';

  return (
    <div className="guide">
      {!embedded && (
        <div className="breadcrumbs">
          <a href="/">Home</a><span>/</span><a href="/services">Services</a><span>/</span>Your guide
        </div>
      )}
      <div className="guide-title">
        <div className="page-title">
          <span className="eyebrow">Your service guide</span>
          <Heading>{service.title}</Heading>
          <p>{service.description}</p>
        </div>
        <button className="button secondary print-button" onClick={() => window.print()}>
          <Printer size={17} />Print guide
        </button>
      </div>

      <div className="guide-grid">
        <div>
          <section className="panel">
            <div className="panel-title">
              <span className="icon-tile"><FileCheck2 size={24} /></span>
              <div>
                <span className="tag" style={{ marginBottom: '6px', display: 'inline-block' }}>
                  {personalizedState?.docs ? 'Personalised Guidance (From Voice)' : 'Official General Reference'}
                </span>
                <h2>
                  {personalizedState?.docs
                    ? 'Personalised document checklist'
                    : 'Official reference checklist'}
                </h2>
                <p>
                  {personalizedState?.docs
                    ? 'Tailored based on your voice conversation with HaqCheck. Check off verified documents.'
                    : 'Standard requirements from designated government authorities. Speak with the assistant to generate a personalised checklist.'}
                </p>
              </div>
            </div>
            <div className="progress-label">
              <span>{checked.length} of {activeDocList.length} ready</span>
              <span>{Math.round((checked.length / activeDocList.length) * 100)}%</span>
            </div>
            <progress aria-label="Document preparation" value={checked.length} max={activeDocList.length} />
            {activeDocList.map((d: any, i: number) => (
              <label className="document-row" key={d.id || d.name}>
                <input type="checkbox" checked={checked.includes(i)} onChange={() => toggle(i)} />
                <span>
                  <strong>
                    {d.name}
                    {d.status === 'available' && <span style={{ marginLeft: '8px', fontSize: '11px', color: '#184d3b', fontWeight: 600 }}>[Available]</span>}
                    {d.status === 'missing' && <span style={{ marginLeft: '8px', fontSize: '11px', color: '#c0392b', fontWeight: 600 }}>[Required to Obtain]</span>}
                    {d.status === 'conditional' && <span style={{ marginLeft: '8px', fontSize: '11px', color: '#b7791f', fontWeight: 600 }}>[Conditional Proof]</span>}
                  </strong>
                  <span>{d.details}</span>
                </span>
              </label>
            ))}
            {checked.length === activeDocList.length && (
              <p className="complete" role="status">
                <Check size={18} />Checklist complete. Confirm requirements on the official portal.
              </p>
            )}
          </section>

          <section className="panel">
            <h2>Your application, step by step</h2>
            <ol className="process">
              {(personalizedState?.nextSteps && personalizedState.nextSteps.length > 0
                ? personalizedState.nextSteps.map((desc: string, i: number) => ({ title: `Step ${i + 1}`, description: desc }))
                : service.applicationProcess
              ).map((s: any, i: number) => (
                <li key={i}>
                  <span>{i + 1}</span>
                  <div>
                    <h3>{s.title || 'Keep your reference number'}</h3>
                    <p>{s.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside>
          <div className="portal">
            <span className="eyebrow">Your next destination</span>
            <h2>Apply through the<br />official portal.</h2>
            <p>{service.subtitle}</p>
            <a className="button primary full" href={service.portalUrl} target="_blank" rel="noopener noreferrer">
              <ExternalLink size={17} />Visit official portal
            </a>
            <small>{service.portalDomain}</small>
            <div className="fees">
              <h3>Application fees</h3>
              <p>{service.fees || 'Confirm the current fee on the official portal before paying.'}</p>
            </div>
          </div>
          <div className="notice">
            <Info size={19} />
            <p>This is a preparation guide. Requirements vary by location and application type. Confirm them with the official authority.</p>
          </div>
          {!embedded && (
            <a className="button secondary full" href={'/assistant?service=' + service.id}>
              <Mic size={18} />Ask about this service
            </a>
          )}
        </aside>
      </div>
    </div>
  );
}

export function Assistant({ service }: { service: ServiceItem }) {
  const [active, setActive] = useState(service);
  const [language, setLanguage] = useState<SupportedLanguage>('English');
  const [messages, setMessages] = useState<{ role: string; text: string; lang?: string }[]>([]);
  const [input, setInput] = useState('');
  const [transcript, setTranscript] = useState('');
  const [status, setStatus] = useState('Ready when you are');
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [supported, setSupported] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [showKeyboard, setShowKeyboard] = useState(false);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [conversationState, setConversationState] = useState<ConversationState>(() =>
    createInitialConversationState(service.id, 'English')
  );

  const session = useRef<VoiceSession | null>(null);
  const replyRef = useRef<(t: string, fromVoice?: boolean) => void>(() => {});
  const guideRef = useRef<HTMLDivElement>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const greetedRef = useRef(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const cancelledRef = useRef(false);
  const speakTimeoutRef = useRef<any>(null);
  const restartTimeoutRef = useRef<any>(null);

  // Auto-scroll to bottom of chat when new message arrives or transcript updates
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, transcript]);

  // Sync active service if prop changes
  useEffect(() => {
    setActive(service);
    setConversationState(createInitialConversationState(service.id, language));
  }, [service.id]);

  // Load available system voices for Hindi, Gujarati, and English
  useEffect(() => {
    const loadVoices = () => {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        setAvailableVoices(window.speechSynthesis.getVoices());
      }
    };
    loadVoices();
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
    return () => {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, []);

  const speechSessionIdRef = useRef<number>(0);

  const clearAllTimers = () => {
    if (speakTimeoutRef.current) {
      clearTimeout(speakTimeoutRef.current);
      speakTimeoutRef.current = null;
    }
    if (restartTimeoutRef.current) {
      clearTimeout(restartTimeoutRef.current);
      restartTimeoutRef.current = null;
    }
  };

  const stopSpeech = () => {
    speechSessionIdRef.current++;
    clearAllTimers();
    try {
      window.speechSynthesis?.cancel();
    } catch {}
    utteranceRef.current = null;
    (window as any).__haqcheckUtterance = null;
    setSpeaking(false);
  };

  const stop = () => {
    cancelledRef.current = true;
    stopSpeech();
    session.current?.cancel();
    session.current = null;
    setListening(false);
  };

  useEffect(() => {
    setSupported(!!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition));
    return () => {
      session.current?.cancel();
      window.speechSynthesis?.cancel();
      utteranceRef.current = null;
    };
  }, []);

  useEffect(() => {
    stop();
    setTranscript('');
    setStatus(
      language === 'Hindi'
        ? 'तैयार हैं, अपना सवाल पूछें'
        : language === 'Gujarati'
        ? 'તૈયાર છીએ, તમારો પ્રશ્ન પૂછો'
        : 'Ready when you are'
    );
  }, [language]);

  useEffect(() => {
    if (showGuide) {
      guideRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
  }, [showGuide]);

  const read = (text: string, forcedLangCode?: string, onDone?: () => void) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      setStatus(
        language === 'Hindi'
          ? 'इस ब्राउज़र में ऑडियो उपलब्ध नहीं है।'
          : language === 'Gujarati'
          ? 'આ બ્રાઉઝરમાં ઑડિયો ઉપલબ્ધ નથી.'
          : 'Audio playback is unavailable in this browser.'
      );
      onDone?.();
      return;
    }

    // Advance session ID to immediately supersede/cancel any previous playback sequence
    speechSessionIdRef.current++;
    const mySpeechSessionId = speechSessionIdRef.current;

    try {
      window.speechSynthesis.cancel();
      window.speechSynthesis.resume();
    } catch {}

    const targetLangCode = forcedLangCode || LANGUAGE_CODES[language] || 'en-IN';
    const targetLang: SupportedLanguage = targetLangCode.startsWith('hi')
      ? 'Hindi'
      : targetLangCode.startsWith('gu')
      ? 'Gujarati'
      : 'English';

    const cleanText = prepareUtteranceText(text, targetLang);
    const chunks = chunkSpeechText(cleanText, 160);

    // Match best native voice (Hindi, Gujarati, or Indian English)
    const voices = window.speechSynthesis.getVoices();
    const voiceList = voices && voices.length ? voices : availableVoices;
    const matchedVoice = getBestVoice(voiceList, targetLangCode);

    let chunkIndex = 0;

    const playNextChunk = () => {
      // If speech was interrupted, cancelled, or superseded by a newer session:
      if (speechSessionIdRef.current !== mySpeechSessionId || cancelledRef.current) {
        return; // DEAD STOP
      }
      if (chunkIndex >= chunks.length) {
        setSpeaking(false);
        utteranceRef.current = null;
        (window as any).__haqcheckUtterance = null;
        setStatus(
          language === 'Hindi'
            ? 'तैयार हैं, अपना सवाल पूछें'
            : language === 'Gujarati'
            ? 'તૈયાર છીએ, તમારો પ્રશ્ન પૂછો'
            : 'Ready when you are'
        );
        onDone?.();
        return;
      }

      const currentChunk = chunks[chunkIndex];
      chunkIndex++;

      let textToSpeak = currentChunk;
      let voiceLangCode = targetLangCode;

      // Intelligent phonetic fallback:
      // If speaking Gujarati, but only a Hindi voice is available on this OS (common in Chrome/Windows/Android):
      if (targetLangCode.startsWith('gu')) {
        const isNativeGujaratiVoice = matchedVoice && (
          matchedVoice.lang.toLowerCase().startsWith('gu') ||
          /gujarati|dhwani|niranjan/i.test(matchedVoice.name)
        );
        if (!isNativeGujaratiVoice) {
          // Transliterate Gujarati Unicode to Devanagari script so Hindi voice pronounces it clearly
          textToSpeak = gujaratiToDevanagari(currentChunk);
          voiceLangCode = 'hi-IN';
        }
      }

      const u = new SpeechSynthesisUtterance(textToSpeak);
      u.lang = voiceLangCode;
      u.rate = 0.95; // Natural conversational tempo
      u.pitch = 1.0;

      if (matchedVoice) {
        u.voice = matchedVoice;
      }

      utteranceRef.current = u;
      (window as any).__haqcheckUtterance = u; // Prevent GC in Chrome/Edge

      u.onstart = () => {
        if (speechSessionIdRef.current !== mySpeechSessionId) return;
        setSpeaking(true);
        setStatus(
          targetLangCode.startsWith('hi')
            ? 'उत्तर पढ़कर सुनाया जा रहा है (हिन्दी)…'
            : targetLangCode.startsWith('gu')
            ? 'જવાબ વાંચી રહ્યા છીએ (ગુજરાતી)…'
            : 'Speaking aloud…'
        );
      };

      u.onend = () => {
        if (speechSessionIdRef.current === mySpeechSessionId && !cancelledRef.current) {
          playNextChunk();
        }
      };

      u.onerror = (err: any) => {
        console.warn('SpeechSynthesis chunk notice:', err);
        if (speechSessionIdRef.current === mySpeechSessionId && !cancelledRef.current) {
          if (err?.error !== 'canceled' && err?.error !== 'interrupted' && chunkIndex < chunks.length) {
            playNextChunk();
          } else {
            setSpeaking(false);
            utteranceRef.current = null;
            (window as any).__haqcheckUtterance = null;
            if (err?.error !== 'canceled' && err?.error !== 'interrupted') {
              onDone?.();
            }
          }
        }
      };

      try {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
        window.speechSynthesis.speak(u);
      } catch (err) {
        console.error('Speech speak error:', err);
        if (speechSessionIdRef.current === mySpeechSessionId && !cancelledRef.current && chunkIndex < chunks.length) {
          playNextChunk();
        } else {
          onDone?.();
        }
      }
    };

    speakTimeoutRef.current = setTimeout(() => {
      if (speechSessionIdRef.current !== mySpeechSessionId || cancelledRef.current) return;
      playNextChunk();
    }, 50);
  };

  const respond = (raw: string, fromVoice = true) => {
    const text = raw.trim();
    if (!text) return;

    cancelledRef.current = false;
    clearAllTimers();
    stopSpeech(); // Instantly stops and invalidates any ongoing speech chunks

    // Auto-detect language from spoken or typed input (Hindi, Gujarati, English, Hinglish, Gujlish)
    const queryLang = detectQueryLanguage(text, language);
    if (queryLang !== language) {
      setLanguage(queryLang);
    }

    // Process turn with deterministic conversation state machine
    const turnResult = processConversationTurn(conversationState, text, active, queryLang);
    setConversationState(turnResult.nextState);

    // Sync active service if state machine switched services
    const currentActiveService = SERVICES.find(s => s.id === turnResult.nextState.serviceId) || active;
    if (currentActiveService.id !== active.id) {
      setActive(currentActiveService);
      const url = new URL(window.location.href);
      url.searchParams.set('service', currentActiveService.id);
      window.history.replaceState(null, '', url.toString());
    }

    // If personalized documents were generated, persist them to sessionStorage for Guide component
    if (turnResult.nextState.personalizedDocuments.length > 0) {
      try {
        sessionStorage.setItem(
          'personalized:' + currentActiveService.id,
          JSON.stringify({
            docs: turnResult.nextState.personalizedDocuments,
            nextSteps: turnResult.nextState.nextSteps
          })
        );
      } catch {}
      setShowGuide(true);
    }

    const answer = turnResult.replyText;
    const targetLangCode = LANGUAGE_CODES[queryLang] || 'en-IN';

    setMessages(m => [
      ...m,
      { role: 'user', text },
      { role: 'assistant', text: answer, lang: targetLangCode }
    ]);
    setInput('');
    setTranscript('');
    setStatus(
      queryLang === 'Hindi'
        ? 'मार्गदर्शन तैयार है'
        : queryLang === 'Gujarati'
        ? 'માર્ગદર્શન તૈયાર છે'
        : 'Your guidance is ready'
    );

    // VOICE-FIRST: The assistant speaks every answer out loud!
    speakTimeoutRef.current = setTimeout(() => {
      if (cancelledRef.current) return;
      read(answer, targetLangCode, () => {
        // Continuous conversational loop: auto-open microphone after answering if fromVoice and not cancelled
        if (supported && fromVoice && !cancelledRef.current) {
          restartTimeoutRef.current = setTimeout(() => {
            if (!session.current && !speaking && !cancelledRef.current) {
              start();
            }
          }, 350);
        }
      });
    }, 120);
  };

  replyRef.current = respond;

  const start = () => {
    // 1. If currently speaking: interrupt speech immediately and start listening for user input
    if (speaking) {
      stopSpeech();
      if (session.current) {
        session.current.cancel();
        session.current = null;
      }
    } else if (session.current) {
      // 2. If already listening and user clicked the mic: cancel/stop listening
      session.current.cancel();
      session.current = null;
      setListening(false);
      setStatus(
        language === 'Hindi'
          ? 'तैयार हैं, अपना सवाल पूछें'
          : language === 'Gujarati'
          ? 'તૈયાર છીએ, તમારો પ્રશ્ન પૂછો'
          : 'Ready when you are'
      );
      return;
    }

    // 3. Start microphone recording cleanly
    cancelledRef.current = false;
    clearAllTimers();
    stopSpeech();

    const Speech = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!Speech) {
      setStatus('Voice input is unavailable here. Use the keyboard below.');
      return;
    }

    try {
      window.speechSynthesis?.cancel();
    } catch {}
    setSpeaking(false);
    setTranscript('');
    setListening(true);
    setStatus(
      language === 'Hindi'
        ? 'माइक्रोफ़ोन चालू है… बोलिए'
        : language === 'Gujarati'
        ? 'માઇક્રોફોન ચાલુ છે… બોલો'
        : 'Microphone on — speak your question…'
    );

    let ended = false;
    const next = createVoiceSession({
      createRecognition: () => new Speech(),
      language: LANGUAGE_CODES[language] || 'en-IN',
      onTranscript: setTranscript,
      onStatus: setStatus,
      onClose: () => {
        ended = true;
        session.current = null;
        setListening(false);
      },
      onSubmit: t => {
        if (!cancelledRef.current) {
          replyRef.current(t, true);
        }
      }
    });
    session.current = ended ? null : next;
  };

  const handleSelectService = (id: string) => {
    const s = SERVICES.find(item => item.id === id);
    if (s) {
      stop();
      setActive(s);
      setShowGuide(false);
      const url = new URL(window.location.href);
      url.searchParams.set('service', s.id);
      window.history.replaceState(null, '', url.toString());

      const initialTurn = processConversationTurn(createInitialConversationState(s.id, language), '', s, language);
      setConversationState(initialTurn.nextState);

      // Speak service switch confirmation and opening question aloud
      const switchMsg =
        language === 'Hindi'
          ? `${LOCALIZED_SERVICES.Hindi[s.id]?.title || s.title} चुना गया। ${initialTurn.replyText}`
          : language === 'Gujarati'
          ? `${LOCALIZED_SERVICES.Gujarati[s.id]?.title || s.title} પસંદ કર્યું. ${initialTurn.replyText}`
          : `Switched to ${s.title}. ${initialTurn.replyText}`;

      setMessages(m => [...m, { role: 'assistant', text: switchMsg, lang: LANGUAGE_CODES[language] }]);
      read(switchMsg, LANGUAGE_CODES[language]);
    }
  };

  const handleLanguageChange = (newLang: SupportedLanguage) => {
    stop();
    setLanguage(newLang);
    setConversationState(prev => ({ ...prev, language: newLang }));
    const welcomeByLang: Record<SupportedLanguage, string> = {
      English: 'Switched to English. How may I help you?',
      Hindi: 'हिन्दी चुनी गई। मैं आपकी क्या सहायता कर सकता हूँ?',
      Gujarati: 'ગુજરાતી પસંદ કરી. હું તમને કેવી રીતે મદદ કરી શકું?'
    };
    const msg = welcomeByLang[newLang];
    setMessages(m => [...m, { role: 'assistant', text: msg, lang: LANGUAGE_CODES[newLang] }]);
    read(msg, LANGUAGE_CODES[newLang]);
  };

  // Welcome greeting on arrival without unconsented mic auto-start
  useEffect(() => {
    if (!greetedRef.current) {
      greetedRef.current = true;
      const welcomeMsg = 'Hi sir, how may I help you? Tap the microphone to speak.';
      setMessages([
        { role: 'assistant', text: welcomeMsg, lang: 'en-IN' }
      ]);
      const timer = setTimeout(() => {
        if (!cancelledRef.current) {
          read(welcomeMsg, 'en-IN');
        }
      }, 400);
      return () => {
        clearTimeout(timer);
        stop();
      };
    }
  }, []);

  const activeLocalized = LOCALIZED_SERVICES[language]?.[active.id] || LOCALIZED_SERVICES.English[active.id];

  return (
    <div className="wrap page assistant">
      <div className="breadcrumbs"><a href="/">Home</a><span>/</span>Assistant</div>
      <div className="guide-title">
        <div className="page-title">
          <span className="eyebrow">
            {language === 'Hindi' ? 'पूछने का स्थान' : language === 'Gujarati' ? 'પૂછવા માટેનું સ્થળ' : 'A place to ask'}
          </span>
          <h1>
            {language === 'Hindi' ? 'आइये इसे आसान बनाएं।' : language === 'Gujarati' ? 'ચાલો તેને સરળ બનાવીએ.' : 'Let’s make it clearer.'}
          </h1>
          <p>
            {language === 'Hindi'
              ? 'माइक्रोफ़ोन दबाएं। अपना सवाल पूछें। हम आगे मार्गदर्शन करेंगे।'
              : language === 'Gujarati'
              ? 'માઇક્રોફોન દબાવો. તમારો પ્રશ્ન પૂછો. અમે માર્ગદર્શન આપીશું.'
              : 'Tap the microphone. Ask your question. We’ll take it from there.'}
          </p>
        </div>
        <button
          className="button secondary"
          onClick={() => {
            stop();
            setMessages([]);
            setInput('');
            setTranscript('');
            setShowGuide(false);
            setConversationState(createInitialConversationState(active.id, language));
            try {
              sessionStorage.removeItem('personalized:' + active.id);
            } catch {}
            setStatus(
              language === 'Hindi'
                ? 'तैयार हैं, अपना सवाल पूछें'
                : language === 'Gujarati'
                ? 'તૈયાર છીએ, તમારો પ્રશ્ન પૂછો'
                : 'Ready when you are'
            );
          }}
        >
          <RotateCcw size={16} />
          {language === 'Hindi' ? 'फिर से शुरू करें' : language === 'Gujarati' ? 'ફરી શરૂ કરો' : 'Start over'}
        </button>
      </div>

      <div className="assistant-grid">
        <section className="conversation">
          {/* Top Header with Language Switching */}
          <div className="conversation-header">
            <span className="lang-header-title">
              <Languages size={16} />
              {language === 'Hindi' ? 'भाषा चुनें' : language === 'Gujarati' ? 'ભાષા પસંદ કરો' : 'Language'}
            </span>
            <div className="lang-pills">
              <button
                type="button"
                className={'lang-pill ' + (language === 'Hindi' ? 'active' : '')}
                onClick={() => handleLanguageChange('Hindi')}
              >
                🇮🇳 हिन्दी
              </button>
              <button
                type="button"
                className={'lang-pill ' + (language === 'Gujarati' ? 'active' : '')}
                onClick={() => handleLanguageChange('Gujarati')}
              >
                🇮🇳 ગુજરાતી
              </button>
              <button
                type="button"
                className={'lang-pill ' + (language === 'English' ? 'active' : '')}
                onClick={() => handleLanguageChange('English')}
              >
                🇬🇧 English
              </button>
            </div>
          </div>

          {/* Conversation Chat History */}
          <div className="messages" role="log" aria-live="polite">
            {messages.length ? (
              messages.map((m, i) => (
                <article className={'message ' + m.role} key={i}>
                  <span>{m.role === 'user' ? (language === 'Hindi' ? 'आप' : language === 'Gujarati' ? 'તમે' : 'You') : 'HaqCheck'}</span>
                  <p>{m.text}</p>
                  {m.role === 'assistant' && (
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '6px' }}>
                      <button className="read-button" onClick={() => read(m.text, m.lang)}>
                        <Volume2 size={15} />
                        {m.lang === 'hi-IN' ? 'सुनें (हिन्दी)' : m.lang === 'gu-IN' ? 'સાંભળો (ગુજરાતી)' : 'Read aloud'}
                      </button>
                      {(m.text.includes('चेकलिस्ट') || m.text.includes('checklist') || m.text.includes('ચેકલિસ્ટ')) && (
                        <button
                          className="read-button"
                          onClick={() => {
                            setShowGuide(true);
                            setTimeout(() => {
                              guideRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
                            }, 50);
                          }}
                        >
                          <FileCheck2 size={15} />
                          {m.lang === 'hi-IN' ? 'चेकलिस्ट देखें ↓' : m.lang === 'gu-IN' ? 'ચેકલિસ્ટ જુઓ ↓' : 'View checklist ↓'}
                        </button>
                      )}
                    </div>
                  )}
                </article>
              ))
            ) : (
              <div className="welcome">
                <h2>
                  {language === 'Hindi' ? 'आपके मन में क्या सवाल है?' : language === 'Gujarati' ? 'તમારા મનમાં શું પ્રશ્ન છે?' : 'What’s on your mind?'}
                </h2>
                <p>
                  {language === 'Hindi'
                    ? 'दस्तावेज़, आवेदन प्रक्रिया या आधिकारिक पोर्टल के बारे में पूछें।'
                    : language === 'Gujarati'
                    ? 'દસ્તાવેજો, અરજી પ્રક્રિયા અથવા પોર્ટલ વિશે પૂછો.'
                    : 'Ask about documents, application steps, or where to apply.'}
                </p>
                <div className="suggestions">
                  {getLocalizedSuggestions(active, language).map(q => (
                    <button key={q} onClick={() => { stop(); respond(q, true); }}>{q}</button>
                  ))}
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Voice-First Bottom Console: Centered Mic with Keyboard Button Below */}
          <div className="voice-console-bottom" aria-label="Input controls">
            {/* Live Voice Status Pill / Transcript */}
            {(listening || speaking || transcript) && (
              <div className="voice-floating-status">
                <span className={'status-indicator ' + (listening ? 'listening' : 'speaking')}></span>
                <span className="status-text">
                  {transcript
                    ? `“${transcript}”`
                    : listening
                    ? (language === 'Hindi' ? 'सुन रहे हैं… बोलिए' : language === 'Gujarati' ? 'સાંભળી રહ્યા છીએ… બોલો' : 'Listening… speak your question')
                    : (language === 'Hindi' ? 'उत्तर पढ़कर सुना रहे हैं…' : language === 'Gujarati' ? 'જવાબ વાંચી રહ્યા છીએ…' : 'Speaking answer aloud…')}
                </span>
                {listening && (
                  <button type="button" className="btn-status-action" onClick={() => session.current?.submit()}>
                    {language === 'Hindi' ? 'भेजें' : language === 'Gujarati' ? 'મોકલો' : 'Send'}
                  </button>
                )}
                {speaking && (
                  <button type="button" className="btn-status-action" onClick={() => { stop(); start(); }}>
                    ✋ {language === 'Hindi' ? 'रोकें' : language === 'Gujarati' ? 'અટકાવો' : 'Interrupt'}
                  </button>
                )}
              </div>
            )}

            {/* Centered Speaker / Mic Button */}
            <div className="center-stage-mic">
              <button
                type="button"
                className={'mic-hero-btn ' + (listening ? 'recording' : '') + (speaking ? 'speaking-pulse' : '')}
                aria-label={listening ? 'Cancel voice input' : 'Start voice input'}
                aria-pressed={listening}
                disabled={!supported}
                onClick={start}
                title={listening ? 'Stop listening' : speaking ? 'Speaking answer aloud' : 'Tap to speak'}
              >
                {listening ? <MicOff size={30} /> : speaking ? <Volume2 size={30} /> : <Mic size={30} />}
              </button>
              <div className="mic-caption">
                {listening
                  ? (language === 'Hindi' ? 'सुन रहे हैं… बोलिए' : language === 'Gujarati' ? 'સાંભળી રહ્યા છીએ… બોલો' : 'Listening… speak now')
                  : speaking
                  ? (language === 'Hindi' ? 'उत्तर सुनाया जा रहा है…' : language === 'Gujarati' ? 'જવાબ સંભળાઈ રહ્યો છે…' : 'Speaking answer aloud…')
                  : (language === 'Hindi' ? 'बोलने के लिए माइक दबाएं' : language === 'Gujarati' ? 'બોલવા માટે માઇક દબાવો' : 'Tap mic to speak')}
              </div>
            </div>

            {/* Keyboard Button Below Center Mic */}
            <div className="keyboard-toggle-wrapper">
              <button
                type="button"
                className={'btn-keyboard-toggle ' + (showKeyboard ? 'active' : '')}
                onClick={() => setShowKeyboard(prev => !prev)}
                aria-expanded={showKeyboard}
              >
                <Keyboard size={18} />
                <span>
                  {showKeyboard
                    ? (language === 'Hindi' ? 'कीबोर्ड छिपाएं' : language === 'Gujarati' ? 'કીબોર્ડ છુપાવો' : 'Hide keyboard')
                    : (language === 'Hindi' ? 'टाइप करने के लिए कीबोर्ड खोलें' : language === 'Gujarati' ? 'ટાઇપ કરવા માટે કીબોર્ડ ખોલો' : 'Type on keyboard')}
                </span>
              </button>
            </div>

            {/* Collapsible Keyboard Typing Drawer */}
            {showKeyboard && (
              <form
                className="keyboard-input-drawer"
                onSubmit={e => {
                  e.preventDefault();
                  if (input.trim()) {
                    respond(input, false);
                  }
                }}
              >
                <input
                  id="question"
                  className="chat-text-input"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  maxLength={1000}
                  autoFocus
                  placeholder={
                    language === 'Hindi'
                      ? 'अपना सवाल यहाँ टाइप करें…'
                      : language === 'Gujarati'
                      ? 'તમારો પ્રશ્ન અહીં ટાઇપ કરો…'
                      : 'Type your question here…'
                  }
                />
                <button
                  type="submit"
                  className="chat-send-btn"
                  aria-label="Send question"
                  disabled={!input.trim()}
                  title="Send question"
                >
                  <Send size={18} />
                </button>
              </form>
            )}

            <div className="chat-bar-hints">
              <small>
                {supported
                  ? (language === 'Hindi'
                      ? '🎙️ वॉइस फर्स्ट या ⌨️ कीबोर्ड। हिन्दी, ગુજરાતી, English स्वतः पहचानी जाती हैं।'
                      : language === 'Gujarati'
                      ? '🎙️ વોઇસ ફર્સ્ટ અથવા ⌨️ કીબોર્ડ. ગુજરાતી, हिन्दी, English આપમેળે ઓળખાય છે.'
                      : '🎙️ Voice-first or ⌨️ keyboard. Hindi, Gujarati, English automatically detected.')
                  : (language === 'Hindi'
                      ? 'इस ब्राउज़र में वॉइस उपलब्ध नहीं है। कीबोर्ड का उपयोग करें।'
                      : 'Voice unavailable in this browser. Please use keyboard.')}
              </small>
            </div>
          </div>
        </section>

        <aside>
          <span className="eyebrow">
            {language === 'Hindi' ? 'आपकी बातचीत के साथ' : language === 'Gujarati' ? 'તમારી વાતચીત સાથે' : 'Alongside your conversation'}
          </span>
          <h2 className="aside-title">
            {language === 'Hindi' ? 'सेवा का संक्षिप्त विवरण' : language === 'Gujarati' ? 'સેવાની ઝાંખી' : 'Your service at a glance'}
          </h2>
          <label className="select-label" htmlFor="service">
            {language === 'Hindi' ? 'सेवा चुनें' : language === 'Gujarati' ? 'સેવા પસંદ કરો' : 'Choose a service'}
          </label>
          <select
            className="service-select"
            id="service"
            value={active.id}
            onChange={e => handleSelectService(e.target.value)}
          >
            {SERVICES.map(s => {
              const loc = LOCALIZED_SERVICES[language]?.[s.id];
              return (
                <option key={s.id} value={s.id}>
                  {loc ? loc.title : s.title}
                </option>
              );
            })}
          </select>

          <div className="portal">
            <FileCheck2 size={28} />
            <h3>{activeLocalized.title}</h3>
            <p>{active.description}</p>
            <ul>
              {activeLocalized.documents.map(d => (
                <li key={d.name}><strong>{d.name}</strong>: {d.details}</li>
              ))}
            </ul>
            <button
              className="button primary full"
              aria-expanded={showGuide}
              aria-controls="documents"
              onClick={() => setShowGuide(!showGuide)}
            >
              {showGuide
                ? (language === 'Hindi' ? 'पूर्ण गाइड छिपाएं' : language === 'Gujarati' ? 'સંપૂર્ણ માર્ગદર્શિકા છુપાવો' : 'Hide complete guide')
                : (language === 'Hindi' ? 'पूर्ण गाइड देखें' : language === 'Gujarati' ? 'સંપૂર્ણ માર્ગદર્શિકા જુઓ' : 'Open complete guide')}
            </button>
          </div>

          <div className="notice">
            <ShieldCheck size={19} />
            <p>
              {language === 'Hindi'
                ? 'किसी पहचान संख्या या दस्तावेज़ अपलोड की आवश्यकता नहीं है। यह स्थानीय नागरिक सेवा निर्देशिका है।'
                : language === 'Gujarati'
                ? 'કોઈ ઓળખ નંબર કે દસ્તાવેજ અપલોડ કરવાની જરૂર નથી. આ સત્તાવાર સરકારી રેકોર્ડ નથી.'
                : 'No identity numbers or documents needed. This assistant uses the service directory, not live government records.'}
            </p>
          </div>
        </aside>
      </div>

      {showGuide && (
        <div id="documents" ref={guideRef} className="inline-guide">
          <Guide key={active.id + '-' + (conversationState.personalizedDocuments.length ? 'pers' : 'gen') + '-' + conversationState.stage} service={active} embedded />
        </div>
      )}
    </div>
  );
}
