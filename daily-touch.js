// Optional TIPCore 0.6.0 Daily Touch producer. The practice engine remains the
// authority for completion, scoring, progression and the existing saved state.
(() => {
  'use strict';
  let active = null;
  const api = import('./vendor/tipcore-0.6.0/daily-touch/1.1.0/index.mjs').catch(() => null);
  const originalBegin = $('begin').onclick;
  $('begin').onclick = function (event) {
    const starting = screen === 'setup';
    if (starting) active = null;
    originalBegin.call(this, event);
    try {
      if (!starting || !event?.isTrusted || screen !== 'play' || block !== 0 ||
          results.length !== 0 || blocks.length !== 3) return;
      // In-memory only: unfinished sessions are not restored by the practice engine.
      const id = globalThis.crypto.randomUUID?.() ??
        Array.from(globalThis.crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
      active = {id, practiceId: current, context, initialTotal: state.total, scores: []};
    } catch { active = null; }
  };

  // Any departure from the active practice/transition cancels its eligibility.
  const originalShow = show;
  show = function (id, heading) {
    if (id !== 'play' && id !== 'transition') active = null;
    return originalShow(id, heading);
  };

  function record(session) {
    try {
      // finish() has run synchronously and saved the original state. Verify the
      // actual persisted bytes, exact increment and all three recorded blocks.
      if (screen !== 'complete' || block !== 2 || current !== session.practiceId ||
          context !== session.context || blocks.length !== 3 || results.length !== 3 ||
          !results.every((n, i) => n === session.scores[i]) ||
          !Number.isSafeInteger(session.initialTotal) || session.initialTotal < 0 ||
          state.total !== session.initialTotal + 1 ||
          state.practice[current]?.last !== results.reduce((a, b) => a + b, 0) ||
          localStorage.getItem(STORE) !== JSON.stringify(state)) return;
      const facts = Object.freeze({
        directUserAction: true, newCompletion: true, normalExperience: true,
        persistedAndValidated: true, context: session.context, completedBlocks: 3,
        recordedRepetitions: 9, progressIncremented: true,
        completionKey: session.id, completedAt: new Date().toISOString()
      });
      // Never await optional bookkeeping in the practice UI; no retries or
      // fallback identity if unavailable. The contract also deduplicates events.
      void api.then(async core => {
        if (!core) return;
        const entry = await core.tip9Completion(facts);
        if (entry) await core.createIndexedDBStore().record(entry);
      }).catch(() => {});
    } catch { /* Optional ledger/readback failure cannot affect practice. */ }
  }

  // Only the actual score controls can qualify a session. Keep their existing
  // handlers and all progression rules intact; count even 0/3 as a recorded block.
  document.querySelectorAll('.score').forEach(button => {
    const originalScore = button.onclick;
    button.onclick = function (event) {
      let final = null;
      try {
        const n = +button.dataset.score;
        if (active && screen === 'play' && Number.isInteger(n) && n >= 0 && n <= 3 &&
            results.length === block) {
          if (!event?.isTrusted || active.practiceId !== current || active.context !== context ||
              blocks.length !== 3 || active.scores.length !== block ||
              !results.every((score, i) => score === active.scores[i])) active = null;
          else {
            active.scores.push(n);
            if (block === 2) {
              final = active;
              active = null; // Consume before the final callback, including on failure.
            }
          }
        }
      } catch { active = null; final = null; }
      originalScore.call(this, event);
      if (final) record(final);
    };
  });
})();
