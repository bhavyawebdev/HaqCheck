// One user-started turn. Browser recognition may end early; the silence deadline owns submission.
export function createVoiceSession({ createRecognition, language, onTranscript, onStatus, onSubmit, onClose, clock = globalThis }) {
  let closed = false;
  let speechActive = false;
  let recognition;
  let timer;
  let completed = '';
  let current = '';
  let retryTimer;
  const transcript = () => [completed, current].filter(Boolean).join(' ').trim();
  const clearTimer = () => clock.clearTimeout(timer);
  const finish = (submit = false, reason = '') => {
    if (closed) return;
    closed = true;
    clearTimer();
    clock.clearTimeout(retryTimer);
    if (recognition) {
      recognition.onresult = recognition.onend = recognition.onerror = recognition.onstart = recognition.onspeechstart = recognition.onspeechend = null;
      recognition.abort();
    }
    const text = transcript();
    onClose();
    if (submit && text) onSubmit(text);
    else onStatus(reason || (submit ? 'No speech detected. Tap the microphone to try again.' : 'Microphone off. Question not sent.'));
  };
  const armSilence = () => {
    clearTimer();
    timer = clock.setTimeout(() => finish(true), 5000);
  };
  const connect = () => {
    if (closed) return;
    const rec = createRecognition();
    recognition = rec;
    rec.lang = language;
    rec.continuous = true;
    rec.interimResults = true;
    rec.onstart = () => {
      if (closed) return;
      onStatus('Listening — your question sends after 5 seconds of silence');
      // Restarting recognition must not extend the existing silence deadline.
      if (timer === undefined) armSilence();
    };
    rec.onspeechstart = () => { if (!closed) { speechActive = true; clearTimer(); timer = undefined; } };
    rec.onspeechend = () => { if (!closed) { speechActive = false; armSilence(); } };
    rec.onresult = event => {
      if (closed) return;
      current = Array.from(event.results).map(result => result[0].transcript).join(' ').trim();
      onTranscript(transcript());
      if (!speechActive) armSilence();
    };
    rec.onerror = event => {
      if (closed || event.error === 'no-speech') return;
      finish(false, event.error === 'not-allowed' || event.error === 'service-not-allowed'
        ? 'Microphone access was denied. Allow it in your browser or use the keyboard.'
        : 'Voice input could not connect. Try again or use the keyboard.');
    };
    rec.onend = () => {
      if (closed) return;
      speechActive = false;
      completed = transcript();
      current = '';
      if (timer === undefined) armSilence();
      retryTimer = clock.setTimeout(connect, 150);
    };
    try { rec.start(); } catch { finish(false, 'Could not start the microphone. Try again or use the keyboard.'); }
  };
  connect();
  return { cancel: () => finish(false), submit: () => finish(true) };
}
