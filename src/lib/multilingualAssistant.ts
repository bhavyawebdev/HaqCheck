import type { ServiceItem } from '../types.ts';

export type SupportedLanguage = 'English' | 'Hindi' | 'Gujarati';

export const LANGUAGE_CODES: Record<SupportedLanguage, string> = {
  English: 'en-IN',
  Hindi: 'hi-IN',
  Gujarati: 'gu-IN'
};

export interface LocalizedServiceContent {
  title: string;
  fees: string;
  documents: Array<{ name: string; details: string }>;
  steps: string[];
  portalDescription: string;
}

export const LOCALIZED_SERVICES: Record<SupportedLanguage, Record<string, LocalizedServiceContent>> = {
  Hindi: {
    'aadhaar-address-update': {
      title: 'आधार पता अपडेट',
      fees: 'आधिकारिक यूआईडीएआई शुल्क: myAadhaar पोर्टल पर ₹50 ऑनलाइन; आधार सेवा केंद्र पर ₹50 (गैर-वापसी योग्य)।',
      documents: [
        { name: 'मान्य पता प्रमाण', details: 'बिजली, पानी, गैस बिल (3 महीने से पुराना नहीं, आवेदक के नाम पर), बैंक पासबुक (फोटो और मुहर सहित) या पंजीकृत किराया अनुबंध।' },
        { name: '12-अंकों का आधार नंबर और लिंक मोबाइल', details: 'ऑनलाइन ओटीपी के लिए सक्रिय मोबाइल नंबर लिंक होना अनिवार्य है (मोबाइल लिंक न होने पर सेवा केंद्र जाना होगा)।' },
        { name: 'मुखिया सहमति (HoF) / मानक प्रमाण पत्र', details: 'स्वयं का प्रमाण न होने पर: परिवार के मुखिया का प्रमाण + संबंध प्रमाण (राशन कार्ड/मार्कशीट) और 30 दिनों में ओटीपी सहमति, अथवा राजपत्रित अधिकारी/ग्राम प्रधान द्वारा हस्ताक्षरित UIDAI मानक प्रमाण पत्र (3 महीने वैध)।' }
      ],
      steps: [
        'आधिकारिक myAadhaar पोर्टल (myaadhaar.uidai.gov.in) पर आधार और ओटीपी से लॉगिन करें।',
        'Address Update विकल्प चुनें — स्वयं के दस्तावेज़ या Head of Family (HoF) आधार चुनें।',
        'स्व-सत्यापित प्रमाण पत्र (PDF/JPEG) अपलोड करें या मुखिया का विवरण दर्ज करें।',
        '₹50 आधिकारिक शुल्क का भुगतान करें और ट्रैकिंग हेतु SRN सुरक्षित रखें (सत्यापन के अधीन)।'
      ],
      portalDescription: 'आधिकारिक पोर्टल myaadhaar.uidai.gov.in पर ऑनलाइन आवेदन करें।'
    },
    'non-creamy-layer': {
      title: 'नॉन-क्रीमी लेयर प्रमाण पत्र',
      fees: 'तालुका कार्यालय के अनुसार ₹20 से ₹50 वैधानिक स्टांप शुल्क।',
      documents: [
        { name: 'आय प्रमाण पत्र', details: 'पिछले 3 वर्षों का आईटीआर या तलाटी आय प्रमाण पत्र।' },
        { name: 'जाति प्रमाण पत्र', details: 'स्कूल लीविंग सर्टिफिकेट जिसमें जाति अंकित हो।' },
        { name: 'राशन कार्ड या पहचान पत्र', details: 'मान्य राशन कार्ड, आधार कार्ड या वोटर आईडी।' }
      ],
      steps: [
        'डिजिटल गुजरात पोर्टल पर मोबाइल ओटीपी से लॉगिन करें।',
        'पारिवारिक आय विवरण भरें और प्रमाणित हलफनामा अपलोड करें।',
        'मामलतदार कार्यालय से सत्यापन के बाद डिजिटल हस्ताक्षरित प्रमाण पत्र डाउनलोड करें।'
      ],
      portalDescription: 'digitalgujarat.gov.in पोर्टल पर आवेदन करें।'
    },
    'birth-certificate': {
      title: 'जन्म प्रमाण पत्र',
      fees: 'जन्म के 21 दिनों के भीतर निःशुल्क; उसके बाद ₹5 से ₹20 विलंब शुल्क।',
      documents: [
        { name: 'अस्पताल डिस्चार्ज प्रमाणपत्र', details: 'अस्पताल या डॉक्टर द्वारा दी गई मूल जन्म पर्ची।' },
        { name: 'माता-पिता का पहचान प्रमाण', details: 'माता और पिता दोनों का आधार या वोटर आईडी।' },
        { name: 'विवाह प्रमाण पत्र', details: 'माता-पिता का विवाह प्रमाण पत्र (यदि लागू हो)।' }
      ],
      steps: [
        'स्थानीय नगर पालिका या ग्राम पंचायत कार्यालय में विवरण जमा करें।',
        'रजिस्ट्रार द्वारा अस्पताल के रिकॉर्ड से सत्यापन किया जाता है।',
        'सत्यापन उपरांत डिजिटल रूप से प्रमाणित जन्म प्रमाण पत्र प्राप्त करें।'
      ],
      portalDescription: 'crsorgi.gov.in पोर्टल पर पंजीकरण और स्थिति जांचें।'
    },
    'ration-card-update': {
      title: 'राशन कार्ड अपडेट',
      fees: 'जन सेवा केंद्र या ऑनलाइन आवेदन पर ₹20 सेवा शुल्क।',
      documents: [
        { name: 'मौजूदा राशन कार्ड', details: 'मूल राशन कार्ड पुस्तिका या बारकोड वाला डिजिटल कार्ड।' },
        { name: 'नए सदस्य का आधार और जन्म प्रमाण पत्र', details: 'नवविवाहित सदस्य के लिए पिछले कार्ड से नाम हटाने का प्रमाण।' },
        { name: 'पते का प्रमाण', details: 'डीलर ट्रांसफर के लिए बिजली बिल या टैक्स रसीद।' }
      ],
      steps: [
        'खाद्य एवं नागरिक आपूर्ति पोर्टल पर सदस्य जोड़ने या पता बदलने का विकल्प चुनें।',
        'परिवार के मुखिया के आधार ओटीपी द्वारा बायोमेट्रिक सत्यापन करें।',
        'अद्यतन डिजिटल राशन पात्रता पर्ची डाउनलोड करें।'
      ],
      portalDescription: 'ipds.gujarat.gov.in पोर्टल पर स्थिति देखें।'
    },
    'electricity-bill-assistance': {
      title: 'बिजली बिल सहायता एवं सब्सिडी',
      fees: 'निःशुल्क परामर्श और टैरिफ विवाद शिकायत पर ₹0 शुल्क।',
      documents: [
        { name: 'उपभोक्ता संख्या (11 अंक)', details: 'पिछले बिजली बिल के ऊपरी दाएं कोने पर उपलब्ध।' },
        { name: 'परिसर स्वामित्व दस्तावेज़', details: 'इंडेक्स-II, पंजीकृत बिक्री विलेख या किराया अनुबंध।' },
        { name: 'मकान मालिक की एनओसी', details: 'केवल किराएदार द्वारा नए मीटर आवेदन के लिए आवश्यक।' }
      ],
      steps: [
        'सूर्य गुजरात सोलर रूफटॉप सब्सिडी या बीपीएल टैरिफ पात्रता जांचें।',
        'मीटर रीडिंग की फोटो के साथ बिजली कंपनी पोर्टल पर शिकायत या लोड वृद्धि दर्ज करें।',
        'बिजली कंपनी द्वारा निरीक्षण और समाधान की स्थिति ऑनलाइन ट्रैक करें।'
      ],
      portalDescription: 'ugvcl.com अथवा dgvcl.com पोर्टल पर लॉग इन करें।'
    }
  },
  Gujarati: {
    'aadhaar-address-update': {
      title: 'આધાર સરનામું અપડેટ',
      fees: 'સત્તાવાર UIDAI ફી: myAadhaar પર ₹50 ઓનલાઇન; સેવા કેન્દ્ર પર ₹50 (બિન-પરતપાત્ર).',
      documents: [
        { name: 'માન્ય સરનામાનો પુરાવો', details: 'વીજળી, પાણી, ગેસ બિલ (3 મહિનાથી જૂનું નહીં, અરજદારના નામે), ફોટો-સિક્કા વાળી બેંક પાસબુક અથવા રજિસ્ટર્ડ ભાડા કરાર.' },
        { name: '12-અંકનો આધાર નંબર અને લિંક મોબાઈલ', details: 'ઓનલાઇન OTP માટે મોબાઈલ લિંક હોવો જરૂરી છે (મોબાઈલ લિંક ન હોય તો કેન્દ્રની મુલાકાત જરૂરી).' },
        { name: 'પરિવારના વડાની સંમતિ (HoF) / સ્ટાન્ડર્ડ સર્ટિફિકેટ', details: 'પોતાનો પુરાવો ન હોય તો: વડાનો પુરાવો + સંબંધનો પુરાવો (રેશનકાર્ડ/દાખલો) અને 30 દિવસમાં OTP સંમતિ, અથવા સરપંચ/ગેઝેટેડ ઓફિસર દ્વારા પ્રમાણિત UIDAI સર્ટિફિકેટ (3 મહિના માન્ય).' }
      ],
      steps: [
        'સત્તાવાર myAadhaar પોર્ટલ (myaadhaar.uidai.gov.in) પર OTP દ્વારા લોગિન કરો.',
        'Address Update વિકલ્પ પસંદ કરો — પોતાનો પુરાવો અથવા Head of Family (HoF) પસંદ કરો.',
        'સ્વ-પ્રમાણિત દસ્તાવેજ અપલોડ કરો અથવા વડાની વિગતો દાખલ કરો.',
        '₹50 સત્તાવાર ફી ભરો અને ટ્રેકિંગ માટે SRN નંબર સાચવી રાખો (ચકાસણીને આધીન).'
      ],
      portalDescription: 'myaadhaar.uidai.gov.in પોર્ટલ પર સીધા અરજી કરો.'
    },
    'non-creamy-layer': {
      title: 'નોન-ક્રીમી લેયર પ્રમાણપત્ર',
      fees: 'તાલુકા કચેરી મુજબ ₹20 થી ₹50 સ્ટેમ્પ ડ્યુટી ફી.',
      documents: [
        { name: 'આવકનો પુરાવો', details: 'છેલ્લા 3 વર્ષનું આઈટીઆર અથવા તલાટી આવકનો દાખલો.' },
        { name: 'જાતિનો પુરાવો', details: 'શાળા છોડ્યાનું પ્રમાણપત્ર (LC) જેમાં જાતિ દર્શાવેલ હોય.' },
        { name: 'રેશનકાર્ડ અથવા ઓળખ કાર્ડ', details: 'માન્ય રેશનકાર્ડ, આધાર કાર્ડ અથવા ચૂંટણી કાર્ડ.' }
      ],
      steps: [
        'ડિજિટલ ગુજરાત પોર્ટલ પર મોબાઈલ OTP દ્વારા લોગિન કરો.',
        'કુટુંબની આવકની વિગતો ભરો અને સોગંદનામું અપલોડ કરો.',
        'મામલતદાર કચેરીની ચકાસણી પછી ડિજિટલ સહી વાળું પ્રમાણપત્ર ડાઉનલોડ કરો.'
      ],
      portalDescription: 'digitalgujarat.gov.in પોર્ટલ પર જઈને અરજી કરો.'
    },
    'birth-certificate': {
      title: 'જન્મ પ્રમાણપત્ર',
      fees: 'જન્મના 21 દિવસમાં મફત; ત્યાર પછી ₹5 થી ₹20 વિલંબ ફી.',
      documents: [
        { name: 'હોસ્પિટલ ડિસ્ચાર્જ સ્લિપ', details: 'હોસ્પિટલ કે ડૉક્ટર દ્વારા અપાયેલી મૂળ જન્મ સ્લિપ.' },
        { name: 'માતા-પિતાના ઓળખ પુરાવા', details: 'માતા અને પિતા બંનેના આધાર કાર્ડ અથવા ચૂંટણી કાર્ડ.' },
        { name: 'લગ્ન નોંધણી પ્રમાણપત્ર', details: 'માતા-પિતાનું મેરેજ સર્ટિફિકેટ (જો ઉપલબ્ધ હોય).' }
      ],
      steps: [
        'સ્થાનિક નગરપાલિકા, મહાનગરપાલિકા અથવા ગ્રામ પંચાયતમાં વિગતો રજૂ કરો.',
        'રજિસ્ટ્રાર હોસ્પિટલના રેકોર્ડ સાથે સરખામણી કરી ખરાઈ કરશે.',
        'ચકાસણી બાદ ડિજિટલ સહી કરેલું જન્મ પ્રમાણપત્ર મેળવો.'
      ],
      portalDescription: 'crsorgi.gov.in પોર્ટલ પર ચકાસો.'
    },
    'ration-card-update': {
      title: 'રેશન કાર્ડ અપડેટ',
      fees: 'જન સેવા કેન્દ્ર અથવા ઓનલાઇન અરજી માટે ₹20 સેવા શુલ્ક.',
      documents: [
        { name: 'હાલનું રેશનકાર્ડ', details: 'મૂળ રેશનકાર્ડ પુસ્તિકા અથવા ડિજિટલ બારકોડેડ NFSA કાર્ડ.' },
        { name: 'નવા સભ્યનું આધાર અને જન્મ દાખલો', details: 'નવપરણિત સભ્ય માટે અગાઉના રેશનકાર્ડમાંથી નામ કમી કર્યાનો દાખલો.' },
        { name: 'સરનામાનો પુરાવો', details: 'દુકાન બદલવા માટે વીજળી બિલ અથવા વેરા પહોંચ.' }
      ],
      steps: [
        'અન્ન અને નાગરિક પુરવઠા પોર્ટલ પર સભ્ય ઉમેરવા અથવા સરનામું બદલવાનો વિકલ્પ પસંદ કરો.',
        'કુટુંબના વડાના આધાર OTP દ્વારા બાયોમેટ્રિક ચકાસણી કરો.',
        'અપડેટ થયેલ ડિજિટલ રેશન કૂપન/સ્લિપ ડાઉનલોડ કરો.'
      ],
      portalDescription: 'ipds.gujarat.gov.in પોર્ટલ પર ઓનલાઇન ટ્રેક કરો.'
    },
    'electricity-bill-assistance': {
      title: 'વીજળી બિલ સહાય અને સબસિડી',
      fees: 'મફત પરામર્શ / ફરિયાદ નોંધણી માટે ₹0 ફી.',
      documents: [
        { name: 'ગ્રાહક નંબર (11 અંક)', details: 'પાછલા વીજળી બિલના જમણા ખૂણે દર્શાવેલ નંબર.' },
        { name: 'મિલકત માલિકીના દસ્તાવેજ', details: 'ઇન્ડેક્સ-૨, રજિસ્ટર્ડ દસ્તાવેજ અથવા ભાડા કરાર.' },
        { name: 'મકાન માલિકનું સંમતિપત્ર (NOC)', details: 'માત્ર ભાડૂઆત દ્વારા નવા મીટરની અરજી માટે.' }
      ],
      steps: [
        'સૂર્ય ગુજરાત સોલાર રૂફટોપ સબસિડી અથવા BPL લાઈફલાઈન ટેરિફ યોગ્યતા તપાસો.',
        'મીટર રીડિંગના ફોટા સાથે વીજ કંપનીના પોર્ટલ પર ફરિયાદ અથવા લોડ ફેરફાર નોંધાવો.',
        'વીજ કંપની દ્વારા સ્થળ તપાસ અને ઉકેલની સ્થિતિ ઓનલાઇન ટ્રેક કરો.'
      ],
      portalDescription: 'ugvcl.com અથવા dgvcl.com પોર્ટલ પર મુલાકાત લો.'
    }
  },
  English: {
    'aadhaar-address-update': {
      title: 'Aadhaar Address Update',
      fees: 'Official UIDAI fee: ₹50 online via myAadhaar; ₹50 at Aadhaar Seva Kendra (non-refundable).',
      documents: [
        { name: 'Valid Address Proof', details: 'Electricity, Water, Gas bill (under 3 months old, in applicant name), Bank passbook with photo & stamp, or registered rent agreement.' },
        { name: '12-digit Aadhaar & Linked Mobile', details: 'Active 12-digit Aadhaar linked with mobile for OTP. If unlinked, update must be done in person at a Kendra.' },
        { name: 'Head of Family (HoF) / Standard Certificate Alternative', details: 'If personal proof is absent: HoF address proof + Proof of Relationship (Ration card / Marksheet / Birth certificate) with HoF OTP consent within 30 days, or UIDAI Standard Certificate signed by Gazetted Officer or Panchayat Head (valid 3 months).' }
      ],
      steps: [
        'Visit the official myAadhaar portal (myaadhaar.uidai.gov.in) and log in with mobile OTP.',
        'Select Address Update — choose Document-based proof or Head of Family (HoF) based update.',
        'Upload self-attested proof scan (PDF/JPEG) or enter HoF details & relationship proof.',
        'Pay ₹50 non-refundable fee and receive Service Request Number (SRN) for tracking (subject to UIDAI verification).'
      ],
      portalDescription: 'Apply on the official portal at myaadhaar.uidai.gov.in.'
    },
    'non-creamy-layer': {
      title: 'Non-Creamy Layer Certificate',
      fees: '₹20 - ₹50 statutory stamp fee depending on taluk office.',
      documents: [
        { name: 'Income Proof', details: 'Last 3 consecutive years ITR or Talati Income Certificate.' },
        { name: 'Caste Proof', details: 'School Leaving Certificate showing applicant\'s caste.' },
        { name: 'Ration Card / ID Proof', details: 'Valid Ration card, Aadhaar or Voter ID.' }
      ],
      steps: [
        'Create an account on Digital Gujarat portal with mobile OTP.',
        'Fill in family income details and upload certified affidavit.',
        'Mamlatdar verifies the documents and issues digitally signed certificate.'
      ],
      portalDescription: 'Apply on the official portal at digitalgujarat.gov.in.'
    },
    'birth-certificate': {
      title: 'Birth Certificate',
      fees: 'Free within 21 days; ₹5-₹20 late fee thereafter.',
      documents: [
        { name: 'Hospital Discharge Certificate', details: 'Original institutional birth slip from hospital or doctor.' },
        { name: 'Parents ID Proofs', details: 'Aadhaar or Voter ID of both father and mother.' },
        { name: 'Marriage Certificate', details: 'Parents\' marriage certificate (if applicable).' }
      ],
      steps: [
        'Submit details to Urban Local Body or Gram Panchayat.',
        'Registrar verifies register entry against institutional records.',
        'Collect digitally stamped birth certificate online or in-person.'
      ],
      portalDescription: 'Verify records on crsorgi.gov.in.'
    },
    'ration-card-update': {
      title: 'Ration Card Update',
      fees: '₹20 service charge at Jan Seva Kendra / Online.',
      documents: [
        { name: 'Existing Ration Card', details: 'Original booklet or digitized NFSA barcoded card.' },
        { name: 'New Member Aadhaar & Birth Certificate', details: 'Deletion certificate from previous card for newly married member.' },
        { name: 'Address Proof', details: 'Electricity bill or property tax receipt for dealer transfer.' }
      ],
      steps: [
        'Select Addition of Member or Change of Address on the food portal.',
        'Authenticate with head of family Aadhaar via biometric/OTP.',
        'Download updated digital ration entitlement slip.'
      ],
      portalDescription: 'Track status on ipds.gujarat.gov.in.'
    },
    'electricity-bill-assistance': {
      title: 'Electricity Bill Assistance',
      fees: 'Free consultation / Tariff dispute filing ₹0.',
      documents: [
        { name: 'Consumer Number (11-digit)', details: 'Found on the top-right of your previous physical power bill.' },
        { name: 'Premises Ownership Document', details: 'Index-II, registered sale deed or tenancy agreement.' },
        { name: 'NOC from Landlord', details: 'Required only if tenant is applying for fresh load/meter.' }
      ],
      steps: [
        'Verify Surya Gujarat solar rooftop subsidy or BPL lifeline tariff.',
        'File grievance on DISCOM portal with photographic meter reading.',
        'Check status and inspection requirements with your provider.'
      ],
      portalDescription: 'Apply on ugvcl.com or dgvcl.com.'
    }
  }
};

/**
 * Comprehensive service identification keywords for English, Hindi, Gujarati, Hinglish and Gujlish
 */
export const MULTILINGUAL_SERVICE_TERMS: Record<string, string[]> = {
  'aadhaar-address-update': [
    'aadhaar', 'aadhar', 'आधार', 'આધાર', 'uidai',
    'address', 'पता', 'सरनामु', 'સરનામું', 'एड्रेस', 'patto', 'pata', 'sarnamu'
  ],
  'birth-certificate': [
    'birth', 'जन्म', 'જન્મ', 'janam', 'crsorgi',
    'દાખલો', 'પ્રમાણપત્ર', 'प्रमाण पत्र', 'सर्टिफिकेट', 'certificate', 'janm'
  ],
  'non-creamy-layer': [
    'creamy', 'caste', 'जाति', 'જાતિ', 'ncl', 'obc', 'ओबीसी', 'ઓબીસી',
    'नॉन क्रीमी', 'નોન ક્રીમી', 'non creamy', 'income certificate', 'आवश्यक'
  ],
  'ration-card-update': [
    'ration', 'राशन', 'રેશન', 'food grain', 'pds',
    'અનાજ', 'સભ્ય', 'कार्ड', 'કાર્ડ', 'rashan', 'ration card'
  ],
  'electricity-bill-assistance': [
    'electricity', 'power bill', 'बिजली', 'વીજળી', 'light bill', 'bill',
    'લાઈટ', 'લાઇટ', 'બિલ', 'मीटर', 'meter', 'solar', 'ugvcl', 'dgvcl'
  ]
};

/**
 * Detect language from text (Devanagari, Gujarati script, or Hinglish/Gujlish keywords)
 */
export function detectQueryLanguage(text: string, currentFallback: SupportedLanguage): SupportedLanguage {
  // Check Devanagari script (Hindi)
  if (/[\u0900-\u097F]/.test(text)) {
    return 'Hindi';
  }
  // Check Gujarati script
  if (/[\u0A80-\u0AFF]/.test(text)) {
    return 'Gujarati';
  }

  const lower = text.toLowerCase();

  // Gujlish patterns (Gujarati words written in Latin script)
  if (/\b(kem|karvu|joiye|che|nathi|ketla|ketli|dastavej|aavshe|maru|maro|karo|sarnamu|dakhlo|pothi|badlavu|madse)\b/.test(lower)) {
    return 'Gujarati';
  }

  // Hinglish patterns (Hindi words written in Latin script)
  if (/\b(kya|kaise|chahiye|karna|kare|hoga|kitna|kitni|dastavez|batao|mera|meri|pata|kijiye|badalna|lagti|lagega|dena|kahan)\b/.test(lower)) {
    return 'Hindi';
  }

  return currentFallback;
}

/**
 * Build a localized answer in Hindi, Gujarati, or English with comprehensive intent matching
 */
export function buildLocalizedAnswer(
  service: ServiceItem,
  queryText: string,
  lang: SupportedLanguage
): string {
  const localized = LOCALIZED_SERVICES[lang]?.[service.id] || LOCALIZED_SERVICES.English[service.id];
  const lower = queryText.toLowerCase();

  // Robust Intent Patterns across English, Hindi (Devanagari + Hinglish), and Gujarati (Script + Gujlish)
  const isFeeQuery = /fee|fees|cost|charge|charges|price|kitna|kitni|paise|खर्च|खर्चा|फीस|शुल्क|कितना|कितने|कितनी|पैसे|દર|રૂપિયા|પૈસા|કેટલા|કેટલી|લાગત|ખર્ચ/i.test(lower);

  const isProcessQuery = /apply|application|process|step|steps|how|kaise|procedure|kese|tarika|chalan|change|update|badalna|badlavu|કેવી રીતે|કેમ|કઈ રીતે|બદલવું|સુધારો|પદ્ધતિ|અરજી|પગલાં|રીત|प्रक्रिया|आवेदन|पद्धति|तरीका|चरण|कैसे|बदलना|बदले|बदलें|अपडेट/i.test(lower);

  const isPortalQuery = /portal|link|website|site|online|where|kahan|kya|ક્યાં|પોર્ટલ|વેબસાઇટ|ઓનલાઇન|લિંક|कहाँ|कहा|पोर्टल|वेबसाइट|ऑनलाइन|लिंक/i.test(lower);

  const isDocQuery = /doc|docs|document|documents|proof|proofs|paper|papers|kya chahiye|joiye|dastavej|dastavez|कागज़|कागज|कागजात|दस्तावेज|दस्तावेज़|प्रमाण|चाहिए|દસ્તાવેજ|પુરાવા|પુરાવો|કાગળ|જોઈએ|જરૂરી/i.test(lower);

  if (lang === 'Hindi') {
    if (isFeeQuery) {
      return `${localized.title} के लिए आधिकारिक शुल्क है: ${localized.fees} आप ${service.portalDomain} पर शुल्क की पुष्टि और ऑनलाइन भुगतान कर सकते हैं।`;
    }
    if (isProcessQuery) {
      return `${localized.title} के लिए आवेदन करने के चरण: ` +
        localized.steps.map((s, i) => `${i + 1}. ${s}`).join(' ');
    }
    if (isPortalQuery) {
      return `${localized.title} का आधिकारिक पोर्टल है: ${service.portalUrl} (${service.portalDomain})।`;
    }
    if (isDocQuery) {
      return `${localized.title} के लिए आवश्यक दस्तावेज़: ` +
        localized.documents.map(d => `${d.name} (${d.details})`).join(', ') +
        '। आधिकारिक पोर्टल पर आवेदन से पूर्व इन दस्तावेज़ों को तैयार रखें।';
    }
    return `${localized.title}: मुख्य दस्तावेज़ हैं - ${localized.documents.map(d => d.name).join(', ')}। आधिकारिक शुल्क: ${localized.fees}। अधिक जानकारी के लिए ${service.portalDomain} पर जाएं।`;
  }

  if (lang === 'Gujarati') {
    if (isFeeQuery) {
      return `${localized.title} માટે સત્તાવાર ફી છે: ${localized.fees} તમે ${service.portalDomain} પર ચકાસણી અને ચુકવણી કરી શકો છો.`;
    }
    if (isProcessQuery) {
      return `${localized.title} માટે અરજી કરવાના પગલાં: ` +
        localized.steps.map((s, i) => `${i + 1}. ${s}`).join(' ');
    }
    if (isPortalQuery) {
      return `${localized.title} માટે સત્તાવાર પોર્ટલ છે: ${service.portalUrl} (${service.portalDomain}).`;
    }
    if (isDocQuery) {
      return `${localized.title} માટે જરૂરી દસ્તાવેજો: ` +
        localized.documents.map(d => `${d.name} (${d.details})`).join(', ') +
        '. સત્તાવાર પોર્ટલ પર અરજી કરતા પહેલા આ દસ્તાવેજો તૈયાર રાખો.';
    }
    return `${localized.title}: મુખ્ય દસ્તાવેજો છે - ${localized.documents.map(d => d.name).join(', ')}. સત્તાવાર ફી: ${localized.fees}. વધુ વિગતો માટે ${service.portalDomain} તપાસો.`;
  }

  // English / Hinglish fallback
  if (isFeeQuery) {
    return `For ${localized.title}, the official fee is: ${localized.fees} You can verify and complete payment on ${service.portalDomain}.`;
  }
  if (isProcessQuery) {
    return `To apply for ${localized.title}, follow these steps: ` +
      localized.steps.map((s, i) => `${i + 1}. ${s}`).join(' ');
  }
  if (isPortalQuery) {
    return `You can access the official portal for ${localized.title} at ${service.portalUrl} (${service.portalDomain}).`;
  }
  if (isDocQuery) {
    return `For ${localized.title}, you need to prepare: ` +
      localized.documents.map(d => `${d.name} (${d.details})`).join(', ') +
      `. Confirm requirements on the official portal before applying.`;
  }
  return `For ${localized.title}: Documents needed: ${localized.documents.map(d => d.name).join(', ')}. Official fee: ${localized.fees}. Portal: ${service.portalDomain}.`;
}

/**
 * Returns localized suggested questions for the active service
 */
export function getLocalizedSuggestions(service: ServiceItem, lang: SupportedLanguage): string[] {
  const localized = LOCALIZED_SERVICES[lang]?.[service.id] || LOCALIZED_SERVICES.English[service.id];

  if (lang === 'Hindi') {
    return [
      `${localized.title} के लिए कौन से दस्तावेज़ चाहिए?`,
      `${localized.title} के लिए आवेदन कैसे करें?`,
      `${localized.title} की आधिकारिक फीस कितनी है?`
    ];
  }
  if (lang === 'Gujarati') {
    return [
      `${localized.title} માટે કયા દસ્તાવેજો જોઈએ?`,
      `${localized.title} માટે કેવી રીતે અરજી કરવી?`,
      `${localized.title} ની સત્તાવાર ફી કેટલી છે?`
    ];
  }
  return [
    `What documents do I need for ${localized.title.toLowerCase()}?`,
    `How do I apply for ${localized.title.toLowerCase()}?`,
    `What are the fees for ${localized.title.toLowerCase()}?`
  ];
}

/**
 * Phonetically transliterates Gujarati Unicode script (0x0A80..0x0AFF)
 * to Devanagari script (0x0900..0x097F).
 * Because Gujarati and Devanagari share exact 1:1 Unicode offsets (-0x0180),
 * this allows Hindi speech engines (available by default on Windows, Chrome, and Android)
 * to pronounce Gujarati text naturally when no dedicated Gujarati voice is installed.
 */
export function gujaratiToDevanagari(text: string): string {
  return text.replace(/[\u0A80-\u0AFF]/g, char => {
    const code = char.charCodeAt(0);
    return String.fromCharCode(code - 0x0180);
  });
}

/**
 * Clean and format text for natural text-to-speech reading in Indian languages
 */
export function prepareUtteranceText(text: string, targetLang: SupportedLanguage): string {
  return text
    .replace(/https?:\/\/[^\s)]+/g, url => {
      return url.replace(/https?:\/\//, '').replace(/\//g, ' ');
    })
    .replace(/₹\s*(\d+)/g, (_, num) => {
      if (targetLang === 'Gujarati') return `${num} રૂપિયા`;
      if (targetLang === 'Hindi') return `${num} रुपये`;
      return `${num} rupees`;
    })
    .replace(/[*_#`~[\]()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Find the best available SpeechSynthesis voice on the system for the target language
 */
export function getBestVoice(voices: SpeechSynthesisVoice[], targetLangCode: string): SpeechSynthesisVoice | null {
  if (!voices || voices.length === 0) return null;

  const target = targetLangCode.toLowerCase();
  const prefix = target.split('-')[0]; // 'gu', 'hi', or 'en'

  // 1. Exact match e.g. 'hi-IN' or 'gu-IN'
  const exact = voices.find(v => v.lang.toLowerCase() === target);
  if (exact) return exact;

  // 2. Prefix match e.g. 'hi' or 'gu'
  const byPrefix = voices.find(v => v.lang.toLowerCase().startsWith(prefix));
  if (byPrefix) return byPrefix;

  // 3. Name match for Gujarati (e.g. 'Dhwani', 'Niranjan', 'Gujarati')
  if (prefix === 'gu') {
    const gujVoice = voices.find(v => /gujarati|dhwani|niranjan/i.test(v.name));
    if (gujVoice) return gujVoice;

    // 4. Fallback for Gujarati: Use Hindi voice (Google हिन्दी, Microsoft Swara/Madhur/Kalpana/Hemant)
    const hindiVoice = voices.find(v =>
      v.lang.toLowerCase().startsWith('hi') ||
      /hindi|हिन्दी|swara|madhur|kalpana|hemant/i.test(v.name)
    );
    if (hindiVoice) return hindiVoice;
  }

  // 5. Name match for Hindi
  if (prefix === 'hi') {
    const hindiVoice = voices.find(v =>
      v.lang.toLowerCase().startsWith('hi') ||
      /hindi|हिन्दी|swara|madhur|kalpana|hemant/i.test(v.name)
    );
    if (hindiVoice) return hindiVoice;
  }

  // 6. Indian English fallback (e.g. 'en-IN', 'Ravi', 'Heera', 'India')
  const indicEnglish = voices.find(v =>
    v.lang.toLowerCase() === 'en-in' ||
    /india|indian|ravi|heera/i.test(v.name)
  );
  if (indicEnglish) return indicEnglish;

  // 7. Multi-language engines (e.g. Google Speech Services on Android / Chrome)
  if (prefix === 'gu' || prefix === 'hi') {
    const multiEngine = voices.find(v => /google|android|samsung|natural/i.test(v.name));
    if (multiEngine) return multiEngine;
    return null;
  }

  // 8. Default system voice for English
  return voices.find(v => v.default) || voices[0] || null;
}

/**
 * Splits text into natural sentence/clause chunks under maxLen (default ~160 chars).
 * Prevents Chromium, Safari, and mobile SpeechSynthesis network buffer overflows on long Indic text.
 */
export function chunkSpeechText(text: string, maxLen = 160): string[] {
  if (!text || text.length <= maxLen) return [text.trim()];

  // Split by Indic and standard sentence delimiters: ।, ?, !, ., \n
  const rawSentences = text.split(/(?<=[।?!.\n])\s+/);
  const chunks: string[] = [];
  let current = '';

  for (const s of rawSentences) {
    const trimmed = s.trim();
    if (!trimmed) continue;

    if (!current) {
      current = trimmed;
    } else if ((current + ' ' + trimmed).length <= maxLen) {
      current += ' ' + trimmed;
    } else {
      chunks.push(current);
      current = trimmed;
    }
  }
  if (current) chunks.push(current);

  // If any individual chunk is still too long, split at comma or semicolon
  const finalChunks: string[] = [];
  for (const chunk of chunks) {
    if (chunk.length <= maxLen) {
      finalChunks.push(chunk);
    } else {
      const subParts = chunk.split(/(?<=[,;])\s+/);
      let subCurrent = '';
      for (const p of subParts) {
        if (!subCurrent) {
          subCurrent = p;
        } else if ((subCurrent + ' ' + p).length <= maxLen) {
          subCurrent += ' ' + p;
        } else {
          finalChunks.push(subCurrent);
          subCurrent = p;
        }
      }
      if (subCurrent) finalChunks.push(subCurrent);
    }
  }

  return finalChunks.length ? finalChunks : [text.trim()];
}
