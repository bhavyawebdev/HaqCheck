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
  Languages
} from 'lucide-react';
import { SERVICES } from './data/servicesData';
import { ServiceItem } from './types';
import { createVoiceSession, VoiceSession } from './lib/voiceSession';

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
            <a className="button primary" href="/services">Find a service</a>
            <a className="button secondary" href="/assistant"><Mic size={18} />Ask with your voice</a>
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
          <a className="button primary full" href={guideUrl(SERVICES[0])}><FileCheck2 size={18} />Open the service guide</a>
          <p className="preview-note"><ShieldCheck size={15} />No identity documents to upload here</p>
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
                <a className="teaser" key={s.id} href={guideUrl(s)}>
                  <Icon size={28} />
                  <span className="eyebrow">{categories[s.iconType]}</span>
                  <h3>{s.title}</h3>
                  <span className="text-link">View service guide</span>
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
              <a className="text-link" href={guideUrl(s)}>View {s.title.toLowerCase()} guide</a>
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
  const [checked, setChecked] = useState<number[]>(() => {
    try {
      const v = JSON.parse(sessionStorage.getItem('checklist:' + service.id) || '[]');
      return Array.isArray(v) ? v.filter(n => Number.isInteger(n) && n >= 0 && n < service.requiredDocuments.length) : [];
    } catch {
      return [];
    }
  });

  // Re-sync checklist when switching services
  useEffect(() => {
    try {
      const v = JSON.parse(sessionStorage.getItem('checklist:' + service.id) || '[]');
      setChecked(Array.isArray(v) ? v.filter(n => Number.isInteger(n) && n >= 0 && n < service.requiredDocuments.length) : []);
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
                <h2>Get your documents ready</h2>
                <p>Tick off what you have. Progress stays in this tab.</p>
              </div>
            </div>
            <div className="progress-label">
              <span>{checked.length} of {service.requiredDocuments.length} ready</span>
              <span>{Math.round((checked.length / service.requiredDocuments.length) * 100)}%</span>
            </div>
            <progress aria-label="Document preparation" value={checked.length} max={service.requiredDocuments.length} />
            {service.requiredDocuments.map((d, i) => (
              <label className="document-row" key={d.name}>
                <input type="checkbox" checked={checked.includes(i)} onChange={() => toggle(i)} />
                <span>
                  <strong>{d.name}</strong>
                  <span>{d.details}</span>
                </span>
              </label>
            ))}
            {checked.length === service.requiredDocuments.length && (
              <p className="complete" role="status">
                <Check size={18} />Checklist complete. Confirm requirements on the official portal.
              </p>
            )}
          </section>

          <section className="panel">
            <h2>Your application, step by step</h2>
            <ol className="process">
              {service.applicationProcess.map((s, i) => (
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

const terms: Record<string, string[]> = {
  'aadhaar-address-update': ['aadhaar', 'aadhar', 'आधार', 'આધાર', 'uidai'],
  'birth-certificate': ['birth', 'जन्म', 'જન્મ', 'janam', 'crsorgi'],
  'non-creamy-layer': ['creamy', 'caste', 'जाति', 'જાતિ', 'ncl', 'obc'],
  'ration-card-update': ['ration', 'राशन', 'રેશન', 'food grain', 'pds'],
  'electricity-bill-assistance': ['electricity', 'power bill', 'बिजली', 'વીજળી', 'light bill', 'bill']
};

export function Assistant({ service }: { service: ServiceItem }) {
  const [active, setActive] = useState(service);
  const [language, setLanguage] = useState('English');
  const [messages, setMessages] = useState<{ role: string; text: string }[]>([]);
  const [input, setInput] = useState('');
  const [transcript, setTranscript] = useState('');
  const [status, setStatus] = useState('Ready when you are');
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [supported, setSupported] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  const session = useRef<VoiceSession | null>(null);
  const replyRef = useRef<(t: string) => void>(() => {});
  const guideRef = useRef<HTMLDivElement>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Sync active service if prop changes
  useEffect(() => {
    setActive(service);
  }, [service.id]);

  const stop = () => {
    session.current?.cancel();
    session.current = null;
    window.speechSynthesis?.cancel();
    utteranceRef.current = null;
    setListening(false);
    setSpeaking(false);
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
    setStatus('Ready when you are');
  }, [language]);

  useEffect(() => {
    if (showGuide) {
      guideRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
  }, [showGuide]);

  const respond = (raw: string) => {
    const text = raw.trim();
    if (!text) return;

    // Check if the user mentioned a specific service
    const mentionedService = SERVICES.find(s =>
      terms[s.id]?.some(t => text.toLowerCase().includes(t)) ||
      text.toLowerCase().includes(s.title.toLowerCase())
    );

    // If a service was explicitly mentioned, switch to it; otherwise default to active service
    const target = mentionedService || active;

    if (mentionedService && mentionedService.id !== active.id) {
      setActive(mentionedService);
      const url = new URL(window.location.href);
      url.searchParams.set('service', mentionedService.id);
      window.history.replaceState(null, '', url.toString());
    }

    let answer = '';
    const lower = text.toLowerCase();

    // Intent detection
    const isFeeQuery = /fee|cost|charge|price|kitna|paise|खर्च|फीस|રૂપિયા/i.test(lower);
    const isProcessQuery = /apply|process|step|how|kaise|procedure|kese|કેવી રીતે|प्रक्रिया|पद्धति/i.test(lower);
    const isPortalQuery = /portal|link|website|online|where|kahan|ક્યાં/i.test(lower);
    const isDocQuery = /doc|proof|paper|kya chahiye|દસ્તાવેજ|दस्तावेज़|कागज़/i.test(lower);

    if (isFeeQuery) {
      answer = `For ${target.title}, the official fee is: ${target.fees} You can verify and complete the payment on ${target.portalDomain}.`;
    } else if (isProcessQuery) {
      answer = `To apply for ${target.title}, follow these steps: ` +
        target.applicationProcess.map((s, i) => `${i + 1}. ${s.description}`).join(' ');
    } else if (isPortalQuery) {
      answer = `You can access the official portal for ${target.title} at ${target.portalUrl} (${target.portalDomain}).`;
    } else if (isDocQuery) {
      answer = `For ${target.title}, you need to prepare: ` +
        target.requiredDocuments.map(d => `${d.name} (${d.details})`).join(', ') +
        `. Confirm requirements on the official portal before applying.`;
    } else {
      // General overview or assistance question
      answer = `For ${target.title}: ${target.description} You will need: ${target.requiredDocuments.map(d => d.name).join(', ')}. Official fee: ${target.fees}.`;
    }

    setMessages(m => [...m, { role: 'user', text }, { role: 'assistant', text: answer }]);
    setInput('');
    setTranscript('');
    setStatus('Your guidance is ready');
  };

  replyRef.current = respond;

  const start = () => {
    if (session.current) {
      stop();
      return;
    }
    const Speech = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!Speech) {
      setStatus('Voice input is unavailable here. Use the keyboard below.');
      return;
    }
    window.speechSynthesis?.cancel();
    setSpeaking(false);
    setTranscript('');
    setListening(true);
    setStatus('Connecting to your microphone…');

    let ended = false;
    const next = createVoiceSession({
      createRecognition: () => new Speech(),
      language: language === 'Hindi' ? 'hi-IN' : language === 'Gujarati' ? 'gu-IN' : 'en-IN',
      onTranscript: setTranscript,
      onStatus: setStatus,
      onClose: () => {
        ended = true;
        session.current = null;
        setListening(false);
      },
      onSubmit: t => replyRef.current(t)
    });
    session.current = ended ? null : next;
  };

  const read = (text: string) => {
    stop();
    if (!window.speechSynthesis) {
      setStatus('Audio playback is unavailable in this browser.');
      return;
    }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-IN';
    utteranceRef.current = u;

    u.onstart = () => {
      setSpeaking(true);
      setStatus('Reading the response');
    };
    u.onend = u.onerror = () => {
      setSpeaking(false);
      utteranceRef.current = null;
      setStatus('Ready when you are');
    };
    window.speechSynthesis.speak(u);
  };

  const handleSelectService = (id: string) => {
    const s = SERVICES.find(item => item.id === id);
    if (s) {
      setActive(s);
      const url = new URL(window.location.href);
      url.searchParams.set('service', s.id);
      window.history.replaceState(null, '', url.toString());
    }
  };

  return (
    <div className="wrap page assistant">
      <div className="breadcrumbs"><a href="/">Home</a><span>/</span>Assistant</div>
      <div className="guide-title">
        <div className="page-title">
          <span className="eyebrow">A place to ask</span>
          <h1>Let’s make it clearer.</h1>
          <p>Tap the microphone. Ask your question. We’ll take it from there.</p>
        </div>
        <button
          className="button secondary"
          onClick={() => {
            stop();
            setMessages([]);
            setInput('');
            setTranscript('');
            setShowGuide(false);
            setStatus('Ready when you are');
          }}
        >
          <RotateCcw size={16} />Start over
        </button>
      </div>

      <section className="voice-stage" aria-label="Voice controls">
        <button
          className={'big-mic ' + (listening ? 'recording' : '')}
          aria-label={listening ? 'Cancel voice question' : 'Start voice input'}
          aria-pressed={listening}
          disabled={!supported}
          onClick={start}
        >
          {listening ? <MicOff size={40} /> : <Mic size={40} />}
        </button>
        <div>
          <h2>{listening ? 'I’m listening…' : 'Ask HaqCheck'}</h2>
          <p role="status">{status}</p>
          <small>5 seconds of silence turns the mic off and sends your question.</small>
          {transcript && <p className="transcript" aria-live="polite">“{transcript}”</p>}
          {listening && <button className="text-link" onClick={() => session.current?.submit()}>Send now</button>}
          {speaking && <button className="text-link" onClick={stop}>Stop playback</button>}
        </div>
      </section>

      <div className="assistant-grid">
        <section className="conversation">
          <div className="conversation-header">
            <span><AudioLines size={20} />HaqCheck assistant</span>
            <label>
              <span className="sr-only">Voice input language</span>
              <select value={language} onChange={e => setLanguage(e.target.value)}>
                <option>English</option>
                <option value="Hindi">हिन्दी</option>
                <option value="Gujarati">ગુજરાતી</option>
              </select>
            </label>
          </div>

          <div className="messages" role="log" aria-live="polite">
            {messages.length ? (
              messages.map((m, i) => (
                <article className={'message ' + m.role} key={i}>
                  <span>{m.role === 'user' ? 'You' : 'HaqCheck'}</span>
                  <p>{m.text}</p>
                  {m.role === 'assistant' && (
                    <button className="read-button" onClick={() => read(m.text)}>
                      <Volume2 size={15} />Read aloud
                    </button>
                  )}
                </article>
              ))
            ) : (
              <div className="welcome">
                <h2>What’s on your mind?</h2>
                <p>Ask about documents, application steps, or where to apply.</p>
                <div className="suggestions">
                  {[
                    `What documents do I need for ${active.title.toLowerCase()}?`,
                    `How do I apply for ${active.title.toLowerCase()}?`,
                    `What are the fees for ${active.title.toLowerCase()}?`
                  ].map(q => (
                    <button key={q} onClick={() => { stop(); respond(q); }}>{q}</button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="composer">
            <details open={!supported || undefined}>
              <summary>Prefer to type? Use your keyboard</summary>
              <form onSubmit={e => { e.preventDefault(); stop(); respond(input); }}>
                <label className="sr-only" htmlFor="question">Your question</label>
                <input
                  id="question"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  maxLength={1000}
                  placeholder="Type your question…"
                />
                <button aria-label="Send question" disabled={!input.trim()}><Send size={18} /></button>
              </form>
            </details>
            <small>
              {supported
                ? 'Your browser may process audio using its speech service.'
                : 'Voice input is unavailable in this browser. Use your keyboard.'} Responses are in English.
            </small>
          </div>
        </section>

        <aside>
          <span className="eyebrow">Alongside your conversation</span>
          <h2 className="aside-title">Your service at a glance</h2>
          <label className="select-label" htmlFor="service">Choose a service</label>
          <select
            className="service-select"
            id="service"
            value={active.id}
            onChange={e => handleSelectService(e.target.value)}
          >
            {SERVICES.map(s => (
              <option key={s.id} value={s.id}>{s.title}</option>
            ))}
          </select>

          <div className="portal">
            <FileCheck2 size={28} />
            <h3>{active.title}</h3>
            <p>{active.description}</p>
            <ul>
              {active.requiredDocuments.map(d => (
                <li key={d.name}>{d.name}</li>
              ))}
            </ul>
            <button
              className="button primary full"
              aria-expanded={showGuide}
              aria-controls="documents"
              onClick={() => setShowGuide(!showGuide)}
            >
              {showGuide ? 'Hide complete guide' : 'Open complete guide'}
            </button>
          </div>

          <div className="notice">
            <ShieldCheck size={19} />
            <p>No identity numbers or documents needed. This assistant uses the service directory, not live government records.</p>
          </div>
        </aside>
      </div>

      {showGuide && (
        <div id="documents" ref={guideRef} className="inline-guide">
          <Guide key={active.id} service={active} embedded />
        </div>
      )}
    </div>
  );
}
