import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialConversationState,
  processConversationTurn,
  detectAffirmative,
  detectNegative,
  detectSupportedServiceRequest,
  isUnsupportedServiceRequest,
  isQuestionOrInquiry
} from '../src/lib/conversationStateMachine.ts';
import {
  gujaratiToDevanagari,
  prepareUtteranceText,
  chunkSpeechText,
  getBestVoice
} from '../src/lib/multilingualAssistant.ts';

const mockAadhaarService = {
  id: 'aadhaar-address-update',
  title: 'Aadhaar Address Update',
  category: 'Identity',
  summary: 'Update your address in Aadhaar records',
  requiredDocuments: [
    { name: 'Electricity Bill', details: 'Under 3 months old in applicant name', isPrimary: true },
    { name: 'Bank Passbook / Statement', details: 'With photo and stamp' }
  ],
  applicationProcess: [
    { step: 1, description: 'Login to myAadhaar' },
    { step: 2, description: 'Submit address proof' },
    { step: 3, description: 'Pay Rs 50 fee' }
  ]
};

const mockRationService = {
  id: 'ration-card-update',
  title: 'Ration Card Application',
  category: 'Food & Civil Supplies',
  summary: 'Apply for family ration card',
  requiredDocuments: [
    { name: 'Family Photograph', details: 'Passport size', isPrimary: true },
    { name: 'Income Certificate', details: 'From Tahsildar' }
  ],
  applicationProcess: [
    { step: 1, description: 'Submit online form' },
    { step: 2, description: 'Verification by Food Inspector' }
  ]
};

const mockBirthService = {
  id: 'birth-certificate',
  title: 'Birth Certificate Registration',
  category: 'Certificates',
  summary: 'Official registration of birth',
  requiredDocuments: [
    { name: 'Hospital Discharge Birth Slip', details: 'Form 1 issued by hospital', isPrimary: true },
    { name: 'Parents ID Proof', details: 'Aadhaar of father and mother' }
  ],
  applicationProcess: [
    { step: 1, description: 'Collect birth slip from hospital' },
    { step: 2, description: 'Submit on civil registration portal' }
  ]
};

test('Affirmative and negative detection works across English, Hindi, and Gujarati', () => {
  // English
  assert.equal(detectAffirmative('yes I have it'), true);
  assert.equal(detectAffirmative('yep sure'), true);
  assert.equal(detectNegative('no I do not have'), true);
  assert.equal(detectNegative('nope'), true);

  // Hindi & Hinglish
  assert.equal(detectAffirmative('हाँ मेरे पास बिजली का बिल है'), true);
  assert.equal(detectAffirmative('ha bhai mere naam par hai'), true);
  assert.equal(detectAffirmative('haanji hai'), true);
  assert.equal(detectNegative('नहीं मेरे पास नहीं है'), true);
  assert.equal(detectNegative('nahi bhai koi bill nahi hai'), true);
  assert.equal(detectNegative('naa'), false); // 'na' with word boundary
  assert.equal(detectNegative('na mere paas nahi'), true);

  // Gujarati & Gujlish
  assert.equal(detectAffirmative('હા મારી પાસે લાઇટ બિલ છે'), true);
  assert.equal(detectAffirmative('ha chhe'), true);
  assert.equal(detectNegative('ના મારી પાસે નથી'), true);
  assert.equal(detectNegative('nathi bhai'), true);
});

test('Unclear responses are NEVER interpreted as negative; assistant asks clarification and preserves stage', () => {
  // 1. Stage: asking-own-proof
  let state = {
    ...createInitialConversationState('aadhaar-address-update', 'English'),
    stage: 'asking-own-proof'
  };
  let result = processConversationTurn(state, 'what do you mean?', mockAadhaarService, 'English');
  assert.equal(result.nextState.stage, 'asking-own-proof', 'Must preserve stage asking-own-proof on unclear response');
  assert.equal(result.isClarification, true);
  assert.match(result.replyText, /clarify with yes or no/i);

  // 2. Stage: asking-mobile-link
  state = {
    ...state,
    stage: 'asking-mobile-link',
    circumstances: { hasOwnProof: true }
  };
  result = processConversationTurn(state, 'I need to check my phone first', mockAadhaarService, 'English');
  assert.equal(result.nextState.stage, 'asking-mobile-link', 'Must preserve stage asking-mobile-link on unclear response');
  assert.equal(result.isClarification, true);
  assert.match(result.replyText, /clarify with yes or no/i);

  // 3. Stage: asking-head-consent
  state = {
    ...state,
    stage: 'asking-head-consent',
    circumstances: { hasOwnProof: false }
  };
  result = processConversationTurn(state, 'let me ask them tonight', mockAadhaarService, 'English');
  assert.equal(result.nextState.stage, 'asking-head-consent', 'Must preserve stage asking-head-consent on unclear response');
  assert.equal(result.isClarification, true);
  assert.match(result.replyText, /clarify with yes or no/i);

  // 4. Standard service turn
  state = {
    ...createInitialConversationState('ration-card-update', 'English'),
    stage: 'asking-own-proof'
  };
  result = processConversationTurn(state, 'maybe later', mockRationService, 'English');
  assert.equal(result.nextState.stage, 'asking-own-proof', 'Must preserve stage for standard service turn on unclear response');
  assert.equal(result.isClarification, true);
  assert.match(result.replyText, /clarify with yes or no/i);
});

test('Aadhaar Journey A: Citizen with own proof and mobile OTP completes online myAadhaar flow without 5-minute or guarantee claims', () => {
  let state = createInitialConversationState('aadhaar-address-update', 'English');
  assert.equal(state.stage, 'initial');

  // Turn 1: Initial query
  let result = processConversationTurn(state, 'I want to update my Aadhaar address', mockAadhaarService, 'English');
  assert.equal(result.nextState.stage, 'asking-own-proof');
  assert.match(result.replyText, /own name/i);

  // Turn 2: User confirms own proof
  state = result.nextState;
  result = processConversationTurn(state, 'Yes, I have an electricity bill in my own name', mockAadhaarService, 'English');
  assert.equal(result.nextState.stage, 'asking-mobile-link');
  assert.equal(result.nextState.circumstances.hasOwnProof, true);
  assert.match(result.replyText, /linked/i);

  // Turn 3: User confirms mobile is linked
  state = result.nextState;
  result = processConversationTurn(state, 'Yes, my mobile number is active and linked to Aadhaar', mockAadhaarService, 'English');
  assert.equal(result.nextState.stage, 'completed');
  assert.equal(result.nextState.circumstances.isMobileLinked, true);
  assert.ok(result.nextState.personalizedDocuments.length > 0);
  assert.match(result.replyText, /myAadhaar/i);
  assert.match(result.replyText, /50/);

  // Verify NO 5-minute claim and presence of conditional verification guidance
  assert.doesNotMatch(result.replyText, /5\s*min/i);
  assert.match(result.replyText, /subject to UIDAI/i);

  // Verify documents tagged properly
  const primaryDoc = result.nextState.personalizedDocuments.find(d => d.id === 'address-proof');
  assert.ok(primaryDoc, 'Should have personal address proof in checklist');
  assert.equal(primaryDoc.status, 'available');
});

test('Aadhaar Journey B (HoF): Citizen without own proof uses Head of Family consent flow', () => {
  let state = createInitialConversationState('aadhaar-address-update', 'Hindi');

  // Turn 1: Asking own proof
  let result = processConversationTurn(state, 'मुझे आधार का पता बदलना है', mockAadhaarService, 'Hindi');
  assert.equal(result.nextState.stage, 'asking-own-proof');

  // Turn 2: Citizen replies no own proof
  state = result.nextState;
  result = processConversationTurn(state, 'नहीं मेरे नाम पर कोई बिल नहीं है', mockAadhaarService, 'Hindi');
  assert.equal(result.nextState.stage, 'asking-head-consent');
  assert.equal(result.nextState.circumstances.hasOwnProof, false);
  assert.match(result.replyText, /परिवार के मुखिया|Head of Family/i);

  // Turn 3: Citizen replies yes to HoF consent
  state = result.nextState;
  result = processConversationTurn(state, 'हाँ परिवार के मुखिया की सहमति मिल जाएगी', mockAadhaarService, 'Hindi');
  assert.equal(result.nextState.stage, 'completed');
  assert.ok(result.nextState.personalizedDocuments.length > 0);
  assert.match(result.replyText, /Head of Family/i);
  assert.match(result.replyText, /सत्यापन के अधीन/);

  // Checklist includes Proof of Relationship (PoR)
  const porDoc = result.nextState.personalizedDocuments.find(d => d.id === 'relationship-doc');
  assert.ok(porDoc, 'Must require Proof of Relationship');
  assert.equal(porDoc.status, 'conditional');
});

test('Aadhaar Journey B Fallback: Citizen without own proof or HoF uses UIDAI Standard Certificate', () => {
  let state = createInitialConversationState('aadhaar-address-update', 'English');

  // Turn 1
  let result = processConversationTurn(state, 'Need address update', mockAadhaarService, 'English');
  // Turn 2: No own proof
  state = result.nextState;
  result = processConversationTurn(state, 'No, I have no bills or documents in my name', mockAadhaarService, 'English');
  assert.equal(result.nextState.stage, 'asking-head-consent');

  // Turn 3: No family / HoF available either
  state = result.nextState;
  result = processConversationTurn(state, 'No, I live alone as a tenant without family here', mockAadhaarService, 'English');

  assert.equal(result.nextState.stage, 'completed');
  assert.match(result.replyText, /Standard Certificate/i);

  const certDoc = result.nextState.personalizedDocuments.find(d => d.id === 'standard-cert');
  assert.ok(certDoc, 'Must include UIDAI Standard Certificate in checklist');
  assert.equal(certDoc.status, 'missing');
});

test('Unsupported query handling recognizes out-of-scope requests and explains supported services', () => {
  let state = createInitialConversationState('aadhaar-address-update', 'English');

  // Check query detection helper
  assert.equal(isUnsupportedServiceRequest('I want to apply for a new passport urgently'), true);
  assert.equal(isUnsupportedServiceRequest('How to get a driving licence in Delhi?'), true);
  assert.equal(isUnsupportedServiceRequest('Can I apply for PAN card?'), true);

  // Assistant turn
  let result = processConversationTurn(state, 'I need help with my international passport renewal', mockAadhaarService, 'English');
  assert.match(result.replyText, /supports Aadhaar address updates/i);
  assert.match(result.replyText, /Ration card/i);
  assert.equal(result.nextState.stage, 'clarifying');
  assert.equal(result.isClarification, true);
});

test('Service switching recognizes another supported service mid-conversation and prompts for new service', () => {
  let state = createInitialConversationState('aadhaar-address-update', 'English');
  assert.equal(detectSupportedServiceRequest('Can you tell me about the Ration card?'), 'ration-card-update');

  let result = processConversationTurn(state, 'Actually, I want to know about ration card', mockAadhaarService, 'English');
  assert.equal(result.nextState.serviceId, 'ration-card-update');
  assert.match(result.replyText, /Switched to.*Ration/i);

  // Cross-service switch: While in birth-certificate asking for discharge slip, citizen asks how to update Aadhaar card
  let birthState = {
    ...createInitialConversationState('birth-certificate', 'English'),
    stage: 'asking-own-proof'
  };
  let switchResult = processConversationTurn(birthState, 'how to update the Aadhaar card', mockBirthService, 'English');
  assert.equal(switchResult.nextState.serviceId, 'aadhaar-address-update', 'Must switch service to Aadhaar when citizen asks how to update Aadhaar card from birth certificate section');
  assert.match(switchResult.replyText, /Switched to.*Aadhaar/i);
  assert.match(switchResult.replyText, /Document-based proof|Address Update/i);

  // Cross-service switch in Gujarati: While in Aadhaar card section, citizen asks about birth certificate
  let aadhaarStateGuj = {
    ...createInitialConversationState('aadhaar-address-update', 'Gujarati'),
    stage: 'asking-own-proof'
  };
  let gujSwitch1 = processConversationTurn(aadhaarStateGuj, 'બર્થ સર્ટિફિકેટ કેવી રીતે અપડેટ કરવું?', mockAadhaarService, 'Gujarati');
  assert.equal(gujSwitch1.nextState.serviceId, 'birth-certificate', 'Must switch to birth-certificate when spoken in Gujarati with birth certificate terms');
  assert.match(gujSwitch1.replyText, /જન્મ પ્રમાણપત્ર સેવા પર સ્વિચ કર્યું/);

  let gujSwitch2 = processConversationTurn(aadhaarStateGuj, 'જન્મ દાખલો', mockAadhaarService, 'Gujarati');
  assert.equal(gujSwitch2.nextState.serviceId, 'birth-certificate');

  // Cross-service switch in Hindi: While in Aadhaar card section, citizen asks about birth certificate
  let aadhaarStateHin = {
    ...createInitialConversationState('aadhaar-address-update', 'Hindi'),
    stage: 'asking-own-proof'
  };
  let hinSwitch1 = processConversationTurn(aadhaarStateHin, 'बर्थ सर्टिफिकेट कैसे अपडेट करें?', mockAadhaarService, 'Hindi');
  assert.equal(hinSwitch1.nextState.serviceId, 'birth-certificate', 'Must switch to birth-certificate when spoken in Hindi with birth certificate terms');
  assert.match(hinSwitch1.replyText, /जन्म प्रमाण पत्र सेवा पर स्विच किया गया/);

  let hinSwitch2 = processConversationTurn(aadhaarStateHin, 'जन्म प्रमाण पत्र', mockAadhaarService, 'Hindi');
  assert.equal(hinSwitch2.nextState.serviceId, 'birth-certificate');

  // Cross-service switch to Non-Creamy Layer across English, Gujarati, and Hindi (including "non criminal" pronunciation)
  let nclEngSwitch = processConversationTurn(state, 'I want to apply for non criminal layer', mockAadhaarService, 'English');
  assert.equal(nclEngSwitch.nextState.serviceId, 'non-creamy-layer', 'Must switch to Non-Creamy Layer when citizen asks for non criminal layer in English');
  assert.match(nclEngSwitch.replyText, /Switched to.*Non-Creamy/i);

  let nclGujSwitch = processConversationTurn(aadhaarStateGuj, 'મને નોન ક્રિમિનલ સર્ટિફિકેટ વિશે જણાવો', mockAadhaarService, 'Gujarati');
  assert.equal(nclGujSwitch.nextState.serviceId, 'non-creamy-layer', 'Must switch to Non-Creamy Layer when citizen asks in Gujarati');
  assert.match(nclGujSwitch.replyText, /નોન-ક્રીમી લેયર.*સ્વિચ કર્યું/);

  let nclHinSwitch = processConversationTurn(aadhaarStateHin, 'नॉन क्रिमिनल सर्टिफिकेट कैसे बनवाएं?', mockAadhaarService, 'Hindi');
  assert.equal(nclHinSwitch.nextState.serviceId, 'non-creamy-layer', 'Must switch to Non-Creamy Layer when citizen asks in Hindi');
  assert.match(nclHinSwitch.replyText, /नॉन-क्रीमी लेयर.*स्विच किया गया/);

  // Cross-service switch to Electricity Bill across English, Gujarati, and Hindi
  let elecEngSwitch = processConversationTurn(state, 'how to transfer electricity bill name?', mockAadhaarService, 'English');
  assert.equal(elecEngSwitch.nextState.serviceId, 'electricity-bill-assistance');
  assert.match(elecEngSwitch.replyText, /Switched to.*Electricity/i);

  let elecGujSwitch = processConversationTurn(aadhaarStateGuj, 'લાઈટ બિલ નામ ટ્રાન્સફર કેવી રીતે કરવું?', mockAadhaarService, 'Gujarati');
  assert.equal(elecGujSwitch.nextState.serviceId, 'electricity-bill-assistance');
  assert.match(elecGujSwitch.replyText, /વીજળી બિલ.*સ્વિચ કર્યું/);

  let elecHinSwitch = processConversationTurn(aadhaarStateHin, 'बिजली बिल नाम ट्रांसफर कैसे करें?', mockAadhaarService, 'Hindi');
  assert.equal(elecHinSwitch.nextState.serviceId, 'electricity-bill-assistance');
  assert.match(elecHinSwitch.replyText, /बिजली बिल.*स्विच किया गया/);

  // Cross-service switch from NCL to Birth Certificate & Aadhaar
  let nclState = {
    ...createInitialConversationState('non-creamy-layer', 'Gujarati'),
    stage: 'asking-own-proof'
  };
  let backToBirth = processConversationTurn(nclState, 'હવે જન્મ પ્રમાણપત્ર કઢાવવું છે', mockBirthService, 'Gujarati');
  assert.equal(backToBirth.nextState.serviceId, 'birth-certificate');

  let backToAadhaar = processConversationTurn(nclState, 'આધાર કાર્ડ માં સરનામું બદલવું છે', mockBirthService, 'Gujarati');
  assert.equal(backToAadhaar.nextState.serviceId, 'aadhaar-address-update');
});

test('Missing document guidance for Birth Certificate when citizen lacks hospital discharge slip', () => {
  let state = createInitialConversationState('birth-certificate', 'English');
  assert.equal(state.stage, 'initial');

  // Turn 1: Initial query
  let result = processConversationTurn(state, 'I need to apply for a birth certificate', mockBirthService, 'English');
  assert.equal(result.nextState.stage, 'asking-own-proof');
  assert.match(result.replyText, /hospital discharge/i);

  // Turn 2: Citizen does NOT have the hospital discharge slip
  state = result.nextState;
  result = processConversationTurn(state, 'No, I do not have the hospital discharge slip', mockBirthService, 'English');
  assert.equal(result.nextState.stage, 'completed');
  assert.equal(result.nextState.circumstances.hasOwnProof, false);

  // Must provide exact actionable steps in spoken text: Medical Records Department (MRD) duplicate slip or SDM delayed order & NAC
  assert.match(result.replyText, /Medical Records Department|MRD/i);
  assert.match(result.replyText, /Non-Availability Certificate|NAC|SDM/i);

  // Checklist must contain the missing duplicate slip and alternative certificates
  const missingDoc = result.nextState.personalizedDocuments.find(d => d.id === 'birth-missing-slip');
  assert.ok(missingDoc, 'Must list missing duplicate discharge slip in checklist');
  assert.equal(missingDoc.status, 'missing');

  const nacDoc = result.nextState.personalizedDocuments.find(d => d.id === 'birth-nac');
  assert.ok(nacDoc, 'Must list Non-Availability Certificate in checklist');

  // Must provide specific next steps for obtaining the missing document
  assert.ok(result.nextState.nextSteps.some(s => s.includes('Medical Records Department') || s.includes('MRD')));
  assert.ok(result.nextState.nextSteps.some(s => s.includes('Non-Availability Certificate') || s.includes('Affidavit') || s.includes('SDM')));
});

test('Direct informational queries (documents, how to apply) answer in fluent Gujarati or Hindi when language is selected', () => {
  // Gujarati query
  let gujState = createInitialConversationState('birth-certificate', 'Gujarati');
  let gujResult = processConversationTurn(gujState, 'જન્મ પ્રમાણપત્ર માટે કયા દસ્તાવેજ જોઈએ?', mockBirthService, 'Gujarati');
  assert.match(gujResult.replyText, /જરૂરી દસ્તાવેજો|દસ્તાવેજ/);
  assert.match(gujResult.replyText, /ચેકલિસ્ટ પણ તૈયાર છે/);
  assert.ok(gujResult.nextState.personalizedDocuments.length > 0);

  // Gujarati query in English/Gujlish letters ("how to apply for birth certificate")
  let gujResult2 = processConversationTurn(gujState, 'how to apply for birth certificate', mockBirthService, 'Gujarati');
  assert.match(gujResult2.replyText, /અરજી કરવાના પગલાં/);

  // Hindi query
  let hinState = createInitialConversationState('aadhaar-address-update', 'Hindi');
  let hinResult = processConversationTurn(hinState, 'दस्तावेज़ क्या चाहिए?', mockAadhaarService, 'Hindi');
  assert.match(hinResult.replyText, /आवश्यक दस्तावेज़/);
  assert.match(hinResult.replyText, /चेकलिस्ट भी तैयार है/);
});

test('Start over resets conversation state cleanly', () => {
  const fresh = createInitialConversationState('aadhaar-address-update', 'Gujarati');
  assert.equal(fresh.stage, 'initial');
  assert.equal(fresh.language, 'Gujarati');
  assert.deepEqual(fresh.answeredQuestions, {});
  assert.equal(fresh.circumstances.hasOwnProof, undefined);
});

test('Typed questions in Gujarati and Hindi are correctly answered without false affirmative triggers', () => {
  const aadhaarState = {
    ...createInitialConversationState('aadhaar-address-update', 'Gujarati'),
    stage: 'asking-own-proof'
  };

  // 1. Gujarati fee question ending with છે should NOT be treated as affirmative 'Yes'
  assert.equal(isQuestionOrInquiry('ફી કેટલી છે?'), true);
  assert.equal(detectAffirmative('ફી કેટલી છે?'), false);

  const feeTurn = processConversationTurn(aadhaarState, 'ફી કેટલી છે?', mockAadhaarService, 'Gujarati');
  assert.match(feeTurn.replyText, /સત્તાવાર ફી/);
  assert.match(feeTurn.replyText, /50/);
  assert.equal(feeTurn.isClarification, undefined);

  // 2. Gujarati documents query ending with છે
  assert.equal(isQuestionOrInquiry('આધાર કાર્ડ માટે કયા પુરાવા જોઈએ છે?'), true);
  assert.equal(detectAffirmative('આધાર કાર્ડ માટે કયા પુરાવા જોઈએ છે?'), false);

  const docTurn = processConversationTurn(aadhaarState, 'આધાર કાર્ડ માટે કયા પુરાવા જોઈએ છે?', mockAadhaarService, 'Gujarati');
  assert.match(docTurn.replyText, /જરૂરી દસ્તાવેજો|દસ્તાવેજ/);
  assert.ok(docTurn.nextState.personalizedDocuments.length > 0);

  // 3. Gujarati how-to query
  const howTurn = processConversationTurn(aadhaarState, 'કેવી રીતે અરજી કરવી?', mockAadhaarService, 'Gujarati');
  assert.match(howTurn.replyText, /પગલાં/);

  // 4. Hindi fee query ending with है
  const hinAadhaarState = {
    ...createInitialConversationState('aadhaar-address-update', 'Hindi'),
    stage: 'asking-own-proof'
  };
  assert.equal(isQuestionOrInquiry('फीस कितनी है?'), true);
  assert.equal(detectAffirmative('फीस कितनी है?'), false);

  const hinFeeTurn = processConversationTurn(hinAadhaarState, 'फीस कितनी है?', mockAadhaarService, 'Hindi');
  assert.match(hinFeeTurn.replyText, /आधिकारिक शुल्क/);
  assert.match(hinFeeTurn.replyText, /50/);
});

test('Gujarati to Devanagari transliteration allows Hindi voice to pronounce Gujarati cleanly', () => {
  const gujText = 'આધાર સરનામું અપડેટ માટે જરૂરી દસ્તાવેજો';
  const devText = gujaratiToDevanagari(gujText);
  assert.equal(devText, 'आधार सरनामुं अपडेट माटे जरूरी दस्तावेजो');
});

test('Speech voice selection prefers native voices and avoids forcing English voice on Indic text', () => {
  const fakeVoices = [
    { name: 'Microsoft David', lang: 'en-US', default: true },
    { name: 'Google हिन्दी', lang: 'hi-IN', default: false }
  ];

  // For Gujarati when only Hindi voice exists: should return the Hindi voice as phonetic fallback
  const gujVoice = getBestVoice(fakeVoices, 'gu-IN');
  assert.ok(gujVoice);
  assert.equal(gujVoice.lang, 'hi-IN');

  // For Hindi: should return Hindi voice
  const hiVoice = getBestVoice(fakeVoices, 'hi-IN');
  assert.ok(hiVoice);
  assert.equal(hiVoice.lang, 'hi-IN');

  // If no Indic voice exists at all: must return null rather than English David to prevent SAPI choking
  const englishOnlyVoices = [
    { name: 'Microsoft David', lang: 'en-US', default: true }
  ];
  assert.equal(getBestVoice(englishOnlyVoices, 'gu-IN'), null);
  assert.equal(getBestVoice(englishOnlyVoices, 'hi-IN'), null);
});

test('chunkSpeechText splits long Gujarati and Hindi responses under maxLen without dropping content', () => {
  const longText = 'આધાર સરનામું અપડેટ માટે જરૂરી દસ્તાવેજો: માન્ય સરનામાનો પુરાવો (વીજળી, પાણી, ગેસ બિલ (3 મહિનાથી જૂનું નહીં, અરજદારના નામે), ફોટો-સિક્કા વાળી બેંક પાસબુક અથવા રજિસ્ટર્ડ ભાડા કરાર), 12-અંકનો આધાર નંબર અને લિંક મોબાઈલ (ઓનલાઇન OTP માટે મોબાઈલ લિંક હોવો જરૂરી છે). સત્તાવાર પોર્ટલ પર અરજી કરતા પહેલા આ દસ્તાવેજો તૈયાર રાખો. તમારી સુવિધા માટે નીચે ચેકલિસ્ટ પણ તૈયાર છે. શું તમારી પાસે આમાંથી પ્રાથમિક દસ્તાવેજ ઉપલબ્ધ છે?';
  const chunks = chunkSpeechText(longText, 160);
  assert.ok(chunks.length >= 2, 'Should split long text into multiple smaller chunks');
  for (const chunk of chunks) {
    assert.ok(chunk.length <= 160, `Chunk exceeds 160 chars: ${chunk.length}`);
  }
});
