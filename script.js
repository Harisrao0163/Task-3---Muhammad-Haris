
(function () {
  'use strict';

  /* ============================================================
     SIGNAL TRACE ENGINE
     Every interactive module calls fireTrace() so the IPO loop
     is not just a diagram — it's a live, visible instrument.
  ============================================================ */
  const nodeInput   = document.getElementById('js-node-input');
  const nodeProcess = document.getElementById('js-node-process');
  const nodeOutput  = document.getElementById('js-node-output');
  const link1       = document.getElementById('js-link-1');
  const link2       = document.getElementById('js-link-2');
  const traceLog    = document.getElementById('js-trace-log');

  let traceTimer = null;

  function fireTrace(message) {
    if (traceTimer) clearTimeout(traceTimer);

    traceLog.textContent = message;
    [nodeInput, link1, nodeProcess, link2, nodeOutput].forEach(function (el) {
      el.classList.remove('is-firing', 'is-active');
    });

    nodeInput.classList.add('is-firing');

    setTimeout(function () { link1.classList.add('is-active'); }, 80);
    setTimeout(function () {
      nodeInput.classList.remove('is-firing');
      nodeProcess.classList.add('is-firing');
    }, 220);
    setTimeout(function () { link2.classList.add('is-active'); }, 380);
    setTimeout(function () {
      nodeProcess.classList.remove('is-firing');
      nodeOutput.classList.add('is-firing');
    }, 520);

    traceTimer = setTimeout(function () {
      nodeOutput.classList.remove('is-firing');
    }, 900);
  }

  /* ============================================================
     MODULE 1 — THEME TOGGLE (Output phase)
     Demonstrates: addEventListener, classList.toggle()
  ============================================================ */
  const themeToggle = document.getElementById('js-theme-toggle');

  themeToggle.addEventListener('click', function () {
    const isLight = document.body.classList.toggle('is-light-mode');
    themeToggle.classList.toggle('is-on', isLight);
    themeToggle.setAttribute('aria-checked', String(isLight));
    fireTrace(isLight
      ? 'click → theme:light → body.is-light-mode added'
      : 'click → theme:dark → body.is-light-mode removed');
  });

  /* ============================================================
     MODULE 2 — COUNTER (Process phase: state + business logic)
     Demonstrates: let vs const, state variables, textContent
  ============================================================ */
  const counterDisplay = document.getElementById('js-counter-display');
  const limitNote       = document.getElementById('js-limit-note');
  const incrementBtn    = document.getElementById('js-increment');
  const decrementBtn    = document.getElementById('js-decrement');
  const resetBtn        = document.getElementById('js-reset');

  const COUNTER_MIN = 0;
  const COUNTER_MAX = 10;
  let signalCount = 0; // mutable state — must be 'let', not 'const'

  function renderCounter() {
    counterDisplay.textContent = signalCount; // safe DOM update, no innerHTML
    counterDisplay.classList.toggle('is-limit', signalCount === COUNTER_MAX);

    incrementBtn.disabled = signalCount >= COUNTER_MAX;
    decrementBtn.disabled = signalCount <= COUNTER_MIN;

    if (signalCount >= COUNTER_MAX) {
      limitNote.textContent = 'Upper bound reached — increase disabled.';
    } else if (signalCount <= COUNTER_MIN) {
      limitNote.textContent = 'Lower bound reached — decrease disabled.';
    } else {
      limitNote.textContent = '';
    }
  }

  incrementBtn.addEventListener('click', function () {
    if (signalCount < COUNTER_MAX) signalCount += 1;
    renderCounter();
    fireTrace('click → count+1 → display.textContent = ' + signalCount);
  });

  decrementBtn.addEventListener('click', function () {
    if (signalCount > COUNTER_MIN) signalCount -= 1;
    renderCounter();
    fireTrace('click → count-1 → display.textContent = ' + signalCount);
  });

  resetBtn.addEventListener('click', function () {
    signalCount = 0;
    renderCounter();
    fireTrace('click → count=0 → display.textContent = 0');
  });

  renderCounter(); // initial paint on page load

  /* ============================================================
     MODULE 3 — DYNAMIC TASK LIST (Input phase: createElement)
     Demonstrates: createElement, appendChild, remove(), Enter key
  ============================================================ */
  const taskInput   = document.getElementById('js-task-input');
  const addTaskBtn  = document.getElementById('js-add-task');
  const taskList    = document.getElementById('js-task-list');

  function addTask() {
    const value = taskInput.value.trim();
    if (value === '') {
      taskInput.focus();
      return;
    }

    const li = document.createElement('li');

    const textSpan = document.createElement('span');
    textSpan.className = 'task-text';
    textSpan.textContent = value; // textContent, never innerHTML — avoids XSS

    const removeBtn = document.createElement('button');
    removeBtn.className = 'remove js-remove';
    removeBtn.type = 'button';
    removeBtn.textContent = '✕';
    removeBtn.setAttribute('aria-label', 'Remove signal: ' + value);

    textSpan.addEventListener('click', function () {
      li.classList.toggle('is-done');
      fireTrace('click → task.toggled → li.classList "is-done"');
    });

    removeBtn.addEventListener('click', function () {
      li.remove();
      fireTrace('click → task.removed → node detached from DOM');
    });

    li.appendChild(textSpan);
    li.appendChild(removeBtn);
    taskList.appendChild(li);

    taskInput.value = '';
    taskInput.focus();

    fireTrace('submit → "' + value.slice(0, 24) + (value.length > 24 ? '…' : '') + '" → createElement(li) appended');
  }

  addTaskBtn.addEventListener('click', addTask);

  taskInput.addEventListener('keydown', function (event) {
    if (event.key === 'Enter') {
      addTask();
    }
  });

  /* ============================================================
     FOOTER CLOCK — a system-triggered update (no user input)
     Demonstrates: setInterval, Date object
  ============================================================ */
  const footerClock = document.getElementById('js-footer-clock');

  function updateClock() {
    const now = new Date();
    footerClock.textContent = now.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  }

  updateClock();
  setInterval(updateClock, 1000);

})();