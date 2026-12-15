(() => {
  // Mobile Navigation Drawer
  const menuBtn = document.getElementById('menu-toggle');
  const drawer = document.getElementById('mobile-drawer');
  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => {
      const open = drawer.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.textContent = open ? '✕' : '☰';
    });
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        drawer.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
        menuBtn.textContent = '☰';
      });
    });
  }

  // Scroll Reveal Animations
  const revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }

  // Interactive Engineering CAD Subsystem Switcher (Homepage)
  const cadCard = document.getElementById('cad-card');
  if (cadCard) {
    const modeBtns = cadCard.querySelectorAll('.cad-mode-btn');
    const subBtns = cadCard.querySelectorAll('.cad-sub-btn');
    const detailText = document.getElementById('cad-detail-text');
    const inspectBtn = document.getElementById('cad-inspect-3d');
    const svgGroups = cadCard.querySelectorAll('[data-cad-group]');

    const copy = {
      motor: 'High slot-fill 12-coil stator paired with segmented N52SH rotor magnets for high torque density and crisp thermal conduction.',
      gearbox: 'Coaxial planetary reduction stage engineered for low backlash, backdrivability, and compact axial stack height.',
      encoder: 'Dual-track magnetic/optical feedback with integrated FOC control path for smooth low-speed commutation.',
      output: 'Cross-roller output bearing supporting radial and moment loads directly on the precision output flange.'
    };

    let selectedPart = 'motor';

    function selectSubsystem(part) {
      selectedPart = part;
      subBtns.forEach((b) => b.classList.toggle('active', b.dataset.sub === part));
      if (detailText && copy[part]) detailText.textContent = copy[part];
      svgGroups.forEach((g) => {
        const match = g.dataset.cadGroup === part;
        g.style.opacity = match ? '1' : '0.32';
      });
    }

    modeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        modeBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        cadCard.dataset.view = btn.dataset.mode;
      });
    });

    subBtns.forEach((btn) => {
      btn.addEventListener('click', () => selectSubsystem(btn.dataset.sub));
    });

    if (inspectBtn) {
      inspectBtn.addEventListener('click', () => {
        const heroPart = selectedPart === 'encoder' ? 'motor' : selectedPart;
        const heroEl = document.getElementById('top');
        if (heroEl) heroEl.scrollIntoView({ behavior: 'smooth' });
        setTimeout(() => {
          if (window.sparrowHero3D) window.sparrowHero3D.focusPart(heroPart);
        }, 420);
      });
    }

    selectSubsystem('motor');
  }

  // Products Catalogue Category Filters
  const filterPills = document.querySelectorAll('.filter-pill');
  const skuCards = document.querySelectorAll('.sku-card');
  const skuCount = document.getElementById('sku-count');
  if (filterPills.length && skuCards.length) {
    filterPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        const cat = pill.dataset.filter;
        filterPills.forEach((p) => p.classList.toggle('active', p === pill));
        let shown = 0;
        skuCards.forEach((card) => {
          const match = cat === 'all' || card.dataset.category === cat;
          card.hidden = !match;
          if (match) shown++;
        });
        if (skuCount) skuCount.textContent = `${shown} SR-SERIES MODEL${shown === 1 ? '' : 'S'}`;
      });
    });
  }

  // Contact Page FormSubmit AJAX Handler
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!contactForm.reportValidity()) return;
      const btn = document.getElementById('sendBtn');
      const status = document.getElementById('contactStatus');
      const original = btn.innerHTML;
      btn.disabled = true;
      btn.textContent = 'SENDING…';

      const payload = Object.fromEntries(new FormData(contactForm).entries());
      delete payload._honey;
      payload._subject = 'New website enquiry — Sparrow Robotics';
      payload._template = 'table';
      payload._replyto = payload.email || '';

      try {
        const res = await fetch('https://formsubmit.co/ajax/hello@sparrowbotics.com', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload)
        });
        const result = await res.json();
        if (!res.ok || String(result.success) !== 'true') {
          throw new Error(result.message || 'Email delivery could not be confirmed.');
        }
        status.innerHTML = '<strong>Thank you.</strong> Your enquiry has been sent to Sparrow Robotics. We will get back to you shortly.';
        status.classList.add('show');
        contactForm.reset();
      } catch (err) {
        console.error('Sparrow contact submission failed:', err);
        status.textContent =
          err.message && /activat/i.test(err.message)
            ? 'This enquiry form needs email activation via FormSubmit at hello@sparrowbotics.com. You can also email us directly at hello@sparrowbotics.com.'
            : 'We could not send this enquiry automatically. Please email hello@sparrowbotics.com directly.';
        status.classList.add('show');
      } finally {
        btn.disabled = false;
        btn.innerHTML = original;
      }
    });
  }
})();
