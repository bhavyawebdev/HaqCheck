import type { ServiceItem } from '../types.ts';
import type { SupportedLanguage } from './multilingualAssistant.ts';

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

export function detectNegative(text: string): boolean {
  const lower = text.toLowerCase().trim();
  const latinMatch = /\b(no|nope|not|dont|nahi|nahin|na|nathi|not available|missing|never|false)\b/i.test(lower);
  const indicMatch = /(?:^|[\s,!?])(गलत|नहीं|ना|नही|ના|નથી|નથી મારી પાસે|ખબર નથી)(?:$|[\s,!?])/i.test(lower);
  return latinMatch || indicMatch;
}

export function detectAffirmative(text: string): boolean {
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
  if (/(aadhaar|aadhar|आधार|આધાર|uidai)/i.test(lower)) return 'aadhaar-address-update';
  if (/(birth|janam|janm|जन्म|જન્મ|discharge)/i.test(lower)) return 'birth-certificate';
  if (/(creamy|caste|जाति|જાતિ|ncl|obc|ओबीसी|ઓબીસી|non-creamy)/i.test(lower)) return 'non-creamy-layer';
  if (/(ration|rashan|राशन|રેશન|food grain|nfsa)/i.test(lower)) return 'ration-card-update';
  if (/(electricity|power bill|bijli|light bill|बिजली|વીજળી|meter|ugvcl|dgvcl)/i.test(lower)) return 'electricity-bill-assistance';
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
  const isSwitchIntent =
    currentState.stage === 'initial' ||
    currentState.stage === 'completed' ||
    currentState.stage === 'clarifying' ||
    /\b(switch to|change to|know about|tell me about|guide me for|instead|बारे में|વિશે|બદલો|दूसरा)\b/i.test(text);

  if (detectedServiceId && detectedServiceId !== currentState.serviceId && isSwitchIntent) {
    activeState = createInitialConversationState(detectedServiceId, normalizedLang);
  }

  // 3. Aadhaar Address Update - Comprehensive Deterministic State Machine (Journeys A & B)
  if (
    targetService?.id?.includes('aadhaar') ||
    activeState.serviceId?.includes('aadhaar')
  ) {
    return handleAadhaarTurn(activeState, text, normalizedLang);
  }

  // 4. Default Supported Services (Non-Creamy Layer, Birth, Ration, Electricity)
  return handleStandardServiceTurn(activeState, text, targetService, normalizedLang);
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
        previousQuestionId: 'q-own-proof'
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
    const isMobileYes = isYes;
    const personalizedDocs: PersonalizedDocumentItem[] = [
      {
        id: 'aadhaar-num',
        name: lang === 'Hindi' ? '12-अंकों का आधार कार्ड' : lang === 'Gujarati' ? '12-અંકનું આધાર કાર્ડ' : '12-digit Aadhaar Card',
        details: isMobileYes
          ? (lang === 'Hindi' ? 'ओटीपी सत्यापन के लिए सक्रिय मोबाइल लिंक है।' : lang === 'Gujarati' ? 'OTP ચકાસણી માટે મોબાઈલ લિંક છે.' : 'Active mobile linked for instant OTP.')
          : (lang === 'Hindi' ? 'मोबाइल लिंक नहीं है: नामांकन केंद्र पर बायोमेट्रिक की आवश्यकता होगी।' : lang === 'Gujarati' ? 'મોબાઈલ લિંક નથી: કેન્દ્ર પર બાયોમેટ્રિક જરૂરી બનશે.' : 'Mobile not linked: Visit Aadhaar Seva Kendra for biometric update.'),
        status: isMobileYes ? 'available' : 'conditional',
        isPrimary: true
      },
      {
        id: 'address-proof',
        name: lang === 'Hindi' ? 'व्यक्तिगत पता प्रमाण (बिजली बिल / बैंक पासबुक)' : lang === 'Gujarati' ? 'વ્યક્તિગત સરનામાનો પુરાવો (વીજળી બિલ / બેંક પાસબુક)' : 'Personal Address Proof (Electricity Bill / Bank Passbook)',
        details: lang === 'Hindi' ? 'नागरिक के अपने नाम पर (3 महीने से पुराना नहीं)।' : lang === 'Gujarati' ? 'નાગરિકના પોતાના નામે (3 મહિનાથી જૂનું નહીં).' : 'In citizen\'s own name (under 3 months old).',
        status: 'available',
        isPrimary: true
      }
    ];

    const nextSteps = isMobileYes
      ? [
          lang === 'Hindi' ? 'myaadhaar.uidai.gov.in पर जाएं और आधार ओटीपी से लॉगिन करें।' : lang === 'Gujarati' ? 'myaadhaar.uidai.gov.in પર જાઓ અને OTP થી લોગિન કરો.' : 'Visit myaadhaar.uidai.gov.in and log in with OTP.',
          lang === 'Hindi' ? 'Address Update विकल्प चुनें और पते के प्रमाण की स्व-सत्यापित कॉपी अपलोड करें।' : lang === 'Gujarati' ? 'Address Update પસંદ કરો અને પુરાવાની સ્કેન કોપી અપલોડ કરો.' : 'Select Address Update and upload your self-attested proof document.',
          lang === 'Hindi' ? '₹50 ऑनलाइन शुल्क का भुगतान करें और SRN नंबर सुरक्षित रखें।' : lang === 'Gujarati' ? '₹50 ઓનલાઈન ફી ભરો અને SRN નંબર સાચવી રાખો.' : 'Pay ₹50 online fee and save your Service Request Number (SRN).'
        ]
      : [
          lang === 'Hindi' ? 'निकटतम आधार सेवा केंद्र (ASK) का अपॉइंटमेंट बुक करें।' : lang === 'Gujarati' ? 'નજીકના આધાર સેવા કેન્દ્રની મુલાકાત લો.' : 'Book an appointment at the nearest Aadhaar Seva Kendra.',
          lang === 'Hindi' ? 'मूल पता प्रमाण और आधार कार्ड साथ लेकर जाएं।' : lang === 'Gujarati' ? 'મૂળ દસ્તાવેજો સાથે રૂબરૂ જાઓ.' : 'Carry your original address proof and Aadhaar card.',
          lang === 'Hindi' ? 'बायोमेट्रिक सत्यापन कराकर पावती पर्ची प्राप्त करें।' : lang === 'Gujarati' ? 'બાયોમેટ્રિક વેરિફિકેશન કરાવી પહોંચ મેળવો.' : 'Complete biometric verification and collect the update slip.'
        ];

    const reply: Record<SupportedLanguage, string> = {
      Hindi: isMobileYes
        ? 'शानदार! आपकी व्यक्तिगत चेकलिस्ट तैयार है: आप myAadhaar पोर्टल पर ₹50 शुल्क भरकर स्व-सत्यापित बिजली बिल के साथ 5 मिनट में ऑनलाइन पता बदल सकते हैं। नीचे चेकलिस्ट देखें।'
        : 'समझ गया। चूंकि मोबाइल लिंक नहीं है, आपको मूल बिजली बिल के साथ आधार सेवा केंद्र पर जाना होगा। आपकी कस्टमाइज्ड चेकलिस्ट नीचे तैयार है।',
      Gujarati: isMobileYes
        ? 'સરસ! તમારી ચેકલિસ્ટ તૈયાર છે: તમે myAadhaar પોર્ટલ પર ₹50 ફી ભરીને વીજળી બિલ સાથે ઓનલાઇન સરનામું બદલી શકો છો. નીચે ચેકલિસ્ટ જુઓ.'
        : 'સમજાયું. મોબાઈલ લિંક ન હોવાથી, તમારે મૂળ વીજળી બિલ સાથે આધાર કેન્દ્રની મુલાકાત લેવી પડશે. તમારી કસ્ટમાઇઝ ચેકલિસ્ટ નીચે તૈયાર છે.',
      English: isMobileYes
        ? 'Great! Your personalized checklist is ready: Since you have your own address proof and mobile OTP, you can update your address online at myaadhaar.uidai.gov.in for ₹50. Review your checklist below.'
        : 'Understood. Since your mobile is not linked, you will need to carry your original electricity bill to an Aadhaar Seva Kendra. Your custom checklist is ready below.'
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
            details: lang === 'Hindi' ? 'यूआईडीएआई प्रारूप पर मुहर और हस्ताक्षर युक्त प्रमाणपत्र।' : lang === 'Gujarati' ? 'નિર્ધારિત ફોર્મેટ પર સહી-સિક્કા વાળો દાખલો.' : 'Signed and stamped certificate on official UIDAI format.',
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
        ? 'शानदार! आप यूआईडीएआई के "Head of Family (HoF)" नियम के तहत पता बदल सकते हैं। आपको मुखिया का आधार और संबंध प्रमाण (जैसे राशन कार्ड) की आवश्यकता होगी। नीचे कस्टमाइज्ड चेकलिस्ट देखें।'
        : 'यदि अपने नाम पर या परिवार के मुखिया का प्रमाण उपलब्ध नहीं है, तो आप राजपत्रित अधिकारी या ग्राम प्रधान द्वारा हस्ताक्षरित UIDAI मानक प्रमाण पत्र का उपयोग कर सकते हैं। आपकी अनुकूलित चेकलिस्ट नीचे तैयार है।',
      Gujarati: hasHeadConsent
        ? 'ઉત્તમ! તમે UIDAI ના "Head of Family (HoF)" નિયમ હેઠળ સરનામું બદલી શકો છો. તમને વડાનું આધાર અને સંબંધનો પુરાવો (જેમ કે રેશનકાર્ડ) જોઈશે. નીચે ચેકલિસ્ટ જુઓ.'
        : 'જો પોતાના નામે કે વડાનો પુરાવો ન હોય, તો તમે ગેઝેટેડ ઓફિસર અથવા સરપંચના સહી-સિક્કા વાળું UIDAI સ્ટાન્ડર્ડ સર્ટિફિકેટ વાપરી શકો છો. નીચે ચેકલિસ્ટ તૈયાર છે.',
      English: hasHeadConsent
        ? 'Excellent! You qualify for the UIDAI "Head of Family (HoF)" address update. You will need the HoF\'s Aadhaar, address document, and a Proof of Relationship (such as a ration card or marksheet). See your custom checklist below.'
        : 'Since you don\'t have proof in your name or HoF consent, you can use the official UIDAI Standard Certificate endorsed by a Gazetted Officer or Village Head. Your custom checklist is ready below.'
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
        previousQuestionId: 'q-std-proof'
      }
    };
  }

  // Completing standard service dialogue
  const hasProof = isYes;
  const docsList = service.requiredDocuments || [];
  const personalizedDocs: PersonalizedDocumentItem[] = docsList.map((doc, idx) => ({
    id: `${service.id}-doc-${idx}`,
    name: doc.name,
    details: doc.details,
    status: idx === 0 ? (hasProof ? 'available' : 'missing') : 'unconfirmed',
    isPrimary: doc.isPrimary
  }));

  const stepsList = service.applicationProcess || [];
  const nextSteps = stepsList.map(s => s.description || (s as any).text || String(s));

  const replyText: Record<SupportedLanguage, string> = {
    Hindi: hasProof
      ? `बहुत अच्छा! आपकी ${service.title} चेकलिस्ट तैयार है। आपके प्राथमिक दस्तावेज़ उपलब्ध हैं। नीचे दी गई चेकलिस्ट के अनुसार पोर्टल पर आवेदन करें।`
      : `कृपया ध्यान दें: ${service.title} के लिए प्राथमिक दस्तावेज़ आवश्यक हैं। यदि उपलब्ध नहीं हैं, तो पहले संबंधित विभाग से प्रमाण प्राप्त करें। नीचे चेकलिस्ट देखें।`,
    Gujarati: hasProof
      ? `ખૂબ સરસ! તમારી ${service.title} ચેકલિસ્ટ તૈયાર છે. તમારા પ્રાથમિક દસ્તાવેજો ઉપલબ્ધ છે. નીચે આપેલ માર્ગદર્શન મુજબ અરજી કરો.`
      : `કૃપા કરીને નોંધ લો: ${service.title} માટે મુખ્ય દસ્તાવેજ જરૂરી છે. જો ન હોય, તો પહેલાં તે મેળવી લો. નીચે વિગતો જુઓ.`,
    English: hasProof
      ? `Great! Your personalized checklist for ${service.title} is ready with your primary documents verified. You can now follow the steps below.`
      : `Please note: The primary document is required for ${service.title}. If missing, you must obtain it from the issuing department first. See your checklist below.`
  };

  return {
    replyText: replyText[lang] || `Your checklist for ${service.title} has been updated below.`,
    nextState: {
      ...state,
      stage: 'completed',
      previousQuestionId: 'q-complete',
      answeredQuestions: { ...state.answeredQuestions, 'q-std-proof': hasProof ? 'yes' : 'no' },
      circumstances: { ...state.circumstances, hasOwnProof: hasProof },
      personalizedDocuments: personalizedDocs,
      nextSteps
    }
  };
}
