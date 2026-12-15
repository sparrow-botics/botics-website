(() => {
  const form = document.getElementById('configForm');
  if (!form) return;

  const $ = (id) => document.getElementById(id);
  const briefPreview = $('briefPreview');
  const stepPills = [...document.querySelectorAll('.step-pill')];
  const prefillBanner = $('prefillBanner');
  const prefillText = $('prefillText');

  const textVal = (name) =>
    [...form.querySelectorAll(`[name="${name}"]`)]
      .filter((el) => el.type !== 'checkbox' && el.type !== 'radio')
      .map((el) => el.value.trim())
      .filter(Boolean)
      .join(', ');

  const checkedVals = (name) =>
    [...form.querySelectorAll(`[name="${name}"]:checked`)].map((el) => el.value);

  // Enforce max 3 priorities in Step 05
  const optChecks = [...form.querySelectorAll('[name="optimize"]')];
  optChecks.forEach((el) =>
    el.addEventListener('change', () => {
      const picked = checkedVals('optimize');
      if (picked.length > 3) {
        el.checked = false;
        $('optHint').textContent = 'Please select no more than three priorities.';
      } else {
        $('optHint').textContent = `${picked.length} of 3 selected.`;
      }
      updateLiveState();
    })
  );

  // Parse URL parameters for deep-linking from Applications / Products pages
  function applyUrlPrefill() {
    const params = new URLSearchParams(window.location.search);
    const notes = [];

    const robot = params.get('robot');
    if (robot) {
      const target = [...form.querySelectorAll('[name="robotType"]')].find(
        (el) => el.value.toLowerCase() === robot.toLowerCase()
      );
      if (target) {
        target.checked = true;
        notes.push(`Robot: ${target.value}`);
      }
    }

    const need = params.get('need');
    if (need) {
      const target = [...form.querySelectorAll('[name="need"]')].find(
        (el) => el.value.toLowerCase() === need.toLowerCase()
      );
      if (target) {
        target.checked = true;
        notes.push(`Hardware: ${target.value}`);
      }
    }

    const baseline = params.get('baseline');
    if (baseline && $('current')) {
      $('current').value = baseline;
      notes.push(`Baseline: ${baseline}`);
    }

    if (notes.length && prefillBanner && prefillText) {
      prefillText.textContent = `Pre-filled from your selection — ${notes.join(' · ')}`;
      prefillBanner.classList.add('show');
    }
  }

  function buildBrief() {
    const rows = [
      ['Robot type', checkedVals('robotType').join(', ')],
      ['What you need from us', checkedVals('need').join(', ')],
      ['Joint or function', textVal('joint')],
      ['Actuator or motor used today', textVal('current')],
      ['What would you change about it', textVal('change')],
      ['What is holding you back', checkedVals('barrier').join(', ')],
      ['Peak torque (N·m)', textVal('peakTorque')],
      ['Continuous torque (N·m)', textVal('continuousTorque')],
      ['Max output speed (rpm)', textVal('maxSpeed')],
      ['Bus voltage (V)', textVal('voltage')],
      ['Gearbox preference', textVal('gearbox')],
      ['Target gear ratio', textVal('ratio')],
      ['Max outside diameter (mm)', textVal('diameter')],
      ['Max length (mm)', textVal('length')],
      ['Weight limit (g)', textVal('weight')],
      ['Hollow shaft bore (mm)', textVal('bore')],
      ['Mounting pattern / output interface', textVal('mounting')],
      ['Communication', textVal('communication')],
      ['Environment or other requirements', textVal('environment')],
      ['Optimize for', checkedVals('optimize').join(', ')],
      ['Single most important priority', textVal('topPriority')],
      ['Prototype quantity', textVal('prototypeQty')],
      ['Expected annual volume', textVal('annualVolume')],
      ['When first units are needed', textVal('firstUnits')],
      ['Target unit price', textVal('targetPrice')],
      ['Sourcing requirements', checkedVals('sourcing').join(', ')],
      ['Name', textVal('name')],
      ['Work email', textVal('email')],
      ['Company', textVal('company')],
      ['Website', textVal('website')],
      ['Anything else', textVal('anything')],
      ['Motor dyno interest', checkedVals('dyno').join(', ')]
    ];

    const populated = rows.filter(([, v]) => v);
    if (!populated.length) {
      return 'SPARROW ROBOTICS — PROJECT BRIEF\n\nStart selecting options or entering targets on the left. Your structured engineering brief will assemble here in real time.';
    }

    return [
      'SPARROW ROBOTICS — PROJECT CONFIGURATION',
      '========================================',
      '',
      ...populated.map(([k, v]) => `${k}: ${v}`),
      '',
      'Note: Initial requirements brief. All targets are subject to engineering review.'
    ].join('\n');
  }

  function updateStepProgress() {
    const stepChecks = {
      'step-01': () => Boolean(checkedVals('robotType').length || checkedVals('need').length || textVal('joint')),
      'step-02': () => Boolean(textVal('current') || textVal('change') || checkedVals('barrier').length),
      'step-03': () => Boolean(textVal('peakTorque') || textVal('continuousTorque') || textVal('maxSpeed') || textVal('voltage') || textVal('gearbox') || textVal('ratio')),
      'step-04': () => Boolean(textVal('diameter') || textVal('length') || textVal('weight') || textVal('bore') || textVal('mounting') || textVal('communication') || textVal('environment')),
      'step-05': () => Boolean(checkedVals('optimize').length || textVal('topPriority')),
      'step-06': () => Boolean(textVal('prototypeQty') || textVal('annualVolume') || textVal('firstUnits') || textVal('targetPrice') || checkedVals('sourcing').length),
      'step-07': () => Boolean(textVal('name') && textVal('email'))
    };

    stepPills.forEach((pill) => {
      const id = pill.getAttribute('href')?.replace('#', '');
      if (id && stepChecks[id]) {
        pill.classList.toggle('filled', stepChecks[id]());
      }
    });
  }

  let currentBrief = '';

  function updateLiveState() {
    currentBrief = buildBrief();
    if (briefPreview) briefPreview.textContent = currentBrief;
    updateStepProgress();
  }

  form.addEventListener('input', updateLiveState);
  form.addEventListener('change', updateLiveState);

  async function copyCurrentBrief(buttonEl) {
    currentBrief = buildBrief();
    const original = buttonEl.textContent;
    try {
      await navigator.clipboard.writeText(currentBrief);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = currentBrief;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    buttonEl.textContent = 'COPIED ✓';
    setTimeout(() => {
      buttonEl.textContent = original;
    }, 1800);
  }

  function downloadCurrentBrief() {
    currentBrief = buildBrief();
    const blob = new Blob([currentBrief], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sparrow-robotics-enquiry.txt';
    a.click();
    URL.revokeObjectURL(url);
  }

  ['copyBrief', 'sidebarCopy'].forEach((id) => {
    const el = $(id);
    if (el) el.addEventListener('click', () => copyCurrentBrief(el));
  });

  ['downloadBrief', 'sidebarDownload'].forEach((id) => {
    const el = $(id);
    if (el) el.addEventListener('click', downloadCurrentBrief);
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    currentBrief = buildBrief();
    const submitButton = form.querySelector('button[type="submit"]');
    const originalLabel = submitButton.innerHTML;
    submitButton.disabled = true;
    submitButton.textContent = 'SENDING CONFIGURATION…';

    const payload = Object.fromEntries(new FormData(form).entries());
    delete payload._honey;
    payload['Project brief'] = currentBrief;
    payload['_subject'] = 'New engineering configuration — Sparrow Robotics';
    payload['_template'] = 'table';
    payload['_replyto'] = payload.email || '';

    const successEl = $('success');

    try {
      const response = await fetch('https://formsubmit.co/ajax/hello@sparrowbotics.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await response.json();
      if (!response.ok || String(result.success) !== 'true') {
        throw new Error(result.message || 'Email delivery could not be confirmed.');
      }
      successEl.querySelector('p').textContent =
        'Your configuration enquiry has been sent to Sparrow Robotics. We will review your brief and follow up shortly.';
      successEl.classList.add('show');
      successEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (error) {
      console.error('Sparrow configurator submission failed:', error);
      successEl.querySelector('p').textContent =
        error.message && /activat/i.test(error.message)
          ? 'The email form needs activation. Please check the activation message sent by FormSubmit to hello@sparrowbotics.com. Your brief is still ready to copy or download.'
          : 'We could not send this automatically. Your brief is still available to copy or download; please email it to hello@sparrowbotics.com.';
      successEl.classList.add('show');
      successEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } finally {
      submitButton.disabled = false;
      submitButton.innerHTML = originalLabel;
    }
  });

  applyUrlPrefill();
  updateLiveState();
})();
