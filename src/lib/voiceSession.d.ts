export interface VoiceSession { cancel(): void; submit(): void; }
export function createVoiceSession(options: {
  createRecognition: () => any;
  language: string;
  onTranscript: (text: string) => void;
  onStatus: (text: string) => void;
  onSubmit: (text: string) => void;
  onClose: () => void;
  clock?: any;
}): VoiceSession;
