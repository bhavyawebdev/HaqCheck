export type ScreenType = 
  | 'landing' 
  | 'services' 
  | 'guidance' 
  | 'voice-active' 
  | 'voice-initial' 
  | 'voice-preview';

export type VoiceState = 
  | 'ready' 
  | 'listening' 
  | 'processing' 
  | 'speaking' 
  | 'guidance' 
  | 'permission';

export interface ServiceItem {
  id: string;
  title: string;
  subtitle?: string;
  description: string;
  iconType: 'aadhaar' | 'ncl' | 'birth' | 'ration' | 'electricity';
  fees: string;
  portalUrl: string;
  portalDomain: string;
  requiredDocuments: Array<{
    name: string;
    details: string;
    isPrimary?: boolean;
  }>;
  applicationProcess: Array<{
    step: number;
    title?: string;
    description: string;
  }>;
}
