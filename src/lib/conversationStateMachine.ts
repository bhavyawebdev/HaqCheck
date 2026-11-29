import type { ServiceItem } from '../types.ts';
import { buildLocalizedAnswer, LOCALIZED_SERVICES, type SupportedLanguage } from './multilingualAssistant.ts';
import { SERVICES } from '../data/servicesData.ts';

export type DocumentStatus = 'available' | 'missing' | 'unconfirmed' | 'conditional';

export interface PersonalizedDocumentItem {
  id: string;
  name: string;
  details: string;
  status: DocumentStatus;
  isPrimary?: boolean;
}

export interface ConversationState {
  serviceId: string;
  language: SupportedLanguage;
  stage: 'initial' | 'asking-own-proof' | 'asking-alternative' | 'asking-mobile-link' | 'asking-head-consent' | 'completed' | 'clarifying';
  previousQuestionId?: string;
  answeredQuestions: Record<string, string>;
  circumstances: {
    hasOwnProof?: boolean;
    hasAlternativeProof?: boolean;
    isMobileLinked?: boolean;
    hasHeadOfFamilyConsent?: boolean;
    familyRelationship?: string;
    proofType?: string;
  };
  personalizedDocuments: PersonalizedDocumentItem[];
  nextSteps: string[];
  lastAnswerExplanation?: string;
}

export interface DialogueTurnResult {
  replyText: string;
  nextState: ConversationState;
  suggestedPills?: string[];
  isClarification?: boolean;
}

export function createInitialConversationState(serviceId: string, language: SupportedLanguage): ConversationState {
  return {
    serviceId,
    language,
    stage: 'initial',
    answeredQuestions: {},
    circumstances: {},
    personalizedDocuments: [],
    nextSteps: []
  };
}

export function isQuestionOrInquiry(text: string): boolean {
  const lower = text.toLowerCase().trim();

  // Exclude initial service declarations like "I need to apply for a birth certificate" or "I want to update Aadhaar"
  if (/^(i\s+want\s+to|i\s+need\s+to|need\s+to|want\s+to|need)\s+(update|apply|change)\b/i.test(lower) ||
      /^(need\s+address\s+update|update\s+aadhaar|aadhaar\s+update|address\s+update|update\s+my\s+aadhaar\s+address)$/i.test(lower)) {
    return false;
  }

  // Exclude conversational clarification queries like "what do you mean"
  if (/^(what\s+do\s+you\s+mean|what\s+does\s+that\s+mean|pardon|repeat|say\s+again|come\s+again)/i.test(lower)) {
    return false;
  }

  // Gujarati question and inquiry words
  if (/(?:^|[\s,!?])(શું|કેવી\s*રીતે|કઈ\s*રીતે|ક્યાં|ક્યારે|કોણ|કેટલા|કેટલી|કેમ|શા\s*માટે|કયા|કયો|કઈ|ક્યા|બતાવો|માહિતી|જાણવું|રીત|પદ્ધતિ|પ્રક્રિયા|દસ્તાવેજ|દસ્તાવેજો|પુરાવા|પુરાવો|કાગળ|કાગળો|સાધનો|ફી|ખર્ચ|રૂપિયા|પોર્ટલ|વેબસાઇટ|અરજી|બદલવું\s*છે|કરવું\s*છે|કઢાવવું\s*છે|જોઈએ\s*છે|ઉમેરવું\s*છે)(?:$|[\s,!?])/i.test(lower)) {
    return true;
  }

  // Hindi question and inquiry words
  if (/(?:^|[\s,!?])(क्या|कैसे|कहाँ|कहा|कब|कौन|कितना|कितनी|क्यों|बताओ|जानकारी|तरीका|प्रक्रिया|दस्तावेज|दस्तावेज़|कागजात|कागज|फीस|खर्च|पोर्टल|वेबसाइट|आवेदन|बदलना\s*है|करना\s*है|बनवाना\s*है|चाहिए|जोड़ना\s*है)(?:$|[\s,!?])/i.test(lower)) {
    return true;
  }

  // English, Hinglish, Gujlish domain question indicators
  if (/\b(how\s*(to|do|can|would)|what\s*(are|is|documents?|proofs?|fees?)|where\s*(to|can)|how\s*much|fee|fees|cost|charge|charges|portal|website|documents?|proofs?|dastavej|dastavez|purava|kevi\s*rite|kai\s*rite|su\s*joiye|shu\s*joiye|kya\s*chahiye|kaise\s*kare|batao|jankari|kahan)\b/i.test(lower)) {
    return true;
  }

  return false;
}

export function detectNegative(text: string): boolean {
  const lower = text.toLowerCase().trim();
  // If citizen is asking an informational "what if not available / what to do" question, do not treat as plain "no"
  if (/\b(how|what|su|shu|kevi rite|kaise|kya)\b/i.test(lower) || /(શું|કેવી રીતે|કેમ|શા માટે|क्या|कैसे)/i.test(lower)) {
    return false;
  }
  const latinMatch = /\b(no|nope|not|dont|nahi|nahin|na|nathi|not available|missing|never|false)\b/i.test(lower);
  const indicMatch = /(?:^|[\s,!?])(गलत|नहीं|ना|नही|ના|નથી|નથી મારી પાસે|ખબર નથી)(?:$|[\s,!?])/i.test(lower);
  return latinMatch || indicMatch;
}

export function detectAffirmative(text: string): boolean {
  if (isQuestionOrInquiry(text)) {
    return false;
  }
  if (detectNegative(text)) {
    return false;
  }
  const lower = text.toLowerCase().trim();
  const latinMatch = /\b(yes|yeah|yep|sure|ha|haa|haan|haanji|haji|hanji|hai|ho|hoy|hove|aave|chhe|available|ready|i have|have|correct|true|right)\b/i.test(lower);
  const indicMatch = /(?:^|[\s,!?])(हाँ|हां|जी|जी हाँ|बिल्कुल|उपलब्ध|है|હા|હાં|હાજી|છે|છે મારી પાસે)(?:$|[\s,!?])/i.test(lower);
  return latinMatch || indicMatch;
}

export function detectSupportedServiceRequest(text: string): string | null {
  const lower = text.toLowerCase();

  // 1. Aadhaar (English, Gujarati, Hindi, Hinglish, Gujlish)
  if (/(aadhaar|aadhar|adhar|आधार|આધાર|uidai|યૂઆઇડી|યુઆઇડી|यूआईडी)/i.test(lower)) {
    return 'aadhaar-address-update';
  }

  // 2. Non-Creamy Layer / Caste / OBC Certificate (English, Gujarati, Hindi, Hinglish, Gujlish)
  // Check before birth-certificate so queries like 'non criminal certificate', 'ncl', or 'caste certificate' match NCL
  if (
    /(creamy|criminal|caste|जाति|જાતિ|ncl|obc|ओबीसी|ઓબીસી|non-creamy|non creamy|non-criminal|non criminal|ક્રિમીલેયર|ક્રીમીલેયર|ક્રિમિલેયર|ક્રીમિલેયર|ક્રિમી|ક્રીમી|ક્રિમિનલ|ક્રિમીનલ|नॉन क्रीमी|नॉनक्रीमी|नॉन क्रिमिनल|नॉनक्रिमिनल|क्रीमीलेयर|क्रीमी लेयर|क्रिमिनल|જ્ઞાતિ)/i.test(lower)
  ) {
    return 'non-creamy-layer';
  }

  // 3. Birth Certificate (English, Gujarati, Hindi, Hinglish, Gujlish)
  // Must explicitly require birth, janam, janm, or hospital discharge to prevent collision with generic certificate queries
  if (
    /(birth|janam|janm|discharge|hospital slip|ડિસ્ચાર્જ|डिસ્चार्ज|जन्म|जनम|\u0a9c\u0aa8\u0acd\u0aae|\u0a9c\u0aa8\u0aae|જન્મ|જનમ|બર્થ|बर्थ)/i.test(lower)
  ) {
    return 'birth-certificate';
  }

  // 4. Ration Card (English, Gujarati, Hindi, Hinglish, Gujlish)
  if (/(ration|rashan|राशन|રેશન|રાશન|food grain|nfsa|અનાજ|સભ્ય|રાશનકાર્ડ|રેશનકાર્ડ|રાશન કાર્ડ|રેશન કાર્ડ|રાશન કાર્ડ|राशन कार्ड|राशनकार्ड)/i.test(lower)) {
    return 'ration-card-update';
  }

  // 5. Electricity Bill (English, Gujarati, Hindi, Hinglish, Gujlish)
  if (/(electricity|electric|power bill|bijli|light bill|बिजली|વીજળી|meter|મીટર|मीटर|ugvcl|dgvcl|pgvcl|mgvcl|લાઇટ બિલ|લાઈટ બિલ|લાઇટબિલ|લાઈટબિલ|લાઈટ નો|લાઇટ નો|बिजली बिल|बिजली का bill|बिजली का बिल|વીજળીનું બિલ|વીજળી બિલ)/i.test(lower)) {
    return 'electricity-bill-assistance';
  }

  return null;
}

export function isUnsupportedServiceRequest(text: string): boolean {
  const lower = text.toLowerCase();
  return /(passport|pan card|driving licence|dl|voter id|epif|visa|pension|property tax|income tax|gst)/i.test(lower) &&
    !detectSupportedServiceRequest(text);
}

export function processConversationTurn(
  currentState: ConversationState,
  userSpeech: string,
  targetService: ServiceItem,
  lang: SupportedLanguage | string
): DialogueTurnResult {
  const text = userSpeech.trim();
  const lower = text.toLowerCase();
  const normalizedLang: SupportedLanguage =
    (lang === 'Hindi' || (typeof lang === 'string' && lang.startsWith('hi'))) ? 'Hindi' :
    (lang === 'Gujarati' || (typeof lang === 'string' && lang.startsWith('gu'))) ? 'Gujarati' :
    'English';

  // 1. Check if user explicitly asked about an unsupported service
  if (isUnsupportedServiceRequest(text)) {
    const unsupportedReplies: Record<SupportedLanguage, string> = {
      Hindi: 'क्षमा करें, वर्तमान में हक़चेक केवल आधार पता अपडेट, ओबीसी नॉन-क्रीमी लेयर, जन्म प्रमाण पत्र, राशन कार्ड और बिजली बिल सेवाओं का मार्गदर्शन करता है। आप इनमें से किस सेवा के बारे में पूछना चाहते हैं?',
      Gujarati: 'માફ કરશો, હાલમાં હકચેક માત્ર આધાર સરનામું, નોન-ક્રીમી લેયર, જન્મ પ્રમાણપત્ર, રેશનકાર્ડ અને વીજળી બિલ સેવાઓનું માર્ગદર્શન આપે છે. તમે આમાંથી કઈ સેવા માટે પૂછવા માંગો છો?',
      English: 'Currently, HaqCheck supports Aadhaar address updates, Non-Creamy Layer certificates, Birth registration, Ration card updates, and Electricity transfers. Which of these can I guide you with?'
    };
    return {
      replyText: unsupportedReplies[normalizedLang],
      nextState: { ...currentState, stage: 'clarifying' },
      isClarification: true
    };
  }

  // 2. Check if user switched services mid-conversation
  const detectedServiceId = detectSupportedServiceRequest(text);
  let activeState = currentState;
  let switchPrefix = '';

  const hasSwitchQuestionAction = /\b(how to|how do|update|apply|change|process|steps|procedure|correction|transfer|want to|need to|tell me|know about|guide|switch|instead|kaise|kare|karein|banaye|badle|batao|दूसरा|બદલવું|કરવું|કેવી રીતે|બીજું|વિશે|બારે में)\b/i.test(text) ||
    /(અપડેટ|સુધારો|કઢાવવું|બનાવવું|કાઢવું|જોઈએ|બદલવું|કરવું|કેવી રીતે|વિશે|કેમ|કઈ રીતે|દાખલો|સર્ટિફિકેટ)/i.test(text) ||
    /(अपडेट|सुधार|बनवाना|बनाना|बदलना|कैसे|करना|चाहिए|के बारे में|बारे में|प्रक्रिया|सर्टिफिकेट)/i.test(text);

  const isAnsweringAddressProof = currentState.serviceId.includes('aadhaar') &&
    currentState.stage === 'asking-own-proof' &&
    (
      (detectAffirmative(text) && !/\b(how|kaise|apply|transfer|change|process|switch|instead|કેવી રીતે|ટ્રાન્સફર|બદલવું|बदलना|ट्रांसफर|દૂસરા|બીજું)\b/i.test(text)) ||
      (detectNegative(text) && !/\b(how|kaise|apply|transfer|switch|instead|birth|બર્થ|बर्थ|જન્મ|જનમ|जन्म|जनम|ration|રાશન|રેશન|राशन|criminal|creamy|ક્રીમી|ક્રિમી|ક્રિમિનલ|क्रीमी|क्रिमिनल|બીજું|દૂસરા)\b/i.test(text))
    );

  const isSwitchIntent = Boolean(
    detectedServiceId &&
    detectedServiceId !== currentState.serviceId &&
    !isAnsweringAddressProof
  );

  if (detectedServiceId && detectedServiceId !== currentState.serviceId && isSwitchIntent) {
    activeState = createInitialConversationState(detectedServiceId, normalizedLang);
    const switchedService = (SERVICES || []).find(s => s.id === detectedServiceId);
    const localizedTitle = LOCALIZED_SERVICES[normalizedLang]?.[detectedServiceId]?.title || switchedService?.title || detectedServiceId;
    if (normalizedLang === 'Hindi') {
      switchPrefix = `${localizedTitle} सेवा पर स्विच किया गया। `;
    } else if (normalizedLang === 'Gujarati') {
      switchPrefix = `${localizedTitle} સેવા પર સ્વિચ કર્યું. `;
    } else {
      switchPrefix = `Switched to ${switchedService?.title || detectedServiceId}. `;
    }
  }

  const resolvedService = (SERVICES || []).find(s => s.id === activeState.serviceId) || targetService;

  // 3. Direct Informational Questions (Documents, How-to/Application Steps, Fees, Official Portal)
  const isDirectInfoQuery = !detectAffirmative(text) && !detectNegative(text) &&
    (
      isQuestionOrInquiry(text) ||
      /doc|docs|document|documents|proof|proofs|paper|papers|kya\s*chahiye|dastavej|dastavez|कागज़|कागज|कागजात|दस्तावेज|दस्तावेज़|प्रमाण|चाहिए|દસ્તાવેજ|દસ્તાવેજો|પુરાવા|પુરાવો|કાગળ|કાગળો|સાધનો|જોઈએ|સાધન/i.test(lower) ||
      /how\s*(do|can|to|would)\s*i?\s*(apply|register|get|update|change)|kaise\s*(apply|kare|karna|hoga|karein)|કેવી\s*રીતે|કઈ\s*રીતે|અરજી\s*કેવી\s*રીતે|आवेदन\s*कैसे|પ્રક્રિયા|પ્રક્રિ્યા|प्रक्रिया|तरीका|પગલાં|રીત|પદ્ધતિ|બદલવું\s*છે|કરવું\s*છે|કઢાવવું\s*છે|બદલવું|કરવું/i.test(lower) ||
      /fee|fees|cost|charge|charges|price|kitna|kitni|paise|ખર્ચ|ફી|રૂપિયા|પૈસા|કેટલા|કેટલી|fee|fees|फीस|शुल्क|कितना|कितनी|दर|लागत/i.test(lower) ||
      /portal|website|site|where\s+to\s+apply|kahan|ક્યાં|પોર્ટલ|વેબસાઇટ|कहाँ|पोर्टल|वेबसाइट/i.test(lower)
    );

  if (isDirectInfoQuery) {
    const directAnswer = buildLocalizedAnswer(resolvedService, text, normalizedLang);
    const docsList = resolvedService.requiredDocuments || [];
    const personalizedDocs: PersonalizedDocumentItem[] = docsList.map((doc, idx) => ({
      id: `${resolvedService.id}-doc-${idx}`,
      name: doc.name,
      details: doc.details,
      status: 'unconfirmed',
      isPrimary: doc.isPrimary
    }));
    const stepsList = resolvedService.applicationProcess || [];
    const nextSteps = stepsList.map(s => s.description || (s as any).text || String(s));

    const checklistPrompt: Record<SupportedLanguage, string> = {
      Hindi: ' आपकी सुविधा के लिए नीचे चेकलिस्ट भी तैयार है। क्या आपके पास इनमें से प्राथमिक दस्तावेज़ उपलब्ध हैं?',
      Gujarati: ' તમારી સુવિધા માટે નીચે ચેકલિસ્ટ પણ તૈયાર છે. શું તમારી પાસે આમાંથી પ્રાથમિક દસ્તાવેજ ઉપલબ્ધ છે?',
      English: ' For your convenience, the checklist is ready below. Do you have the primary required document available?'
    };

    const finalAnswer = (switchPrefix ? switchPrefix : '') + directAnswer + checklistPrompt[normalizedLang];

    return {
      replyText: finalAnswer,
      nextState: {
        ...activeState,
        serviceId: resolvedService.id,
        language: normalizedLang,
        stage: 'asking-own-proof',
        previousQuestionId: 'q-std-proof',
        personalizedDocuments: personalizedDocs,
        nextSteps
      }
    };
  }

  // 3. Aadhaar Address Update - Comprehensive Deterministic State Machine (Journeys A & B)
  if (resolvedService?.id?.includes('aadhaar')) {
    const turn = handleAadhaarTurn(activeState, text, normalizedLang);
    if (switchPrefix && !turn.replyText.startsWith(switchPrefix)) {
      turn.replyText = switchPrefix + turn.replyText;
    }
    return turn;
  }

  // 4. Default Supported Services (Non-Creamy Layer, Birth, Ration, Electricity)
  const turn = handleStandardServiceTurn(activeState, text, resolvedService, normalizedLang);
  if (switchPrefix && !turn.replyText.startsWith(switchPrefix)) {
    turn.replyText = switchPrefix + turn.replyText;
  }
  return turn;
}

function handleAadhaarTurn(
  state: ConversationState,
  text: string,
  lang: SupportedLanguage
): DialogueTurnResult {
  const isYes = detectAffirmative(text);
  const isNo = detectNegative(text);

  // Initial stage: Ask first contextual question
  if (state.stage === 'initial') {
    const questions: Record<SupportedLanguage, string> = {
      Hindi: 'आधार में पता बदलने के लिए: क्या आपके पास अपने नाम पर बिजली बिल, बैंक पासबुक या रेंट एग्रीमेंट जैसा मान्य पता प्रमाण उपलब्ध है?',
      Gujarati: 'આધારમાં સરનામું બદલવા માટે: શું તમારી પાસે તમારા પોતાના નામે વીજળી બિલ, બેંક પાસબુક અથવા ભાડા કરાર જેવો માન્ય સરનામાનો પુરાવો છે?',
      English: 'For Aadhaar address update: Do you have a valid address proof (like an electricity bill, bank passbook, or rent agreement) in your own name?'
    };

    return {
      replyText: questions[lang],
      nextState: {
        ...state,
        serviceId: 'aadhaar-address-update',
        language: lang,
        stage: 'asking-own-proof',
        previousQuestionId: 'q-own-proof',
        personalizedDocuments: (SERVICES || []).find(s => s.id === 'aadhaar-address-update')?.requiredDocuments.map((doc, idx) => ({ id: `aadhaar-doc-${idx}`, name: doc.name, details: doc.details, status: 'unconfirmed', isPrimary: doc.isPrimary })) || [],
        nextSteps: ((SERVICES || []).find(s => s.id === 'aadhaar-address-update')?.applicationProcess || []).map(s => s.description || String(s))
      }
    };
  }

  // Stage 1: Response to "Do you have address proof in your own name?"
  if (state.stage === 'asking-own-proof') {
    if (isYes) {
      // Citizen has proof in own name -> Journey A
      const questions: Record<SupportedLanguage, string> = {
        Hindi: 'बहुत अच्छा! क्या आपका मोबाइल नंबर आधार के साथ लिंक है ताकि ऑनलाइन ओटीपी प्राप्त हो सके?',
        Gujarati: 'ખૂબ સરસ! શું તમારો મોબાઈલ નંબર આધાર સાથે લિંક છે જેથી ઓનલાઇન OTP મેળવી શકાય?',
        English: 'Great! Is your mobile number linked with your Aadhaar card to receive the online OTP?'
      };

      return {
        replyText: questions[lang],
        nextState: {
          ...state,
          stage: 'asking-mobile-link',
          previousQuestionId: 'q-mobile-link',
          answeredQuestions: { ...state.answeredQuestions, 'q-own-proof': 'yes' },
          circumstances: { ...state.circumstances, hasOwnProof: true }
        }
      };
    } else if (isNo) {
      // Citizen does NOT have proof in own name -> Journey B
      const questions: Record<SupportedLanguage, string> = {
        Hindi: 'चिंता न करें। क्या आपके परिवार के मुखिया (माता, पिता, पति या पत्नी) के पास इस नए पते का मान्य प्रमाण है, जो मुखिया सहमति (Head of Family) द्वारा अपडेट की अनुमति दे सकें?',
        Gujarati: 'ચિંતા કરશો નહીં. શું તમારા પરિવારના વડા (માતા, પિતા, પતિ કે પત્ની) પાસે આ નવા સરનામાનો પુરાવો છે, જે વડાની સંમતિ (Head of Family) દ્વારા અપડેટ માટે સંમત છે?',
        English: 'No worries. Does the Head of your Family (parent, spouse, etc.) have valid address proof for this new address and can provide Head of Family (HoF) consent?'
      };

      return {
        replyText: questions[lang],
        nextState: {
          ...state,
          stage: 'asking-head-consent',
          previousQuestionId: 'q-head-consent',
          answeredQuestions: { ...state.answeredQuestions, 'q-own-proof': 'no' },
          circumstances: { ...state.circumstances, hasOwnProof: false }
        }
      };
    } else {
      // Clarification needed
      const clarify: Record<SupportedLanguage, string> = {
        Hindi: 'कृपया हाँ या ना में बताएं: क्या आपके अपने नाम पर बिजली बिल या कोई मान्य पता प्रमाण पत्र उपलब्ध है?',
        Gujarati: 'કૃપા કરીને હા અથવા ના માં જણાવો: શું તમારા પોતાના નામે વીજળી બિલ અથવા સરનામાનો પુરાવો ઉપલબ્ધ છે?',
        English: 'Please clarify with yes or no: Do you have a valid address proof in your own name?'
      };
      return {
        replyText: clarify[lang],
        nextState: state,
        isClarification: true
      };
    }
  }

  // Stage 2A: Mobile link response (Journey A completion)
  if (state.stage === 'asking-mobile-link') {
    if (!isYes && !isNo) {
      const clarify: Record<SupportedLanguage, string> = {
        Hindi: 'कृपया स्पष्ट करें: क्या आपका मोबाइल नंबर आधार कार्ड से लिंक है ताकि ऑनलाइन ओटीपी प्राप्त हो सके? कृपया हाँ या ना में बताएं।',
        Gujarati: 'કૃપા કરીને સ્પષ્ટ કરો: શું તમારો મોબાઈલ નંબર આધાર કાર્ડ સાથે લિંક છે જેથી ઓનલાઇન OTP મળી શકે? કૃપા કરીને હા કે ના માં જણાવો.',
        English: 'Please clarify with yes or no: Is your active mobile number linked with your Aadhaar card for online OTP?'
      };
      return {
        replyText: clarify[lang],
        nextState: state,
        isClarification: true
      };
    }

    const isMobileYes = isYes;
    const personalizedDocs: PersonalizedDocumentItem[] = [
      {
        id: 'aadhaar-num',
        name: lang === 'Hindi' ? '12-अंकों का आधार कार्ड' : lang === 'Gujarati' ? '12-અંકનું આધાર કાર્ડ' : '12-digit Aadhaar Card',
        details: isMobileYes
          ? (lang === 'Hindi' ? 'ओटीपी सत्यापन के लिए सक्रिय मोबाइल लिंक है।' : lang === 'Gujarati' ? 'OTP ચકાસણી માટે મોબાઈલ લિંક છે.' : 'Active mobile linked for instant OTP.')
          : (lang === 'Hindi' ? 'मोबाइल लिंक नहीं है: आधार केंद्र पर बायोमेट्रिक की आवश्यकता होगी (₹50 शुल्क, सत्यापन के अधीन)।' : lang === 'Gujarati' ? 'મોબાઈલ લિંક નથી: કેન્દ્ર પર બાયોમેટ્રિક જરૂરી બનશે (₹50 ફી, ચકાસણીને આધીન).' : 'Mobile not linked: Visit Aadhaar Seva Kendra for biometric verification (₹50 fee, subject to verification).'),
        status: isMobileYes ? 'available' : 'conditional',
        isPrimary: true
      },
      {
        id: 'address-proof',
        name: lang === 'Hindi' ? 'व्यक्तिगत पता प्रमाण (बिजली बिल / बैंक पासबुक)' : lang === 'Gujarati' ? 'વ્યક્તિગત સરનામાનો પુરાવો (વીજળી બિલ / બેંક પાસબુક)' : 'Personal Address Proof (Electricity Bill / Bank Passbook)',
        details: lang === 'Hindi' ? 'नागरिक के अपने नाम पर (3 महीने से पुराना नहीं, स्व-सत्यापित)।' : lang === 'Gujarati' ? 'નાગરિકના પોતાના નામે (3 મહિનાથી જૂનું નહીં, સ્વ-પ્રમાણિત).' : 'In citizen\'s own name (under 3 months old, self-attested).',
        status: 'available',
        isPrimary: true
      }
    ];

    const nextSteps = isMobileYes
      ? [
          lang === 'Hindi' ? 'myaadhaar.uidai.gov.in पर जाएं और आधार ओटीपी से लॉगिन करें।' : lang === 'Gujarati' ? 'myaadhaar.uidai.gov.in પર જાઓ અને OTP થી લોગિન કરો.' : 'Visit myaadhaar.uidai.gov.in and log in with OTP.',
          lang === 'Hindi' ? 'Address Update विकल्प चुनें और पते के प्रमाण की स्व-सत्यापित कॉपी अपलोड करें।' : lang === 'Gujarati' ? 'Address Update પસંદ કરો અને પુરાવાની સ્કેન કોપી અપલોડ કરો.' : 'Select Address Update and upload your self-attested proof document.',
          lang === 'Hindi' ? '₹50 आधिकारिक गैर-वापसी योग्य शुल्क भरें और ट्रैकिंग हेतु SRN नंबर सुरक्षित रखें।' : lang === 'Gujarati' ? '₹50 સત્તાવાર બિન-પરત ફી ભરો અને SRN નંબર સાચવી રાખો.' : 'Pay ₹50 official non-refundable fee and save your Service Request Number (SRN).'
        ]
      : [
          lang === 'Hindi' ? 'निकटतम आधार सेवा केंद्र (ASK) का अपॉइंटमेंट बुक करें।' : lang === 'Gujarati' ? 'નજીકના આધાર સેવા કેન્દ્રની મુલાકાત લો.' : 'Book an appointment at the nearest Aadhaar Seva Kendra.',
          lang === 'Hindi' ? 'मूल पता प्रमाण और आधार कार्ड साथ लेकर जाएं।' : lang === 'Gujarati' ? 'મૂળ દસ્તાવેજો સાથે રૂબરૂ જાઓ.' : 'Carry your original address proof and Aadhaar card.',
          lang === 'Hindi' ? 'बायोमेट्रिक सत्यापन कराकर पावती पर्ची प्राप्त करें (यूआईडीएआई सत्यापन के अधीन)।' : lang === 'Gujarati' ? 'બાયોમેટ્રિક વેરિફિકેશન કરાવી પહોંચ મેળવો (UIDAI ચકાસણીને આધીન).' : 'Complete biometric verification and collect the update slip (subject to UIDAI verification).'
        ];

    const reply: Record<SupportedLanguage, string> = {
      Hindi: isMobileYes
        ? 'शानदार! आपकी व्यक्तिगत चेकलिस्ट तैयार है: चूंकि आपके पास स्वयं का पता प्रमाण और मोबाइल ओटीपी उपलब्ध है, आप myAadhaar पोर्टल पर ₹50 आधिकारिक गैर-वापसी योग्य शुल्क भरकर ऑनलाइन आवेदन जमा कर सकते हैं (यूआईडीएआई द्वारा दस्तावेज़ सत्यापन के अधीन)। नीचे चेकलिस्ट देखें।'
        : 'समझ गया। चूंकि मोबाइल लिंक नहीं है, ऑनलाइन अपडेट संभव नहीं है। आपको मूल पते के प्रमाण और बायोमेट्रिक सत्यापन के लिए आधार सेवा केंद्र (ASK) पर जाना होगा (₹50 शुल्क, यूआईडीएआई सत्यापन के अधीन)। आपकी चेकलिस्ट नीचे तैयार है।',
      Gujarati: isMobileYes
        ? 'સરસ! તમારી વ્યક્તિગત ચેકલિસ્ટ તૈયાર છે: તમારી પાસે પોતાના નામે સરનામાનો પુરાવો અને મોબાઈલ OTP હોવાથી, તમે myAadhaar પોર્ટલ પર ₹50 સત્તાવાર ફી ભરીને ઓનલાઇન અરજી કરી શકો છો (UIDAI ચકાસણીને આધીન). નીચે ચેકલિસ્ટ જુઓ.'
        : 'સમજાયું. મોબાઈલ લિંક ન હોવાથી, તમારે મૂળ સરનામાના પુરાવા અને બાયોમેટ્રિક વેરિફિકેશન માટે આધાર સેવા કેન્દ્રની મુલાકાત લેવી પડશે (₹50 ફી, UIDAI ચકાસણીને આધીન). તમારી ચેકલિસ્ટ નીચે તૈયાર છે.',
      English: isMobileYes
        ? 'Great! Your personalized checklist is ready: Since you have accepted address proof in your own name and an active mobile link, you can submit an address update on myaadhaar.uidai.gov.in for the official ₹50 fee (subject to UIDAI document verification). Review your checklist below.'
        : 'Understood. Since your mobile number is not linked, online update is not available. You must carry your original address proof to an Aadhaar Seva Kendra for biometric verification (₹50 demographic fee, subject to verification). Your checklist is ready below.'
    };

    return {
      replyText: reply[lang],
      nextState: {
        ...state,
        stage: 'completed',
        previousQuestionId: 'q-complete',
        answeredQuestions: { ...state.answeredQuestions, 'q-mobile-link': isMobileYes ? 'yes' : 'no' },
        circumstances: { ...state.circumstances, isMobileLinked: isMobileYes },
        personalizedDocuments: personalizedDocs,
        nextSteps
      }
    };
  }

  // Stage 2B: Head of Family Consent response (Journey B completion)
  if (state.stage === 'asking-head-consent') {
    if (!isYes && !isNo) {
      const clarify: Record<SupportedLanguage, string> = {
        Hindi: 'कृपया स्पष्ट करें: क्या आपके परिवार के मुखिया (माता/पिता/पति/पत्नी) के पास वैध पता प्रमाण है और वे मुखिया सहमति (HoF consent) देने के लिए सहमत हैं? कृपया हाँ या ना में बताएं।',
        Gujarati: 'કૃપા કરીને સ્પષ્ટ કરો: શું પરિવારના વડા (માતા/પિતા/પતિ/પત્ની) પાસે માન્ય સરનામાનો પુરાવો છે અને તેઓ વડાની સંમતિ (HoF consent) આપવા તૈયાર છે? કૃપા કરીને હા કે ના માં જણાવો.',
        English: 'Please clarify with yes or no: Does the Head of your Family have valid address proof and agree to provide Head of Family (HoF) consent?'
      };
      return {
        replyText: clarify[lang],
        nextState: state,
        isClarification: true
      };
    }

    const hasHeadConsent = isYes;
    const personalizedDocs: PersonalizedDocumentItem[] = hasHeadConsent
      ? [
          {
            id: 'hof-aadhaar',
            name: lang === 'Hindi' ? 'परिवार के मुखिया का आधार कार्ड' : lang === 'Gujarati' ? 'પરિવારના વડાનું આધાર કાર્ડ' : 'Head of Family (HoF) Aadhaar Card',
            details: lang === 'Hindi' ? 'मुखिया का आधार सक्रिय मोबाइल से लिंक होना अनिवार्य है।' : lang === 'Gujarati' ? 'વડાનું આધાર મોબાઈલ સાથે લિંક હોવું જરૂરી છે.' : 'HoF Aadhaar must have active mobile for OTP validation.',
            status: 'available',
            isPrimary: true
          },
          {
            id: 'relationship-doc',
            name: lang === 'Hindi' ? 'संबंध का प्रमाण (राशन कार्ड / जन्म प्रमाण पत्र / मैरिज सर्टिफिकेट)' : lang === 'Gujarati' ? 'સંબંધનો પુરાવો (રેશનકાર્ડ / જન્મ દાખલો / મેરેજ સર્ટિફિકેટ)' : 'Proof of Relationship (Ration Card / Marksheet / Birth Certificate)',
            details: lang === 'Hindi' ? 'जिसमें आवेदक और परिवार के मुखिया दोनों का नाम दर्ज हो।' : lang === 'Gujarati' ? 'જેમાં અરજદાર અને વડા બંનેનું નામ નોંધાયેલું હોય.' : 'Document proving relationship between applicant and HoF.',
            status: 'conditional',
            isPrimary: true
          },
          {
            id: 'hof-proof',
            name: lang === 'Hindi' ? 'परिवार के मुखिया का पता प्रमाण' : lang === 'Gujarati' ? 'પરિવારના વડાના સરનામાનો પુરાવો' : 'HoF Address Proof (Electricity Bill)',
            details: lang === 'Hindi' ? 'मुखिया के नाम पर वैध पता दस्तावेज़।' : lang === 'Gujarati' ? 'વડાના નામે માન્ય દસ્તાવેજ.' : 'Valid address document in HoF\'s name.',
            status: 'available',
            isPrimary: true
          }
        ]
      : [
          {
            id: 'standard-cert',
            name: lang === 'Hindi' ? 'यूआईडीएआई मानक प्रमाण पत्र (गजटेड अधिकारी / ग्राम प्रधान द्वारा जारी)' : lang === 'Gujarati' ? 'UIDAI સ્ટાન્ડર્ડ સર્ટિફિકેટ (સરપંચ / ગેઝેટેડ ઓફિસર દ્વારા)' : 'UIDAI Standard Certificate (Gazetted Officer / Village Head)',
            details: lang === 'Hindi' ? 'यूआईडीएआई प्रारूप पर मुहर और हस्ताक्षर युक्त प्रमाणपत्र (जारी होने से 3 माह मान्य)।' : lang === 'Gujarati' ? 'નિર્ધારિત ફોર્મેટ પર સહી-સિક્કા વાળો દાખલો (3 મહિના માન્ય).' : 'Signed and stamped certificate on official UIDAI format (valid for 3 months).',
            status: 'missing',
            isPrimary: true
          },
          {
            id: 'own-aadhaar',
            name: lang === 'Hindi' ? 'आवेदक का मौजूदा आधार कार्ड' : lang === 'Gujarati' ? 'અરજદારનું વર્તમાન આધાર કાર્ડ' : 'Applicant\'s Current Aadhaar Card',
            details: lang === 'Hindi' ? 'मूल आधार कार्ड।' : lang === 'Gujarati' ? 'મૂળ આધાર કાર્ડ.' : 'Original Aadhaar card.',
            status: 'available',
            isPrimary: true
          }
        ];

    const nextSteps = hasHeadConsent
      ? [
          lang === 'Hindi' ? 'myAadhaar पोर्टल पर "Head of Family (HoF) based Address Update" चुनें।' : lang === 'Gujarati' ? 'myAadhaar પોર્ટલ પર "Head of Family (HoF)" વિકલ્પ પસંદ કરો.' : 'Select "Head of Family (HoF) based Address Update" on myAadhaar portal.',
          lang === 'Hindi' ? 'परिवार के मुखिया का आधार नंबर और संबंध प्रमाण पत्र दर्ज करें।' : lang === 'Gujarati' ? 'પરિવારના વડાનો આધાર નંબર અને સંબંધનો પુરાવો અપલોડ કરો.' : 'Enter Head of Family\'s Aadhaar number and upload Proof of Relationship.',
          lang === 'Hindi' ? '₹50 शुल्क का भुगतान करें। मुखिया को 30 दिनों के भीतर अपने myAadhaar पोर्टल पर लॉगिन करके अनुरोध स्वीकार करना होगा।' : lang === 'Gujarati' ? '₹50 ફી ભરો. વડાએ પોતાના પોર્ટલ પર લોગિન કરી 30 દિવસમાં વિનંતી મંજૂર કરવી પડશે.' : 'Pay ₹50 fee. HoF must log in to myAadhaar within 30 days to approve request.'
        ]
      : [
          lang === 'Hindi' ? 'UIDAI की आधिकारिक वेबसाइट से "Certificate for Aadhaar Update" फॉर्म डाउनलोड करें।' : lang === 'Gujarati' ? 'UIDAI વેબસાઇટ પરથી સ્ટાન્ડર્ડ સર્ટિફિકેટ ફોર્મ ડાઉનલોડ કરો.' : 'Download the official UIDAI "Certificate for Aadhaar Update" format.',
          lang === 'Hindi' ? 'ग्राम प्रधान, तहसीलदार या राजपत्रित अधिकारी (Gazetted Officer Group A/B) से हस्ताक्षर और मुहर कराएं।' : lang === 'Gujarati' ? 'સરપંચ, તલાટી અથવા ગેઝેટેડ અધિકારીના સહી-સિક્કા કરાવો.' : 'Get it signed and stamped by a Gazetted Officer or Village Panchayat Head.',
          lang === 'Hindi' ? 'फॉर्म जारी होने की तारीख से 3 महीने के भीतर myAadhaar पर अपलोड करें या सेवा केंद्र जाएं।' : lang === 'Gujarati' ? 'દાખલો મળ્યાના 3 મહિનામાં અપલોડ કરો અથવા કેન્દ્ર પર આપો.' : 'Upload within 3 months of issuance on myAadhaar or visit an enrollment center.'
        ];

    const reply: Record<SupportedLanguage, string> = {
      Hindi: hasHeadConsent
        ? 'शानदार! आप यूआईडीएआई के "Head of Family (HoF)" नियम के तहत पता बदलने के लिए आवेदन कर सकते हैं। इसके लिए मुखिया का आधार, संबंध प्रमाण (जैसे राशन कार्ड या जन्म प्रमाण पत्र) और मुखिया द्वारा 30 दिनों के भीतर ऑनलाइन अनुमोदन अनिवार्य है (₹50 शुल्क, यूआईडीएआई सत्यापन के अधीन)। नीचे चेकलिस्ट देखें।'
        : 'यदि अपने नाम पर या परिवार के मुखिया का प्रमाण उपलब्ध नहीं है, तो आप राजपत्रित अधिकारी या ग्राम प्रधान द्वारा हस्ताक्षरित UIDAI मानक प्रमाण पत्र (3 महीने के लिए वैध) के साथ आवेदन कर सकते हैं (यूआईडीएआई सत्यापन के अधीन)। नीचे चेकलिस्ट देखें।',
      Gujarati: hasHeadConsent
        ? 'ઉત્તમ! તમે UIDAI ના "Head of Family (HoF)" નિયમ હેઠળ સરનામું બદલી શકો છો. આ માટે વડાનું આધાર, સંબંધનો પુરાવો (જેમ કે રેશનકાર્ડ) અને વડા દ્વારા 30 દિવસમાં ઓનલાઇન મંજૂરી જરૂરી છે (₹50 ફી, UIDAI ચકાસણીને આધીન). નીચે ચેકલિસ્ટ જુઓ.'
        : 'જો પોતાના નામે કે વડાનો પુરાવો ન હોય, તો તમે ગેઝેટેડ ઓફિસર અથવા સરપંચના સહી-સિક્કા વાળું UIDAI સ્ટાન્ડર્ડ સર્ટિફિકેટ (3 મહિના માન્ય) વાપરી શકો છો (UIDAI ચકાસણીને આધીન). નીચે ચેકલિસ્ટ જુઓ.',
      English: hasHeadConsent
        ? 'Great! Under UIDAI rules, you can apply using the Head of Family (HoF) based process. This conditionally requires your HoF\'s Aadhaar, a valid Proof of Relationship document (such as a ration card or marksheet), and the HoF\'s online consent within 30 days (₹50 fee, subject to UIDAI approval). Review your checklist below.'
        : 'If neither personal proof nor HoF consent is available, you can obtain a UIDAI Standard Certificate signed and stamped by a Gazetted Officer or Village Panchayat Head (valid for 3 months) for offline center submission, subject to UIDAI verification. Review your checklist below.'
    };

    return {
      replyText: reply[lang],
      nextState: {
        ...state,
        stage: 'completed',
        previousQuestionId: 'q-complete',
        answeredQuestions: { ...state.answeredQuestions, 'q-head-consent': hasHeadConsent ? 'yes' : 'no' },
        circumstances: { ...state.circumstances, hasHeadOfFamilyConsent: hasHeadConsent },
        personalizedDocuments: personalizedDocs,
        nextSteps
      }
    };
  }

  // Already completed: answer follow-ups without breaking context
  const completedReplies: Record<SupportedLanguage, string> = {
    Hindi: 'आपकी आधार पता अपडेट चेकलिस्ट पहले ही तैयार की जा चुकी है। आप नीचे दिए गए दस्तावेज़ों को सत्यापित कर सकते हैं या आधिकारिक myaadhaar.uidai.gov.in पर जा सकते हैं।',
    Gujarati: 'તમારી આધાર સરનામાની ચેકલિસ્ટ તૈયાર થઈ ગઈ છે. તમે નીચેના દસ્તાવેજો ચકાસી શકો છો અથવા myaadhaar.uidai.gov.in પર જઈ શકો છો.',
    English: 'Your Aadhaar address update checklist has been prepared. You can check off your documents below or proceed to myaadhaar.uidai.gov.in.'
  };

  return {
    replyText: completedReplies[lang],
    nextState: state
  };
}

function handleStandardServiceTurn(
  state: ConversationState,
  text: string,
  service: ServiceItem,
  lang: SupportedLanguage
): DialogueTurnResult {
  const isYes = detectAffirmative(text);
  const isNo = detectNegative(text);

  // Initial stage for standard services
  if (state.stage === 'initial') {
    const questions: Record<string, Record<SupportedLanguage, string>> = {
      'non-creamy-layer': {
        Hindi: 'ओबीसी नॉन-क्रीमी लेयर प्रमाण पत्र के लिए: क्या आपके पास पिछले 3 वर्षों का आय प्रमाण या आईटीआर उपलब्ध है?',
        Gujarati: 'નોન-ક્રીમી લેયર પ્રમાણપત્ર માટે: શું તમારી પાસે છેલ્લા 3 વર્ષનો આવકનો દાખલો અથવા આઈટીઆર છે?',
        English: 'For Non-Creamy Layer Certificate: Do you have family income proof or ITR for the last 3 consecutive years?'
      },
      'birth-certificate': {
        Hindi: 'जन्म प्रमाण पत्र के लिए: क्या जन्म के समय अस्पताल द्वारा दी गई मूल डिस्चार्ज स्लिप आपके पास उपलब्ध है?',
        Gujarati: 'જન્મ પ્રમાણપત્ર માટે: શું હોસ્પિટલ દ્વારા અપાયેલી મૂળ જન્મ સ્લિપ તમારી પાસે ઉપલબ્ધ છે?',
        English: 'For Birth Certificate: Do you have the original hospital discharge birth slip?'
      },
      'ration-card-update': {
        Hindi: 'राशन कार्ड अपडेट के लिए: क्या आपके पास मूल राशन कार्ड और नए सदस्य का आधार कार्ड उपलब्ध है?',
        Gujarati: 'રેશનકાર્ડ માટે: શું તમારી પાસે મૂળ રેશનકાર્ડ અને નવા સભ્યનું આધાર કાર્ડ છે?',
        English: 'For Ration Card Update: Do you have the original ration card and the new member\'s Aadhaar card?'
      },
      'electricity-bill-assistance': {
        Hindi: 'बिजली बिल सहायता के लिए: क्या आपके पास 11-अंकों का उपभोक्ता नंबर और परिसर स्वामित्व या किराया अनुबंध उपलब्ध है?',
        Gujarati: 'વીજળી બિલ માટે: શું તમારી પાસે 11-અંકનો ગ્રાહક નંબર અને મિલકત માલિકી અથવા ભાડા કરાર છે?',
        English: 'For Electricity Bill Assistance: Do you have the 11-digit consumer number and premises ownership or rent agreement?'
      }
    };

    const q = questions[service.id]?.[lang] || `For ${service.title}: Do you have the primary required documents ready?`;

    return {
      replyText: q,
      nextState: {
        ...state,
        serviceId: service.id,
        stage: 'asking-own-proof',
        previousQuestionId: 'q-std-proof',
        personalizedDocuments: (service.requiredDocuments || []).map((doc, idx) => ({ id: `${service.id}-doc-${idx}`, name: doc.name, details: doc.details, status: 'unconfirmed', isPrimary: doc.isPrimary })),
        nextSteps: (service.applicationProcess || []).map(s => s.description || (s as any).text || String(s))
      }
    };
  }

  // Completing standard service dialogue
  if (!isYes && !isNo) {
    const clarify: Record<SupportedLanguage, string> = {
      Hindi: `कृपया स्पष्ट करें: क्या आपके पास ${service.title} के लिए आवश्यक प्राथमिक दस्तावेज़ उपलब्ध हैं? कृपया हाँ या ना में बताएं।`,
      Gujarati: `કૃપા કરીને સ્પષ્ટ કરો: શું તમારી પાસે ${service.title} માટે જરૂરી મુખ્ય દસ્તાવેજ ઉપલબ્ધ છે? કૃપા કરીને હા કે ના માં જણાવો.`,
      English: `Please clarify with yes or no: Do you have the primary required documents ready for ${service.title}?`
    };
    return {
      replyText: clarify[lang],
      nextState: state,
      isClarification: true
    };
  }

  const hasProof = isYes;

  // When citizen lacks the primary required document, provide exact actionable steps to apply/obtain it
  if (!hasProof) {
    const missingGuidance = getMissingDocumentGuidance(service.id, lang);
    return {
      replyText: missingGuidance.replyText,
      nextState: {
        ...state,
        stage: 'completed',
        previousQuestionId: 'q-complete',
        answeredQuestions: { ...state.answeredQuestions, 'q-std-proof': 'no' },
        circumstances: { ...state.circumstances, hasOwnProof: false },
        personalizedDocuments: missingGuidance.docs,
        nextSteps: missingGuidance.nextSteps
      }
    };
  }

  const docsList = service.requiredDocuments || [];
  const personalizedDocs: PersonalizedDocumentItem[] = docsList.map((doc, idx) => ({
    id: `${service.id}-doc-${idx}`,
    name: doc.name,
    details: doc.details,
    status: idx === 0 ? 'available' : 'unconfirmed',
    isPrimary: doc.isPrimary
  }));

  const stepsList = service.applicationProcess || [];
  const nextSteps = stepsList.map(s => s.description || (s as any).text || String(s));

  const replyText: Record<SupportedLanguage, string> = {
    Hindi: `बहुत अच्छा! आपकी ${service.title} चेकलिस्ट तैयार है। आपके प्राथमिक दस्तावेज़ उपलब्ध हैं। नीचे दी गई चेकलिस्ट के अनुसार पोर्टल पर आवेदन करें।`,
    Gujarati: `ખૂબ સરસ! તમારી ${service.title} ચેકલિસ્ટ તૈયાર છે. તમારા પ્રાથમિક દસ્તાવેજો ઉપલબ્ધ છે. નીચે આપેલ માર્ગદર્શન મુજબ અરજી કરો.`,
    English: `Great! Your personalized checklist for ${service.title} is ready with your primary documents verified. You can now follow the steps below.`
  };

  return {
    replyText: replyText[lang] || `Your checklist for ${service.title} has been updated below.`,
    nextState: {
      ...state,
      stage: 'completed',
      previousQuestionId: 'q-complete',
      answeredQuestions: { ...state.answeredQuestions, 'q-std-proof': 'yes' },
      circumstances: { ...state.circumstances, hasOwnProof: true },
      personalizedDocuments: personalizedDocs,
      nextSteps
    }
  };
}

function getMissingDocumentGuidance(
  serviceId: string,
  lang: SupportedLanguage
): {
  replyText: string;
  docs: PersonalizedDocumentItem[];
  nextSteps: string[];
} {
  switch (serviceId) {
    case 'birth-certificate': {
      const replyText: Record<SupportedLanguage, string> = {
        Hindi: 'यदि आपके पास अस्पताल की डिस्चार्ज स्लिप नहीं है, तो दो विकल्प हैं: 1. यदि जन्म अस्पताल में हुआ था, तो अस्पताल के मेडिकल रिकॉर्ड विभाग (MRD) से माता के प्रवेश विवरण देकर प्रमाणित डुप्लीकेट बर्थ स्लिप प्राप्त करें। 2. यदि जन्म घर पर हुआ था या अस्पताल बंद है, तो रजिस्ट्रार/नगर पालिका से नॉन-अवेलेबिलिटी सर्टिफिकेट (NAC) प्राप्त करें, नोटरी हलफनामा तैयार करें और एसडीएम (SDM) से धारा 13(3) के तहत विलंबित जन्म पंजीकरण आदेश प्राप्त करें। नीचे आपकी चरणबद्ध प्रक्रिया और चेकलिस्ट तैयार है।',
        Gujarati: 'જો તમારી પાસે હોસ્પિટલની જન્મ ડિસ્ચાર્જ સ્લિપ ન હોય, તો બે રસ્તા છે: 1. જો જન્મ હોસ્પિટલમાં થયો હોય, તો હોસ્પિટલના રેકોર્ડ વિભાગ (MRD) માંથી માતાની વિગતો આપીને પ્રમાણિત ડુપ્લિકેટ બર્થ સ્લિપ મેળવો. 2. જો ઘરે જન્મ થયો હોય કે હોસ્પિટલ બંધ હોય, તો સ્થાનિક રજિસ્ટ્રાર પાસેથી નોન-અવેલેબિલિટી સર્ટિફિકેટ (NAC) મેળવો, સોગંદનામું કરો અને એસડીએમ (SDM) પાસેથી વિલંબિત જન્મ નોંધણી હુકમ કરાવો. નીચે વિગતવાર ચેકલિસ્ટ તૈયાર છે.',
        English: 'If you do not have the hospital discharge slip, here are the official procedures: 1. If delivered in a hospital, visit the Medical Records Department (MRD) with mother admission date and parents\' Aadhaar to request a certified duplicate discharge slip. 2. If a home birth or hospital records are untraceable, obtain a Non-Availability Certificate (NAC) from the local Registrar, prepare a notarized birth affidavit, and obtain an SDM delayed birth registration order under Section 13(3) of the RBD Act. I have prepared your step-by-step checklist below.'
      };

      const docs: PersonalizedDocumentItem[] = [
        {
          id: 'birth-missing-slip',
          name: lang === 'Hindi' ? 'अस्पताल डुप्लीकेट डिस्चार्ज स्लिप / फॉर्म 1' : lang === 'Gujarati' ? 'હોસ્પિટલ ડુપ્લિકેટ ડિસ્ચાર્જ સ્લિપ / ફોર્મ 1' : 'Hospital Duplicate Discharge Slip / Form 1 Birth Intimation',
          details: lang === 'Hindi' ? 'अस्पताल के मेडिकल रिकॉर्ड विभाग (MRD) से माता के प्रवेश विवरण देकर प्राप्त करें।' : lang === 'Gujarati' ? 'હોસ્પિટલના MRD વિભાગમાંથી માતાની વિગતો આપીને મેળવો.' : 'Apply at hospital Medical Records Department (MRD) with mother admission date and parents\' Aadhaar.',
          status: 'missing',
          isPrimary: true
        },
        {
          id: 'birth-parents-id',
          name: lang === 'Hindi' ? 'माता-पिता का आधार कार्ड और विवाह प्रमाण पत्र' : lang === 'Gujarati' ? 'માતા-પિતાનું આધાર કાર્ડ અને લગ્ન નોંધણી દાખલો' : 'Parents\' Aadhaar Cards & Marriage Certificate',
          details: lang === 'Hindi' ? 'माता-पिता की पहचान और संबंध सत्यापन हेतु।' : lang === 'Gujarati' ? 'માતા-પિતાની ઓળખ અને સંબંધની ચકાસણી માટે.' : 'Identity and parentage verification documents.',
          status: 'available',
          isPrimary: true
        },
        {
          id: 'birth-nac',
          name: lang === 'Hindi' ? 'नॉन-अवेलेबिलिटी सर्टिफिकेट (NAC / अप्राप्यता प्रमाण पत्र)' : lang === 'Gujarati' ? 'નોન-અવેલેબિલિટી સર્ટિફિકેટ (NAC)' : 'Non-Availability Certificate (NAC)',
          details: lang === 'Hindi' ? 'यदि 1 वर्ष से अधिक समय से जन्म पंजीकृत नहीं है, तो नगर पालिका/तहसील रजिस्ट्रार से प्राप्त करें।' : lang === 'Gujarati' ? 'જો 1 વર્ષ પછી નોંધણી ન હોય, તો સ્થાનિક રજિસ્ટ્રાર પાસેથી મેળવો.' : 'Issued by Municipal Corporation / Taluka Registrar if birth was unrecorded after 1 year.',
          status: 'conditional'
        },
        {
          id: 'birth-sdm-order',
          name: lang === 'Hindi' ? 'एसडीएम (SDM) विलंबित जन्म पंजीकरण आदेश और शपथ पत्र' : lang === 'Gujarati' ? 'એસડીએમ (SDM) વિલંબિત જન્મ નોંધણી હુકમ અને સોગંદનામું' : 'SDM Delayed Birth Registration Order & Notarized Affidavit',
          details: lang === 'Hindi' ? 'आरबीडी अधिनियम की धारा 13(3) के तहत उप-विभागीय मजिस्ट्रेट द्वारा जारी आदेश।' : lang === 'Gujarati' ? 'RBD કાયદાની કલમ 13(3) હેઠળ એક્ઝિક્યુટિવ મેજિસ્ટ્રેટનો હુકમ.' : 'Executive Magistrate / SDM order required under Section 13(3) of RBD Act if hospital slip is unavailable.',
          status: 'conditional'
        }
      ];

      const nextSteps = [
        lang === 'Hindi' ? 'अस्पताल से डुप्लीकेट स्लिप मांगें: जिस अस्पताल में जन्म हुआ, वहां के मेडिकल रिकॉर्ड विभाग (MRD) में माता के प्रवेश विवरण देकर प्रमाणित डुप्लीकेट स्लिप का आवेदन करें।' : lang === 'Gujarati' ? 'હોસ્પિટલમાંથી ડુપ્લિકેટ સ્લિપ મેળવો: જન્મ હોસ્પિટલના MRD વિભાગમાં માતાની વિગતો આપીને પ્રમાણિત ડુપ્લિકેટ સ્લિપ મેળવો.' : 'Request Hospital Duplicate Slip: Visit the Medical Records Department (MRD) of the delivery hospital with mother\'s admission details to request a certified duplicate discharge slip.',
        lang === 'Hindi' ? 'यदि घर पर जन्म हुआ या स्लिप अप्राप्य है: स्थानीय नगर निगम या ग्राम पंचायत रजिस्ट्रार से नॉन-अवेलेबिलिटी सर्टिफिकेट (NAC) प्राप्त करें।' : lang === 'Gujarati' ? 'જો ઘરે જન્મ થયો હોય: સ્થાનિક નગરપાલિકા કે તલાટી પાસેથી નોન-અવેલેબિલિટી સર્ટિફિકેટ (NAC) મેળવો.' : 'If Home Birth or Slip Untraceable: Apply for a Non-Availability Certificate (NAC) at the local Municipal Corporation or Gram Panchayat Registrar.',
        lang === 'Hindi' ? 'नोटरी शपथ पत्र तैयार कराएं: ₹50 के स्टांप पेपर पर बच्चे के जन्म की तारीख, समय, स्थान और माता-पिता के विवरण का शपथ पत्र तैयार करें।' : lang === 'Gujarati' ? 'નોટરી સોગંદનામું કરો: ₹50 સ્ટેમ્પ પેપર પર બાળકની જન્મ તારીખ, સમય, સ્થળ અને માતા-પિતાની વિગતો દર્શાવતું સોગંદનામું કરાવો.' : 'Draft Sworn Birth Affidavit: Prepare a notarized affidavit on stamp paper stating the child\'s exact date, time, place of birth, and parents\' identity.',
        lang === 'Hindi' ? 'एसडीएम (SDM) से आदेश प्राप्त करें: हलफनामा और NAC उप-मंडल मजिस्ट्रेट कार्यालय में जमा करके धारा 13(3) के तहत आदेश प्राप्त करें।' : lang === 'Gujarati' ? 'એસડીએમ (SDM) હુકમ મેળવો: સોગંદનામું અને NAC જમા કરાવી કલમ 13(3) હેઠળ વિલંબિત નોંધણીનો હુકમ મેળવો.' : 'Obtain SDM Order (Section 13(3)): Submit the affidavit and NAC to the Sub-Divisional Magistrate (SDM) / Executive Magistrate for a delayed registration order.',
        lang === 'Hindi' ? 'रजिस्ट्रार कार्यालय में जमा करें: डुप्लीकेट स्लिप या एसडीएम आदेश को crsorgi.gov.in पर अपलोड करें या वार्ड रजिस्ट्रार को देकर आधिकारिक जन्म प्रमाण पत्र प्राप्त करें।' : lang === 'Gujarati' ? 'સત્તાવાર પોર્ટલ પર અરજી કરો: ડુપ્લિકેટ સ્લિપ અથવા એસડીએમ હુકમ crsorgi.gov.in પર જમા કરી જન્મ દાખલો મેળવો.' : 'Submit on Civil Registration System: Submit the duplicate slip or SDM order on crsorgi.gov.in or at the Ward Registrar office to receive the official Birth Certificate.'
      ];

      return { replyText: replyText[lang], docs, nextSteps };
    }

    case 'non-creamy-layer': {
      const replyText: Record<SupportedLanguage, string> = {
        Hindi: 'यदि आपके पास परिवार का आय प्रमाण पत्र या आईटीआर नहीं है, तो आपको पहले तलाटी आय प्रमाण पत्र (Form 8) बनवाना होगा। इसके लिए 3 वर्ष का आय शपथ पत्र और बिजली बिल स्थानीय तलाटी या डिजिटल गुजरात पोर्टल पर जमा करें। प्रमाण पत्र मिलने के बाद आप नॉन-क्रीमी लेयर के लिए आवेदन कर सकते हैं। नीचे चेकलिस्ट देखें।',
        Gujarati: 'જો તમારી પાસે આવકનો દાખલો કે આઈટીઆર ન હોય, તો પહેલાં તલાટી આવકનો દાખલો (Form 8) મેળવવો પડશે. 3 વર્ષનું સોગંદનામું અને વીજળી બિલ સાથે તલાટી અથવા ડિજિટલ ગુજરાત પર અરજી કરો. દાખલો મળ્યા પછી નોન-ક્રીમી લેયર માટે અરજી કરો. નીચે ચેકલિસ્ટ જુઓ.',
        English: 'If you do not have family income proof or ITR, you must obtain an official Talati/Tahsildar Income Certificate (Form 8) first. Submit a 3-year income affidavit, bank statements, and electricity bill to the local Talati or on Digital Gujarat. Once Form 8 is issued, you can apply for your Non-Creamy Layer certificate. Check your step-by-step checklist below.'
      };

      const docs: PersonalizedDocumentItem[] = [
        {
          id: 'ncl-income-cert',
          name: lang === 'Hindi' ? 'तलाटी / तहसीलदार आय प्रमाण पत्र (Form 8)' : lang === 'Gujarati' ? 'તલાટી / મામલતદાર આવકનો દાખલો (Form 8)' : 'Talati / Tahsildar Income Certificate (Form 8)',
          details: lang === 'Hindi' ? 'सभी स्रोतों से परिवार की वार्षिक आय ₹8 लाख से कम प्रमाणित करने वाला दस्तावेज़।' : lang === 'Gujarati' ? 'પરિવારની વાર્ષિક આવક ₹8 લાખથી ઓછી હોવાનું પ્રમાણપત્ર.' : 'Certifying family annual gross income from all sources is under ₹8 Lakh.',
          status: 'missing',
          isPrimary: true
        },
        {
          id: 'ncl-affidavit',
          name: lang === 'Hindi' ? 'पारिवारिक आय नोटरी शपथ पत्र (3 वर्ष)' : lang === 'Gujarati' ? 'કૌટુંબિક આવક સોગંદનામું (3 વર્ષ)' : 'Family Income Notarized Affidavit (3 Years)',
          details: lang === 'Hindi' ? 'पिछले 3 वित्तीय वर्षों की कृषि और गैर-कृषि आय की स्व-घोषणा।' : lang === 'Gujarati' ? 'છેલ્લા 3 વર્ષની આવક દર્શાવતું સ્ટેમ્પ પેપર પર સોગંદનામું.' : 'Declaring 3 consecutive financial years agricultural and non-agricultural earnings.',
          status: 'conditional'
        },
        {
          id: 'ncl-caste-proof',
          name: lang === 'Hindi' ? 'जाति प्रमाण (स्कूल लीविंग सर्टिफिकेट / पिता का जाति प्रमाण पत्र)' : lang === 'Gujarati' ? 'જાતિનો પુરાવો (શાળા છોડ્યાનું પ્રમાણપત્ર / પિતાનો જાતિ દાખલો)' : 'Caste Proof (School Leaving Certificate / Father\'s Caste Certificate)',
          details: lang === 'Hindi' ? 'ओबीसी/एसईबीसी श्रेणी की पात्रता सत्यापित करने हेतु।' : lang === 'Gujarati' ? 'OBC/SEBC જાતિની ચકાસણી માટે.' : 'Verifying OBC/SEBC category entitlement.',
          status: 'available',
          isPrimary: true
        },
        {
          id: 'ncl-ration-card',
          name: lang === 'Hindi' ? 'राशन कार्ड और बिजली का बिल' : lang === 'Gujarati' ? 'રેશનકાર્ડ અને વીજળી બિલ' : 'Ration Card & Electricity Bill',
          details: lang === 'Hindi' ? 'स्थानीय निवास और परिवार के सदस्यों के सत्यापन हेतु।' : lang === 'Gujarati' ? 'રહેઠાણ અને સભ્યોની ચકાસણી માટે.' : 'Residential and family member verification.',
          status: 'available'
        }
      ];

      const nextSteps = [
        lang === 'Hindi' ? '3 वर्ष का आय शपथ पत्र तैयार करें: गैर-न्यायिक स्टांप पेपर पर पिछले 3 वित्तीय वर्षों की पारिवारिक सकल आय का शपथ पत्र तैयार करें।' : lang === 'Gujarati' ? '3 વર્ષનું આવક સોગંદનામું કરાવો: સ્ટેમ્પ પેપર પર છેલ્લા 3 વર્ષની કૌટુંબિક આવક દર્શાવતું સોગંદનામું કરાવો.' : 'Prepare 3-Year Income Affidavit: Draft a sworn income declaration on non-judicial stamp paper declaring family earnings for the last 3 financial years.',
        lang === 'Hindi' ? 'तलाटी आय प्रमाण पत्र हेतु आवेदन करें: शपथ पत्र, बिजली बिल और बैंक पासबुक स्थानीय तलाटी या digitalgujarat.gov.in पर जमा करें।' : lang === 'Gujarati' ? 'તલાટી આવકના દાખલા માટે અરજી કરો: સોગંદનામું અને વીજળી બિલ digitalgujarat.gov.in અથવા તલાટી કચેરીમાં જમા કરો.' : 'Apply for Talati Income Certificate: Submit the affidavit, electricity bill, and bank statements to the local Talati or on digitalgujarat.gov.in.',
        lang === 'Hindi' ? 'स्थानीय पंचनामा और जांच: राजस्व निरीक्षक/तलाटी द्वारा स्थानीय जांच उपरांत Form 8 आय प्रमाण पत्र जारी किया जाएगा।' : lang === 'Gujarati' ? 'પંચનામું અને દાખલો: તલાટી સ્થળ તપાસ કરી સત્તાવાર Form 8 આવકનો દાખલો આપશે.' : 'Field Inquiry & Form 8 Issuance: Revenue inspector / Talati conducts panchnama and issues the official Form 8 Income Certificate.',
        lang === 'Hindi' ? 'नॉन-क्रीमी लेयर हेतु आवेदन करें: Form 8 और स्कूल लीविंग सर्टिफिकेट के साथ डिजिटल गुजरात या जन सेवा केंद्र पर NCL आवेदन जमा करें।' : lang === 'Gujarati' ? 'NCL માટે અરજી કરો: Form 8 અને શાળા છોડ્યાના દાખલા સાથે જન સેવા કેન્દ્ર અથવા ડિજિટલ ગુજરાત પર અરજી કરો.' : 'Apply for Non-Creamy Layer (NCL): Submit Form 8 with your school leaving caste certificate on Digital Gujarat or at the Jan Seva Kendra.'
      ];

      return { replyText: replyText[lang], docs, nextSteps };
    }

    case 'ration-card-update': {
      const replyText: Record<SupportedLanguage, string> = {
        Hindi: 'राशन कार्ड में सदस्य जोड़ने के लिए यदि नाम विलोपन (Deletion) प्रमाण पत्र नहीं है, तो पहले पैतृक राशन कार्ड से नाम कटवाने का प्रमाण पत्र (वराई/निकाल) तालुका खाद्य एवं आपूर्ति कार्यालय से प्राप्त करें। इसके बाद विवाह प्रमाण पत्र और आधार के साथ नए कार्ड में नाम जुड़वाएं। नीचे विस्तृत चरण और चेकलिस्ट देखें।',
        Gujarati: 'રેશનકાર્ડમાં નામ ઉમેરવા માટે જો નામ કમી કર્યાનો દાખલો ન હોય, તો પહેલાં જૂના રેશનકાર્ડમાંથી નામ કમીનું સર્ટિફિકેટ (વરાઈ/નિકાલ) તાલુકા પુરવઠા કચેરીમાંથી મેળવવું પડશે. ત્યારબાદ નવા કાર્ડમાં નામ ઉમેરી શકાશે. નીચે વિગતો જુઓ.',
        English: 'To add a member without a deletion certificate, you must first apply for a Name Deletion Certificate (Surrender Certificate/Varai) from the parental ration card at the Taluka Food & Civil Supplies office. With that deletion certificate, marriage certificate, and Aadhaar, you can add them to the new card. See the detailed steps below.'
      };

      const docs: PersonalizedDocumentItem[] = [
        {
          id: 'ration-deletion-cert',
          name: lang === 'Hindi' ? 'पैतृक राशन कार्ड नाम विलोपन प्रमाण पत्र (वराई/निकाल)' : lang === 'Gujarati' ? 'જૂના રેશનકાર્ડમાંથી નામ કમી કર્યાનો દાખલો (વરાઈ/નિકાલ)' : 'Parental Ration Card Surrender/Deletion Certificate (Varai)',
          details: lang === 'Hindi' ? 'पैतृक तालुका खाद्य एवं आपूर्ति कार्यालय से प्राप्त करें।' : lang === 'Gujarati' ? 'માતા-પિતાની તાલુકા પુરવઠા કચેરીમાંથી મેળવો.' : 'Obtained from parental Taluka Food & Civil Supplies Office to confirm name removal.',
          status: 'missing',
          isPrimary: true
        },
        {
          id: 'ration-marriage-cert',
          name: lang === 'Hindi' ? 'विवाह प्रमाण पत्र या संबंध शपथ पत्र' : lang === 'Gujarati' ? 'લગ્ન નોંધણી પ્રમાણપત્ર અથવા સોગંદનામું' : 'Marriage Certificate / Notarized Relationship Affidavit',
          details: lang === 'Hindi' ? 'परिवार के मुखिया के साथ संबंध प्रमाणित करने हेतु।' : lang === 'Gujarati' ? 'પરિવારના વડા સાથે સંબંધ સાબિત કરવા માટે.' : 'Proving relationship with existing household head.',
          status: 'conditional'
        },
        {
          id: 'ration-member-aadhaar',
          name: lang === 'Hindi' ? 'नए सदस्य का आधार कार्ड' : lang === 'Gujarati' ? 'નવા સભ્યનું આધાર કાર્ડ' : 'New Member\'s Aadhaar Card',
          details: lang === 'Hindi' ? 'पहचान और बायोमेट्रिक प्रमाणीकरण हेतु।' : lang === 'Gujarati' ? 'ઓળખ અને આધાર ચકાસણી માટે.' : 'Original Aadhaar of the member being added.',
          status: 'available',
          isPrimary: true
        },
        {
          id: 'ration-current-card',
          name: lang === 'Hindi' ? 'मौजूदा पारिवारिक राशन कार्ड' : lang === 'Gujarati' ? 'હાલનું કૌટુંબિક રેશનકાર્ડ' : 'Existing Family Ration Card',
          details: lang === 'Hindi' ? 'जिसमें नया सदस्य जोड़ा जाना है।' : lang === 'Gujarati' ? 'જેમાં નવો સભ્ય ઉમેરવાનો છે.' : 'Active ration card to which the member will be added.',
          status: 'available'
        }
      ];

      const nextSteps = [
        lang === 'Hindi' ? 'पैतृक कार्ड से नाम विलोपन आवेदन: विवाह प्रमाण पत्र और आधार के साथ पैतृक तालुका आपूर्ति कार्यालय में नाम कटवाने का आवेदन जमा करें।' : lang === 'Gujarati' ? 'નામ કમી માટે અરજી: લગ્ન દાખલા સાથે જૂની તાલુકા કચેરીમાં નામ કમી કરવાની અરજી આપો.' : 'Apply for Name Deletion from Parental Card: Submit an application with marriage certificate at the parental Taluka Food Office to delete the member\'s name.',
        lang === 'Hindi' ? 'विलोपन प्रमाण पत्र (वराई) प्राप्त करें: पैतृक राशन कार्ड से नाम हटने का आधिकारिक प्रमाण पत्र प्राप्त करें।' : lang === 'Gujarati' ? 'વરાઈ/નિકાલ મેળવો: રેશનકાર્ડમાંથી નામ કમી થયાનું સત્તાવાર સર્ટિફિકેટ મેળવો.' : 'Obtain Deletion Certificate (Varai/Nikal): Collect the official surrender slip confirming removal from the previous household card.',
        lang === 'Hindi' ? 'नाम जोड़ने हेतु आवेदन (Form 3): राज्य खाद्य पोर्टल पर विलोपन प्रमाण पत्र, विवाह प्रमाण पत्र और आधार के साथ ऑनलाइन आवेदन करें।' : lang === 'Gujarati' ? 'નામ ઉમેરવા અરજી કરો (Form 3): પુરવઠા પોર્ટલ પર વરાઈ, લગ્ન દાખલો અને આધાર સાથે ઓનલાઇન ફોર્મ ભરો.' : 'Apply for Member Addition (Form 3): Submit application online on State Food Portal or at the Taluka office with deletion slip, marriage certificate, and Aadhaar.',
        lang === 'Hindi' ? 'बायोमेट्रिक सत्यापन: परिवार के मुखिया के बायोमेट्रिक/ओटीपी सत्यापन उपरांत आपूर्ति निरीक्षक नया राशन कार्ड अपडेट करेंगे।' : lang === 'Gujarati' ? 'બાયોમેટ્રિક ચકાસણી: વડાના OTP/બાયોમેટ્રિક બાદ પુરવઠા નિરીક્ષક રેશનકાર્ડ અપડેટ કરશે.' : 'Biometric Verification & Endorsement: Head of family verifies with biometric/OTP; Food Inspector issues updated ration card endorsement.'
      ];

      return { replyText: replyText[lang], docs, nextSteps };
    }

    case 'electricity-bill-assistance':
    default: {
      const replyText: Record<SupportedLanguage, string> = {
        Hindi: 'यदि आपके पास पंजीकृत स्वामित्व विलेख या किराया अनुबंध नहीं है, तो आप संपत्ति मालिक से ₹100 के स्टांप पर एनओसी (NOC), नोटरीकृत किराया हलफनामा और पिछले बिजली बिल की कॉपी के साथ नाम स्थानांतरण के लिए आवेदन कर सकते हैं। नीचे विस्तृत चेकलिस्ट देखें।',
        Gujarati: 'જો તમારી પાસે રજિસ્ટર્ડ દસ્તાવેજ કે ભાડા કરાર ન હોય, તો તમે મકાનમાલિકના ₹100 સ્ટેમ્પ પર સંમતિપત્ર (NOC), સોગંદનામું અને જૂના વીજળી બિલ સાથે મીટર ટ્રાન્સફર માટે અરજી કરી શકો છો. નીચે ચેકલિસ્ટ જુઓ.',
        English: 'If you do not have a registered property deed or lease agreement, you can apply for electricity name transfer using a notarized rent agreement accompanied by an owner No Objection Certificate (NOC) on stamp paper and latest bill copy (or Legal Heir certificate if inherited). I have updated your step-by-step checklist below.'
      };

      const docs: PersonalizedDocumentItem[] = [
        {
          id: 'elec-rent-affidavit',
          name: lang === 'Hindi' ? 'नोटरीकृत किराया हलफनामा और मालिक एनओसी (NOC)' : lang === 'Gujarati' ? 'સોગંદનામું અને મકાનમાલિક સંમતિપત્ર (NOC)' : 'Notarized Rent Affidavit & Landlord NOC',
          details: lang === 'Hindi' ? '₹100 के स्टांप पेपर पर मालिक की सहमति और पहचान प्रमाण के साथ।' : lang === 'Gujarati' ? '₹100 સ્ટેમ્પ પેપર પર માલિકની ઓળખ અને સંમતિ સાથે.' : '₹100 stamp rent affidavit with landlord\'s electricity bill copy and photo ID.',
          status: 'missing',
          isPrimary: true
        },
        {
          id: 'elec-heir-cert',
          name: lang === 'Hindi' ? 'वारिसदार प्रमाण पत्र (यदि पूर्व उपभोक्ता का देहांत हुआ हो)' : lang === 'Gujarati' ? 'વારસાઈ સર્ટિફિકેટ (જો જૂના ગ્રાહકનું અવસાન થયું હોય)' : 'Legal Heir Certificate / Mutation',
          details: lang === 'Hindi' ? 'पैतृक संपत्ति के मीटर स्थानांतरण हेतु सभी वारिसों की सहमति।' : lang === 'Gujarati' ? 'તમામ વારસદારોની સંમતિ સાથે પેઢીનામું.' : 'Required if previous connection holder is deceased.',
          status: 'conditional'
        },
        {
          id: 'elec-prev-bill',
          name: lang === 'Hindi' ? 'नवीनतम बिजली बिल और 11-अंकों का उपभोक्ता नंबर' : lang === 'Gujarati' ? 'છેલ્લું વીજળી બિલ અને 11-અંકનો ગ્રાહક નંબર' : 'Recent Electricity Bill & 11-digit Consumer No',
          details: lang === 'Hindi' ? 'शून्य बकाया (No Dues) प्रमाणित करने हेतु।' : lang === 'Gujarati' ? 'બાકી રકમ ન હોવાની ચકાસણી માટે.' : 'Proving zero pending power charges on connection.',
          status: 'available',
          isPrimary: true
        },
        {
          id: 'elec-applicant-id',
          name: lang === 'Hindi' ? 'आवेदक का आधार कार्ड या पहचान पत्र' : lang === 'Gujarati' ? 'અરજદારનું આધાર કાર્ડ અથવા ઓળખ પુરાવો' : 'Applicant\'s Aadhaar / Voter ID',
          details: lang === 'Hindi' ? 'स्व-सत्यापित पहचान प्रमाण पत्र।' : lang === 'Gujarati' ? 'સ્વ-પ્રમાણિત ઓળખ પુરાવો.' : 'Self-attested identity proof.',
          status: 'available'
        }
      ];

      const nextSteps = [
        lang === 'Hindi' ? 'एनओसी / किराया हलफनामा तैयार कराएं: परिसर मालिक से ₹100 के स्टांप पर लिखित एनओसी लें या वारिसदार प्रमाण पत्र प्राप्त करें।' : lang === 'Gujarati' ? 'NOC / સોગંદનામું તૈયાર કરો: મકાનમાલિક પાસેથી ₹100 સ્ટેમ્પ પર સંમતિપત્ર લો અથવા વારસાઈ દાખલો મેળવો.' : 'Prepare Stamp NOC / Rent Affidavit: Obtain written NOC on ₹100 stamp paper from premises owner with owner\'s ID copy, or obtain Legal Heir certificate.',
        lang === 'Hindi' ? 'बकाया बिल का सत्यापन: सुनिश्चित करें कि 11-अंकों के उपभोक्ता नंबर पर कोई पिछला बिजली बिल बकाया न हो।' : lang === 'Gujarati' ? 'બાકી રકમ તપાસો: ખાતરી કરો કે 11-અંકના ગ્રાહક નંબર પર કોઈ પાછલી રકમ બાકી નથી.' : 'Verify Zero Arrears: Check that all previous outstanding dues on the 11-digit consumer number are fully paid.',
        lang === 'Hindi' ? 'वायरिंग टेस्ट रिपोर्ट प्राप्त करें: सरकारी लाइसेंस प्राप्त इलेक्ट्रिकल ठेकेदार से इंस्टॉलेशन टेस्ट रिपोर्ट प्राप्त करें।' : lang === 'Gujarati' ? 'વાયરિંગ ટેસ્ટ રિપોર્ટ મેળવો: લાયસન્સ ધરાવતા ઇલેક્ટ્રિકલ કોન્ટ્રાક્ટર પાસેથી ટેસ્ટ રિપોર્ટ મેળવો.' : 'Obtain Contractor Test Report: Get a wiring installation test report signed by a licensed government electrical contractor.',
        lang === 'Hindi' ? 'A-1 फॉर्म जमा करें: डिस्कॉम पोर्टल (UGVCL/DGVCL/MGVCL/PGVCL) या उप-संभाग कार्यालय में क्षतिपूर्ति बांड (Indemnity Bond) और शुल्क के साथ आवेदन करें।' : lang === 'Gujarati' ? 'A-1 ફોર્મ જમા કરો: વીજ કંપનીની પેટા કચેરીમાં A-1 ફોર્મ, બોન્ડ અને ટ્રાન્સફર ફી સાથે અરજી જમા કરો.' : 'Submit A-1 Form to DISCOM: Apply online on DISCOM portal (UGVCL/DGVCL/MGVCL/PGVCL) or visit sub-division office with A-1 form, indemnity bond, and transfer fee.'
      ];

      return { replyText: replyText[lang], docs, nextSteps };
    }
  }
}
