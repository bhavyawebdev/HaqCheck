import { ServiceItem } from '../types';

export const SERVICES: ServiceItem[] = [
  {
    id: 'aadhaar-address-update',
    title: 'Aadhaar Address Update',
    subtitle: 'UIDAI Official Procedure',
    description: 'Understand the documents and procedure for updating your residential Aadhaar address.',
    iconType: 'aadhaar',
    fees: '₹50 online update charge via UIDAI portal.',
    portalUrl: 'https://myaadhaar.uidai.gov.in',
    portalDomain: 'myaadhaar.uidai.gov.in',
    requiredDocuments: [
      {
        name: 'Electricity Bill',
        details: 'Not older than 3 months, in citizen\'s name.',
        isPrimary: true
      },
      {
        name: '12-digit Aadhaar Number',
        details: 'Active 12-digit Aadhaar number (linked with mobile for OTP)'
      },
      {
        name: 'Valid standard address proof',
        details: 'Mobile number linked with Aadhaar (for OTP verification) / alternative if utility bill is unavailable'
      }
    ],
    applicationProcess: [
      {
        step: 1,
        title: 'Visit myAadhaar',
        description: 'Visit official myAadhaar portal (myaadhaar.uidai.gov.in)'
      },
      {
        step: 2,
        title: 'Authenticate your account',
        description: 'Authenticate via OTP sent to registered mobile number'
      },
      {
        step: 3,
        title: 'Upload your address document',
        description: 'Upload self-attested electricity bill scan (PDF/JPEG)'
      },
      {
        step: 4,
        description: 'Receive Service Request Number (SRN) for tracking'
      }
    ]
  },
  {
    id: 'non-creamy-layer',
    title: 'Non-Creamy Layer Certificate',
    subtitle: 'State Revenue Department',
    description: 'Explore eligibility criteria, required income documentation, and certificate issuance steps.',
    iconType: 'ncl',
    fees: '₹20 - ₹50 statutory stamp fee depending on taluk office.',
    portalUrl: 'https://digitalgujarat.gov.in',
    portalDomain: 'digitalgujarat.gov.in',
    requiredDocuments: [
      {
        name: 'Income Proof',
        details: 'Last 3 consecutive years Income Tax Returns or Talati Income Certificate.',
        isPrimary: true
      },
      {
        name: 'Caste Proof',
        details: 'School Leaving Certificate showing parent\'s/applicant\'s caste.'
      },
      {
        name: 'Ration Card / ID Proof',
        details: 'Valid Ration card, Aadhaar or Voter ID.'
      }
    ],
    applicationProcess: [
      {
        step: 1,
        title: 'Login to Digital Gujarat',
        description: 'Create an account on Digital Gujarat portal with mobile OTP.'
      },
      {
        step: 2,
        title: 'Submit Application Form',
        description: 'Fill in family income details and upload certified affidavit.'
      },
      {
        step: 3,
        title: 'Verification & Download',
        description: 'Mamlatdar verifies the documents and issues digitally signed certificate.'
      }
    ]
  },
  {
    id: 'birth-certificate',
    title: 'Birth Certificate',
    subtitle: 'Municipal Corporation / Panchayat',
    description: 'Verify records, delayed registrations, and issuance through municipal authorities or panchayats.',
    iconType: 'birth',
    fees: 'Free within 21 days; ₹5-₹20 late fee thereafter.',
    portalUrl: 'https://crsorgi.gov.in',
    portalDomain: 'crsorgi.gov.in',
    requiredDocuments: [
      {
        name: 'Hospital Discharge Certificate',
        details: 'Original institutional birth slip from hospital or doctor.',
        isPrimary: true
      },
      {
        name: 'Parents ID Proofs',
        details: 'Aadhaar / Voter ID of both father and mother.'
      },
      {
        name: 'Marriage Certificate',
        details: 'Parents\' marriage certificate (if applicable).'
      }
    ],
    applicationProcess: [
      {
        step: 1,
        title: 'Locate Local Registrar',
        description: 'Submit to Urban Local Body (Nagar Palika/Municipal Corp) or Gram Panchayat.'
      },
      {
        step: 2,
        title: 'Verification',
        description: 'Registrar verifies register entry against institutional records.'
      },
      {
        step: 3,
        title: 'Certificate Issuance',
        description: 'Collect digitally stamped birth certificate online or in-person.'
      }
    ]
  },
  {
    id: 'ration-card-update',
    title: 'Ration Card Update',
    subtitle: 'Food & Civil Supplies Department',
    description: 'Receive step-by-step guidance on adding family members, head of household updates, and dealer transfer.',
    iconType: 'ration',
    fees: '₹20 service charge at Jan Seva Kendra / Online.',
    portalUrl: 'https://ipds.gujarat.gov.in',
    portalDomain: 'ipds.gujarat.gov.in',
    requiredDocuments: [
      {
        name: 'Existing Ration Card',
        details: 'Original booklet or digitized NFSA barcoded card.',
        isPrimary: true
      },
      {
        name: 'New Member Aadhaar & Birth Certificate',
        details: 'For newly married member: Deletion certificate from previous card.'
      },
      {
        name: 'Address Proof',
        details: 'Electricity bill or property tax receipt for dealer transfer.'
      }
    ],
    applicationProcess: [
      {
        step: 1,
        title: 'Select Service on e-Kutumb',
        description: 'Select Addition of Member or Change of Address on the food portal.'
      },
      {
        step: 2,
        title: 'Biometric / OTP Verification',
        description: 'Authenticate with head of family Aadhaar.'
      },
      {
        step: 3,
        title: 'FPS Allocation',
        description: 'Download updated digital ration entitlement slip.'
      }
    ]
  },
  {
    id: 'electricity-bill-assistance',
    title: 'Electricity Bill Assistance',
    subtitle: 'State DISCOM / Surya Gujarat',
    description: 'Understand utility subsidy tariffs, billing dispute filing, and meter connection applications.',
    iconType: 'electricity',
    fees: 'Free consultation / Tariff dispute filing ₹0.',
    portalUrl: 'https://ugvcl.com',
    portalDomain: 'ugvcl.com / dgvcl.com',
    requiredDocuments: [
      {
        name: 'Consumer Number (11-digit)',
        details: 'Found on the top-right of your previous physical power bill.',
        isPrimary: true
      },
      {
        name: 'Premises Ownership Document',
        details: 'Index-II or registered sale deed or tenancy agreement.'
      },
      {
        name: 'NOC from Landlord',
        details: 'Required only if tenant is applying for fresh load/meter.'
      }
    ],
    applicationProcess: [
      {
        step: 1,
        title: 'Check Subsidy Eligibility',
        description: 'Verify Surya Gujarat solar rooftop subsidy or BPL lifeline tariff.'
      },
      {
        step: 2,
        title: 'Submit Dispute or Load Change',
        description: 'File grievance on DISCOM portal with photographic meter reading.'
      },
      {
        step: 3,
        title: 'Field Verification',
        description: 'Check the status and any inspection requirements with your electricity provider.'
      }
    ]
  }
];
