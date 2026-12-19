/* TIP9 Phase 2A.1 — presentation and navigation only. The practice engine and its
   storage schema remain unchanged. The sidecar records a single real completion,
   never guessing a historical practice/context from recommendation history. */
(function () {
  'use strict';
  const LAST = 'tip9PracticeExperienceV1';
  let last = null;
  let help = false;
  let libraryFromComplete = false;
  let focusSelection = null;
  const settingLabels = {range:'Driving Range',bay:'Indoor Bay / Simulator',green:'Putting Green',short:'Short Game Area',noball:'No Ball Practice'};
  try { last = JSON.parse(localStorage.getItem(LAST) || 'null'); } catch {}
  function validLast() {
    if (!last || last.version !== 1 || last.total !== state.total || !Number.isInteger(last.total) || last.total < 1 ||
        !Number.isInteger(last.level) || last.level < 1 || last.level > 3 ||
        !Number.isInteger(last.score) || last.score < 0 || last.score > 9) return null;
    const p = TIP9_PRACTICES.find(p => p.id === last.id);
    if (!p || !p.contexts.includes(last.context) || ps(p.id).last !== last.score) return null;
    return p;
  }
  function writeLast() {
    try { localStorage.setItem(LAST, JSON.stringify(last)); } catch {}
  }
  function recordCompletion() {
    last = {version:1,id:current,context,level:completedLevel,total:state.total,
      score:results.reduce((a,b)=>a+b,0),feel:null};
    writeLast();
  }
  function nextLabel(p) {
    return ps(p.id).level > last.level ? 'Continue at Level ' + ps(p.id).level : 'Repeat practice';
  }
  function renderHomeExperience() {
    const p = validLast();
    $('firstNine').hidden = Number(state.total || 0) > 0;
    if (!state.total) $('total').textContent = 'Track your progress';
    $('repeatLast').hidden = !p;
    if (!p) return;
    $('lastName').textContent = p.name;
    const outcome = p.type === 'SKILL' ? last.score + '/9' : '9 ' + (last.context === 'noball' ? 'reps' : 'balls') + (['Felt Good','Keep Working'].includes(last.feel) ? ' · '+last.feel : '');
    $('lastResult').textContent = names[last.context] + ' · Level ' + last.level + ' · ' + outcome;
    $('lastAction').textContent = nextLabel(p) + ' →';
  }
  function renderProgress() {
    $('practiceTotal').textContent = state.total || 0;
    const list = $('practiceProgress');
    list.replaceChildren();
    const recorded = TIP9_PRACTICES.filter(p => ps(p.id).last !== null);
    if (!recorded.length) {
      const empty = document.createElement('p');
      empty.className = 'tip-card small';
      empty.textContent = 'Your completed practices will appear here. Start a TIP9 to build your progress.';
      list.append(empty);
      return;
    }
    for (const p of recorded) {
      const s = ps(p.id), card = document.createElement('article');
      card.className = 'tip-card tip-stack experience-progress';
      const name = document.createElement('h3'), detail = document.createElement('p');
      name.textContent = p.name;
      detail.className = 'small';
      detail.textContent = (p.type === 'SKILL' ? 'Skill' : 'Swing') + ' · Current level ' + s.level +
        (p.type === 'SKILL' ? ' · Last ' + s.last + '/9 · Best ' + s.best + '/9' :
          (['Felt Good','Keep Working'].includes(s.feel) ? ' · Recorded reflection: ' + s.feel : ''));
      card.append(name, detail);
      list.append(card);
    }
  }
  function renderNextNine() {
    const p = validLast();
    const ready = p && (p.type === 'SKILL' || !$('done').classList.contains('hidden'));
    $('nextNineActions').hidden = !ready;
    if (!p) return;
    $('repeatPractice').textContent = nextLabel(p);
    $('nextNineCopy').textContent = ps(p.id).level > last.level ?
      'Continue with your newly unlocked level, or choose a different focus in this setting.' :
      'Stay with the same focus or choose a different practice in this setting.';
  }
  function repeat() {
    const p = validLast();
    if (!p) return;
    context = last.context;
    openPractice(p.id,'repeat');
  }
  // The original suggestion still uses the existing context pool, recommendation
  // history and earned level. List the other compatible practices on this same
  // screen, without re-running recommendations or saving a selection.
  function renderFocusChoices() {
    const list = $('focusList');
    const setting = context;
    const suggested = current;
    $('recContext').textContent = settingLabels[setting] || names[setting];
    list.replaceChildren();
    for (const type of ['SWING','SKILL']) {
      const choices = pool(setting).filter(p => p.type === type && p.id !== suggested);
      if (!choices.length) continue;
      const group = document.createElement('div');
      group.className = 'focus-group';
      const heading = document.createElement('h3');
      heading.className = 'focus-group-title';
      heading.textContent = type === 'SWING' ? 'Swing · Movement and feel' : 'Skill · Outcomes and execution';
      group.append(heading);
      for (const p of choices) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'tip-card focus-option';
        b.dataset.focusPractice = p.id;
        const copy = document.createElement('span');
        const name = document.createElement('strong');
        const desc = document.createElement('span');
        const arrow = document.createElement('span');
        copy.className = 'focus-option-copy';
        name.textContent = p.name;
        desc.className = 'small';
        desc.textContent = p.desc;
        arrow.className = 'focus-chevron';
        arrow.textContent = '›';
        arrow.setAttribute('aria-hidden','true');
        copy.append(name,desc);
        b.append(copy,arrow);
        b.onclick = () => {
          if (screen !== 'recommend') return;
          focusSelection = {setting,suggested};
          context = setting;
          openPractice(p.id,'focus');
        };
        group.append(b);
      }
      list.append(group);
    }
  }
  // Preparation is a view of the existing drill data and level, not a second
  // practice engine. Re-render the explanatory stage labels on context changes.
  const engineRenderSetup = renderSetup;
  renderSetup = function() {
    engineRenderSetup();
    const p = practice();
    const level = Math.max(1,Math.min(3,ps(p.id).level));
    $('setupStageFirst').textContent = level === 1 ? (p.type === 'SWING' ? 'Find' : 'Learn') : level === 2 ? 'Control' : 'Perform';
    const activity = context === 'noball' ? 'Complete three rehearsals' : 'Hit three balls';
    $('setupGuidance').textContent = activity + ' at a time. Then record how many met the success goal. TIP9 guides you between blocks; you decide when to continue.' +
      (p.type === 'SWING' ? ' Reflect on how it felt at the end.' : '');
  };
  const engineShow = show;
  show = function(id,heading) {
    const previous = screen;
    if (id === 'welcome' && !help) {
      current = null; context = null;
      $('total').textContent = (state.total||0) + ' TIP9' + (state.total===1?'':'s') + ' completed';
      id = 'home'; heading = 'homeTitle';
    }
    if (id === 'complete' && previous === 'play' && results.length === 3) recordCompletion();
    if (id === 'home') { libraryFromComplete = false; focusSelection = null; renderHomeExperience(); }
    if (id === 'recommend') renderFocusChoices();
    if (id === 'myPracticeScreen') renderProgress();
    if (id === 'complete') renderNextNine();
    engineShow(id,heading);
  };
  const originalHow = $('how').onclick;
  $('how').onclick = function() {
    help = true;
    try { originalHow(); } finally { help = false; }
  };
  $('startPractice').onclick = function() {
    if (screen !== 'home') return;
    if (!state.seen) { state.seen = true; save(); }
    show('choose');
  };
  $('chooseBack').onclick = home;
  $('changeContext').onclick = () => show('choose');
  $('myPractice').onclick = () => show('myPracticeScreen');
  $('myPracticeBack').onclick = home;
  $('repeatLast').onclick = () => { if (screen === 'home') repeat(); };
  $('repeatPractice').onclick = () => {
    if (screen === 'complete' && !$('nextNineActions').hidden) repeat();
  };
  $('chooseAnotherPractice').onclick = () => {
    if (screen !== 'complete' || $('nextNineActions').hidden) return;
    libraryFromComplete = true;
    renderLibrary(context);
  };
  const originalBack = $('setupBack').onclick;
  $('setupBack').onclick = () => {
    if (setupSource === 'repeat') return home();
    if (setupSource === 'focus' && focusSelection) {
      // Restore the actual suggestion and original setting, even if the golfer
      // explored a different compatible setting in preparation.
      ({setting:context,suggested:current} = focusSelection);
      focusSelection = null;
      return renderRecommendation();
    }
    originalBack();
  };
  const originalLibraryBack = $('libraryBack').onclick;
  $('libraryBack').onclick = () => libraryFromComplete ? home() : originalLibraryBack();
  document.querySelectorAll('.feeling').forEach(b => b.addEventListener('click', () => {
    if (screen !== 'complete' || !validLast() || b.getAttribute('aria-pressed') !== 'true') return;
    last.feel = b.dataset.feel;
    writeLast();
    renderNextNine();
  }));
  const originalReset = $('reset').onclick;
  $('reset').onclick = () => {
    const before = localStorage.getItem(STORE);
    originalReset();
    if (before !== null && localStorage.getItem(STORE) === null) {
      try { localStorage.removeItem(LAST); } catch {}
      last = null;
    }
  };
  // Both returning and new golfers land on the same home, without a storage write.
  home();
})();
