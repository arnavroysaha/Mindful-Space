// Page interactions: mobile navigation, breathing timer and resource prompts.
(() => {
  const menu = document.querySelector('#menuBtn');
  const nav = document.querySelector('#nav');
  menu.addEventListener('click', () => {
    const opened = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(opened));
  });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
  }));

  // The breathing timer runs for one minute and can be reset at any time.
  const orb = document.querySelector('#orb');
  const phaseLabel = document.querySelector('#phase');
  const secondsLabel = document.querySelector('#seconds');
  const status = document.querySelector('#breathStatus');
  const start = document.querySelector('#start');
  const reset = document.querySelector('#reset');
  let seconds = 60, elapsed = 0, clock = null;

  const drawTime = () => { secondsLabel.textContent = `${seconds} seconds`; };
  const drawPhase = () => {
    const step = elapsed % 10;
    orb.classList.toggle('in', step < 4);
    orb.classList.toggle('out', step >= 6);
    phaseLabel.textContent = step < 4 ? 'Breathe in' : step < 6 ? 'Pause' : 'Breathe out';
  };
  const finish = () => {
    clearInterval(clock); clock = null;
    start.disabled = false; start.textContent = 'Start again';
    orb.classList.remove('in', 'out');
    phaseLabel.textContent = 'Complete';
    status.textContent = 'Your minute is complete. Take your time.';
  };

  start.addEventListener('click', () => {
    if (clock) return;
    if (seconds === 0) { seconds = 60; elapsed = 0; drawTime(); }
    start.disabled = true;
    status.textContent = 'Follow the circle at a comfortable pace.';
    drawPhase();
    clock = setInterval(() => {
      seconds--; elapsed++; drawTime();
      if (seconds <= 0) { seconds = 0; drawTime(); finish(); }
      else drawPhase();
    }, 1000);
  });
  reset.addEventListener('click', () => {
    clearInterval(clock); clock = null; seconds = 60; elapsed = 0; drawTime();
    start.disabled = false; start.textContent = 'Start';
    phaseLabel.textContent = 'Ready?'; orb.classList.remove('in', 'out');
    status.textContent = 'Choose start whenever you are ready.';
  });

  // Check-in selections are temporary and are not stored or sent anywhere.
  const notes = {
    Calm: 'It is good to notice a calmer moment. You can simply enjoy it.',
    Okay: 'Okay is a perfectly valid place to be. No need to force a different feeling.',
    Tired: 'A small pause or some rest might help, if that is available to you.',
    Stressed: 'Try choosing one small next step, and consider talking with someone you trust.',
    Unsure: 'You do not have to name the feeling right away. Give yourself a little time.'
  };
  const moodButtons = document.querySelectorAll('[data-mood]');
  const moodResult = document.querySelector('#moodResult');
  moodButtons.forEach(button => button.addEventListener('click', () => {
    moodButtons.forEach(item => item.setAttribute('aria-pressed', 'false'));
    button.setAttribute('aria-pressed', 'true');
    moodResult.textContent = `${button.dataset.mood}: ${notes[button.dataset.mood]}`;
  }));
  document.querySelector('#clearMood').addEventListener('click', () => {
    moodButtons.forEach(item => item.setAttribute('aria-pressed', 'false'));
    moodResult.textContent = 'Your check-in will appear here.';
  });

  // Resource explorer content is general education, not clinical guidance.
  const resources = {
    stress: ['Break a large task into one small first step.', 'Take a short screen break and get some water.', 'Tell a trusted person what has been difficult.'],
    connection: ['Send a simple hello to someone you trust.', 'Spend a little time with family or friends.', 'Ask someone if they have time for a conversation.'],
    support: ['Talk with a trusted adult or family member.', 'Ask your school about a counsellor.', 'Consider a qualified mental health professional.'],
    rest: ['Try a consistent wind-down time.', 'Make room for regular meals and water.', 'Choose enjoyable movement and breaks.']
  };
  const topic = document.querySelector('#topic');
  const result = document.querySelector('#resourceResult');
  function updateResources() {
    const lines = resources[topic.value].map(line => `<li>${line}</li>`).join('');
    result.innerHTML = `<ul>${lines}</ul>`;
  }
  topic.addEventListener('change', updateResources);
  updateResources();

  const focusLength = document.querySelector('#focusLength');
  const focusClock = document.querySelector('#focusClock');
  const focusStart = document.querySelector('#focusStart');
  const focusPause = document.querySelector('#focusPause');
  const focusReset = document.querySelector('#focusReset');
  const focusStatus = document.querySelector('#focusStatus');
  let focusRemaining = Number(focusLength.value) * 60;
  let focusInterval = null;

  function showFocusTime() {
    const mins = Math.floor(focusRemaining / 60);
    const secs = focusRemaining % 60;
    focusClock.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function stopFocusClock() {
    clearInterval(focusInterval);
    focusInterval = null;
  }

  focusLength.addEventListener('change', () => {
    stopFocusClock();
    focusRemaining = Number(focusLength.value) * 60;
    showFocusTime();
    focusStatus.textContent = 'Session length updated. Start whenever you are ready.';
  });

  focusStart.addEventListener('click', () => {
    if (focusInterval || focusRemaining <= 0) return;
    focusStatus.textContent = 'Your session is running. Keep the task manageable.';
    focusInterval = setInterval(() => {
      focusRemaining -= 1;
      showFocusTime();
      if (focusRemaining <= 0) {
        stopFocusClock();
        focusStatus.textContent = 'Session complete. Take a comfortable break.';
      }
    }, 1000);
  });

  focusPause.addEventListener('click', () => {
    if (!focusInterval) return;
    stopFocusClock();
    focusStatus.textContent = 'Paused. Continue when it suits you.';
  });

  focusReset.addEventListener('click', () => {
    stopFocusClock();
    focusRemaining = Number(focusLength.value) * 60;
    showFocusTime();
    focusStatus.textContent = 'Timer reset. Choose one small task to focus on.';
  });

  showFocusTime();

  const reflectionPrompts = [
    'What is one small thing that went better than you expected today?',
    'What helped you get through a busy moment recently?',
    'What is something you would like to make time for this week?',
    'Who made your day a little easier, and how?',
    'What is one thing you learned about yourself today?'
  ];
  const reflectionPrompt = document.querySelector('#reflectionPrompt');
  const newPrompt = document.querySelector('#newPrompt');
  const reflectionNote = document.querySelector('#reflectionNote');
  const noteCount = document.querySelector('#noteCount');
  let promptPosition = 0;

  newPrompt.addEventListener('click', () => {
    promptPosition = (promptPosition + 1) % reflectionPrompts.length;
    reflectionPrompt.textContent = reflectionPrompts[promptPosition];
  });

  reflectionNote.addEventListener('input', () => {
    noteCount.textContent = `${reflectionNote.value.length} / 500 characters`;
  });

  const makePlan = document.querySelector('#makePlan');
  const planResult = document.querySelector('#planResult');
  const planChoices = document.querySelectorAll('.plan-options input[type="checkbox"]');

  makePlan.addEventListener('click', () => {
    const pickedSteps = Array.from(planChoices)
      .filter(choice => choice.checked)
      .map(choice => choice.value);

    if (pickedSteps.length === 0) {
      planResult.textContent = 'Choose at least one small step to create your plan.';
      return;
    }

    planResult.innerHTML = `<strong>Your small-step plan</strong><ul>${pickedSteps.map(step => `<li>${step}</li>`).join('')}</ul>`;
  });

})();
