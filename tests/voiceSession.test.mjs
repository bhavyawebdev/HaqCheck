import test from 'node:test';
import assert from 'node:assert/strict';
import { createVoiceSession } from '../src/lib/voiceSession.js';

function harness() {
  let now = 0, id = 0;
  const timers = new Map();
  const recognizers = [], sent = [], statuses = [], transcripts = [];
  let closed = 0;
  const clock = {
    setTimeout(fn, delay) { timers.set(++id, { at: now + delay, fn }); return id; },
    clearTimeout(id) { timers.delete(id); }
  };
  const tick = ms => {
    const until = now + ms;
    while (true) {
      const next = [...timers].filter(([, t]) => t.at <= until).sort((a,b) => a[1].at-b[1].at)[0];
      if (!next) break;
      now = next[1].at; timers.delete(next[0]); next[1].fn();
    }
    now = until;
  };
  const session = createVoiceSession({ language: 'en-IN', clock,
    createRecognition() {
      const rec = { start() { this.onstart?.(); }, abort() { this.aborted = true; } };
      recognizers.push(rec); return rec;
    },
    onSubmit: text => sent.push(text), onClose: () => closed++,
    onStatus: text => statuses.push(text), onTranscript: text => transcripts.push(text)
  });
  const result = (...texts) => recognizers.at(-1).onresult?.({ results: texts.map(transcript => [{ transcript }]) });
  return {session, recognizers, sent, statuses, transcripts, tick, result, get closed() {return closed;} };
}
test('silence without a question shuts the microphone off without sending', () => {
  const h=harness(); h.tick(4999); assert.equal(h.closed,0); h.tick(1);
  assert.equal(h.closed,1); assert.deepEqual(h.sent,[]); assert.equal(h.recognizers[0].aborted,true);
});
test('waits five seconds after speech ends, sends the whole question exactly once', () => {
  const h=harness(), rec=h.recognizers[0]; rec.onspeechstart(); h.result('Which documents');
  h.tick(10000); assert.deepEqual(h.sent,[]);
  h.result('Which documents', 'do I need for Aadhaar?'); rec.onspeechend();
  h.tick(4999); assert.deepEqual(h.sent,[]); h.tick(1); h.tick(10000);
  assert.deepEqual(h.sent,['Which documents do I need for Aadhaar?']); assert.equal(h.closed,1);
});
test('new speech resets the five-second deadline', () => {
  const h=harness(); h.result('Aadhaar'); h.tick(4000); h.result('Aadhaar address update');
  h.tick(4000); assert.equal(h.closed,0); h.tick(1000); assert.deepEqual(h.sent,['Aadhaar address update']);
});
test('early browser end restarts recognition without resetting silence or losing words', () => {
  const h=harness(); h.result('birth certificate'); h.tick(2000); h.recognizers[0].onend();
  h.tick(150); assert.equal(h.recognizers.length,2); h.result('documents');
  h.tick(5000); assert.deepEqual(h.sent,['birth certificate documents']);
});
test('repeated browser end cannot keep an empty microphone open indefinitely', () => {
  const h=harness(); h.tick(2000); h.recognizers[0].onend(); h.tick(3000);
  assert.equal(h.closed,1); assert.deepEqual(h.sent,[]);
});
test('cancel and unmount stop the timer and discard pending submission', () => {
  const h=harness(); h.result('Aadhaar'); const late=h.recognizers[0].onresult;
  h.session.cancel(); late({results:[[{transcript:'late result'}]]}); h.tick(10000);
  assert.deepEqual(h.sent,[]); assert.equal(h.closed,1);
});
test('permission failure does not submit a partial question or retry', () => {
  const h=harness(); h.result('Aadhaar'); h.recognizers[0].onerror({error:'not-allowed'}); h.tick(10000);
  assert.deepEqual(h.sent,[]); assert.equal(h.recognizers.length,1); assert.match(h.statuses.at(-1),/denied/);
});
test('manual send and late timeout cannot duplicate a submission', () => {
  const h=harness(); h.result('Ration card'); h.session.submit(); h.session.submit(); h.tick(10000);
  assert.deepEqual(h.sent,['Ration card']);
});
