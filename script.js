// Navbar shadow on scroll
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 8);
  });

  // Mobile menu toggle
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  if(hamburger && mobileMenu){
    hamburger.addEventListener('click', () => mobileMenu.classList.toggle('open'));
  }

  // Filter chips (All / For Sale / For Rent / New) — drives the live listing filter below
  document.querySelectorAll('.chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      if(typeof applyFilters === 'function') applyFilters();
    });
  });

  // Save (heart) toggle on listing cards — also confirms with a toast
  document.querySelectorAll('.save-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const icon = btn.querySelector('i');
      icon.classList.toggle('fa-regular');
      icon.classList.toggle('fa-solid');
      const saved = icon.classList.contains('fa-solid');
      btn.style.background = saved ? '#10b981' : 'rgba(15,34,64,0.45)';
      if(typeof showToast === 'function'){
        showToast(saved ? 'Added to your favorites' : 'Removed from favorites', saved ? 'heart' : 'heart-crack');
      }
    });
  });

/* ---------------- GALLERY SLIDER (property-detail page) ---------------- */
(function(){
  const mainImg = document.getElementById('galleryMain');
  if(!mainImg) return;
  const thumbs = Array.from(document.querySelectorAll('.gallery-thumbs button'));
  const counter = document.getElementById('galleryCounter');
  let current = 0;
  let isAnimating = false;

  function show(index){
    if(isAnimating) return; // prevent overlapping clicks from racing each other
    current = (index + thumbs.length) % thumbs.length;
    // IMPORTANT: read the dedicated high-res data-full attribute, NOT the
    // thumbnail's own (deliberately smaller) <img src>. This guarantees the
    // big viewer always gets a sharp, correctly-matched HD photo, and that
    // every thumbnail reliably opens its own distinct picture.
    const full = thumbs[current].getAttribute('data-full');
    if(!full) return;
    isAnimating = true;
    mainImg.style.opacity = 0;
    setTimeout(() => {
      mainImg.setAttribute('src', full);
      mainImg.style.opacity = 1;
      isAnimating = false;
    }, 180);
    thumbs.forEach(t => t.classList.remove('active'));
    thumbs[current].classList.add('active');
    if(counter) counter.textContent = (current + 1) + ' / ' + thumbs.length;
  }

  thumbs.forEach((t, i) => t.addEventListener('click', () => show(i)));
  const prevBtn = document.getElementById('galleryPrev');
  const nextBtn = document.getElementById('galleryNext');
  if(prevBtn) prevBtn.addEventListener('click', () => show(current - 1));
  if(nextBtn) nextBtn.addEventListener('click', () => show(current + 1));

  // Keyboard arrow support for the gallery
  document.addEventListener('keydown', (e) => {
    if(e.key === 'ArrowLeft') show(current - 1);
    if(e.key === 'ArrowRight') show(current + 1);
  });

  show(0);
})();

/* ---------------- MORTGAGE CALCULATOR (property-detail page) ---------------- */
(function(){
  const priceInput = document.getElementById('calcPrice');
  if(!priceInput) return;
  const downSlider = document.getElementById('calcDown');
  const downLabel = document.getElementById('calcDownLabel');
  const rateSlider = document.getElementById('calcRate');
  const rateLabel = document.getElementById('calcRateLabel');
  const termButtons = Array.from(document.querySelectorAll('.calc-term button'));
  const resultEl = document.getElementById('calcResult');
  let term = 30;

  function calculate(){
    const price = parseFloat(priceInput.value) || 0;
    const downPct = parseFloat(downSlider.value);
    const rate = parseFloat(rateSlider.value);
    downLabel.textContent = downPct + '%';
    rateLabel.textContent = rate + '%';

    const loan = price * (1 - downPct / 100);
    const monthlyRate = rate / 100 / 12;
    const n = term * 12;
    let payment;
    if(monthlyRate === 0){
      payment = loan / n;
    } else {
      payment = loan * (monthlyRate * Math.pow(1 + monthlyRate, n)) / (Math.pow(1 + monthlyRate, n) - 1);
    }
    resultEl.textContent = '$' + Math.round(payment).toLocaleString('en-US');
  }

  termButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      termButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      term = parseInt(btn.dataset.term, 10);
      calculate();
    });
  });

  [priceInput, downSlider, rateSlider].forEach(el => el.addEventListener('input', calculate));
  calculate();
})();

/* ---------------- PAGE LOAD / PAGE-TO-PAGE FADE TRANSITION ---------------- */
(function(){
  // Fade the page in once it's ready
  requestAnimationFrame(() => {
    requestAnimationFrame(() => document.body.classList.add('page-loaded'));
  });

  // Smooth fade-out before navigating to another internal .html page
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href$=".html"]');
    if(!link) return;
    if(link.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    document.body.classList.remove('page-loaded');
    document.body.classList.add('page-leaving');
    setTimeout(() => { window.location.href = link.getAttribute('href'); }, 320);
  });
})();

/* ---------------- SCROLL-REVEAL ANIMATIONS ---------------- */
(function(){
  const selectors = [
    '.section-head', '.card', '.why-item', '.cta-banner',
    '.spec-card', '.amenity', '.school-card', '.agent-card',
    '.price-card', '.calc-card', '.gallery', '.detail-header'
  ];
  const targets = document.querySelectorAll(selectors.join(','));
  if(!targets.length) return;

  // Stagger items that share a parent container (cards, spec tiles, etc.)
  const groups = {};
  targets.forEach(el => {
    el.classList.add('reveal');
    const key = el.parentElement ? el.parentElement.className : 'root';
    const list = groups[key] = groups[key] || [];
    const i = list.length;
    list.push(el);
    el.style.setProperty('--d', Math.min(i * 70, 350) + 'ms');
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  targets.forEach(el => observer.observe(el));
})();

/* ---------------- RIPPLE EFFECT ---------------- */
(function(){
  const selector = '.btn, .chip, .icon-btn, .gallery-arrow, .calc-term button, .gallery-thumbs button';
  document.addEventListener('click', (e) => {
    const el = e.target.closest(selector);
    if(!el) return;
    const rect = el.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const ripple = document.createElement('span');
    ripple.className = 'ripple-el';
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
    ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
    el.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  });
})();

/* ---------------- ANIMATED TRUST-BAR COUNTERS ---------------- */
(function(){
  const counters = document.querySelectorAll('.count');
  if(!counters.length) return;

  function animateCounter(el){
    const target = parseFloat(el.dataset.target);
    const decimals = parseInt(el.dataset.decimal || '0', 10);
    const suffix = el.dataset.suffix || '';
    const duration = 1200;
    const start = performance.now();

    function tick(now){
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      const value = target * eased;
      el.textContent = decimals > 0
        ? value.toFixed(decimals)
        : Math.round(value).toLocaleString('en-US');
      el.textContent += suffix;
      if(progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });

  counters.forEach(c => observer.observe(c));
})();

/* ---------------- HEART POP ANIMATION (delight on save) ---------------- */
(function(){
  document.querySelectorAll('.save-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.classList.remove('popped');
      requestAnimationFrame(() => btn.classList.add('popped'));
    });
  });
})();

/* ============================================================ */
/* TOAST NOTIFICATION SYSTEM                                      */
/* ============================================================ */
function showToast(message, icon){
  icon = icon || 'circle-check';
  const existing = document.querySelector('.toast');
  if(existing) existing.remove();
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = '<i class="fa-solid fa-' + icon + '"></i><span>' + message + '</span>';
  document.body.appendChild(toast);
  requestAnimationFrame(() => requestAnimationFrame(() => toast.classList.add('show')));
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}

/* ============================================================ */
/* MODAL SYSTEM (single reusable modal, content injected per use)  */
/* ============================================================ */
const Modal = (function(){
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML =
    '<div class="modal-box" role="dialog" aria-modal="true">' +
      '<button class="modal-close" aria-label="Close">&times;</button>' +
      '<div class="modal-content"></div>' +
    '</div>';
  document.body.appendChild(backdrop);
  const contentEl = backdrop.querySelector('.modal-content');
  const closeBtn = backdrop.querySelector('.modal-close');

  function open(html){
    contentEl.innerHTML = html;
    backdrop.classList.add('open');
    document.body.style.overflow = 'hidden';
    bindForms();
  }
  function close(){
    backdrop.classList.remove('open');
    document.body.style.overflow = '';
  }
  function bindForms(){
    const form = contentEl.querySelector('form');
    if(!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const submitBtn = form.querySelector('button[type="submit"]');
      if(submitBtn){
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending...';
      }
      setTimeout(() => {
        const successTitle = form.dataset.successTitle || 'Request received!';
        const successBody = form.dataset.successBody || "Thanks — our team will be in touch shortly.";
        contentEl.innerHTML =
          '<div class="success-state">' +
            '<div class="icon"><i class="fa-solid fa-check"></i></div>' +
            '<h3>' + successTitle + '</h3>' +
            '<p>' + successBody + '</p>' +
          '</div>';
        showToast(successTitle, 'circle-check');
        setTimeout(close, 1800);
      }, 700);
    });
  }

  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', (e) => { if(e.target === backdrop) close(); });
  document.addEventListener('keydown', (e) => { if(e.key === 'Escape') close(); });

  return { open, close };
})();

/* ============================================================ */
/* MODAL CONTENT TEMPLATES                                        */
/* ============================================================ */
function listPropertyFormHTML(){
  return (
    '<h2>List Your Property</h2>' +
    '<p class="modal-sub">Tell us a bit about your property and a verified EstatePro agent will call you within 24 hours.</p>' +
    '<form data-success-title="Listing request submitted!" data-success-body="One of our agents will call you within 24 hours to schedule a free valuation.">' +
      '<div class="form-grid-2">' +
        '<div class="form-row"><label>Full Name</label><input type="text" required placeholder="Your name"></div>' +
        '<div class="form-row"><label>Phone Number</label><input type="tel" required placeholder="+92 3XX XXXXXXX"></div>' +
      '</div>' +
      '<div class="form-grid-2">' +
        '<div class="form-row"><label>Property Type</label><select required><option value="">Select type</option><option>House</option><option>Apartment</option><option>Villa</option><option>Townhouse</option></select></div>' +
        '<div class="form-row"><label>Expected Price (USD)</label><input type="number" required placeholder="e.g. 500000"></div>' +
      '</div>' +
      '<div class="form-row"><label>City / Area</label><input type="text" required placeholder="e.g. Clifton, Karachi"></div>' +
      '<div class="form-row"><label>Property Description</label><textarea placeholder="Bedrooms, bathrooms, condition, anything buyers should know..."></textarea></div>' +
      '<button type="submit" class="btn btn-primary modal-submit"><i class="fa-solid fa-paper-plane"></i> Submit Listing Request</button>' +
    '</form>'
  );
}

function agentsModalHTML(){
  function agentRow(initials, color, name, role, listings, phone, email){
    const avatar = '<div class="avatar" style="background:' + color + '">' + initials + '</div>';
    return (
      '<div class="agent-modal-card">' +
        avatar +
        '<div class="info"><div class="name">' + name + '</div><div class="meta">' + role + ' · ' + listings + ' active listings</div></div>' +
        '<div class="actions">' +
          '<a href="tel:' + phone + '" aria-label="Call"><i class="fa-solid fa-phone"></i></a>' +
          '<a href="mailto:' + email + '" aria-label="Email"><i class="fa-solid fa-envelope"></i></a>' +
        '</div>' +
      '</div>'
    );
  }
  return (
    '<h2>Meet Our Agents</h2>' +
    '<p class="modal-sub">Licensed, verified professionals ready to help you buy, sell, or rent across Karachi.</p>' +
    '<div class="agent-modal-grid">' +
      '<div class="agent-modal-card">' +
        '<img src="https://images.unsplash.com/photo-1758876019338-c190822f6ca0?auto=format&fit=crop&w=120&q=80" alt="Ayesha Khan">' +
        '<div class="info"><div class="name">Ayesha Khan</div><div class="meta">Senior Agent · 18 active listings</div></div>' +
        '<div class="actions"><a href="tel:+923001234567" aria-label="Call"><i class="fa-solid fa-phone"></i></a><a href="mailto:ayesha.khan@estatepro.pk" aria-label="Email"><i class="fa-solid fa-envelope"></i></a></div>' +
      '</div>' +
      agentRow('BA', 'var(--navy)', 'Bilal Ahmed', 'Agent', 12, '+923331234567', 'bilal.ahmed@estatepro.pk') +
      agentRow('SM', 'var(--emerald)', 'Sara Malik', 'Agent', 9, '+923211234567', 'sara.malik@estatepro.pk') +
    '</div>' +
    '<button class="btn btn-primary modal-submit" id="viewAllAgentsBtn" style="margin-top:18px;"><i class="fa-solid fa-users"></i> View All Agents</button>'
  );
}

function contactFormHTML(){
  return (
    '<h2>Contact EstatePro</h2>' +
    '<p class="modal-sub">Questions about buying, renting, or selling? Send us a message — we usually reply within a few hours.</p>' +
    '<form data-success-title="Message sent!" data-success-body="Thanks for reaching out — our team will reply within a few hours.">' +
      '<div class="form-grid-2">' +
        '<div class="form-row"><label>Full Name</label><input type="text" required placeholder="Your name"></div>' +
        '<div class="form-row"><label>Email</label><input type="email" required placeholder="you@example.com"></div>' +
      '</div>' +
      '<div class="form-row"><label>Message</label><textarea required placeholder="How can we help?"></textarea></div>' +
      '<button type="submit" class="btn btn-primary modal-submit"><i class="fa-solid fa-paper-plane"></i> Send Message</button>' +
    '</form>' +
    '<p class="modal-sub" style="margin-top:18px; margin-bottom:0;"><i class="fa-solid fa-phone" style="color:var(--emerald); margin-right:6px;"></i>+92 21 1234 5678 &nbsp; · &nbsp; <i class="fa-solid fa-envelope" style="color:var(--emerald); margin-right:6px;"></i>hello@estatepro.pk</p>'
  );
}

function contactAgentFormHTML(){
  return (
    '<h2>Contact Ayesha Khan</h2>' +
    '<p class="modal-sub">Regarding: <strong>3 Bed 2 Bath Modern Villa — Downtown Karachi</strong></p>' +
    '<form data-success-title="Message sent to Ayesha!" data-success-body="Ayesha Khan typically responds within 1 hour during business hours.">' +
      '<div class="form-grid-2">' +
        '<div class="form-row"><label>Full Name</label><input type="text" required placeholder="Your name"></div>' +
        '<div class="form-row"><label>Phone Number</label><input type="tel" required placeholder="+92 3XX XXXXXXX"></div>' +
      '</div>' +
      '<div class="form-row"><label>Message</label><textarea required>Hi Ayesha, I\'m interested in the 3 Bed 2 Bath Modern Villa in Downtown Karachi. Could you share more details?</textarea></div>' +
      '<button type="submit" class="btn btn-primary modal-submit"><i class="fa-solid fa-paper-plane"></i> Send Message</button>' +
    '</form>'
  );
}

function scheduleTourFormHTML(){
  return (
    '<h2>Schedule a Tour</h2>' +
    '<p class="modal-sub">Pick a time that works for you and Ayesha will confirm your private tour.</p>' +
    '<form data-success-title="Tour requested!" data-success-body="Ayesha Khan will confirm your tour time shortly via phone or email.">' +
      '<div class="form-grid-2">' +
        '<div class="form-row"><label>Full Name</label><input type="text" required placeholder="Your name"></div>' +
        '<div class="form-row"><label>Phone Number</label><input type="tel" required placeholder="+92 3XX XXXXXXX"></div>' +
      '</div>' +
      '<div class="form-grid-2">' +
        '<div class="form-row"><label>Preferred Date</label><input type="date" required></div>' +
        '<div class="form-row"><label>Preferred Time</label><select required><option value="">Select time</option><option>Morning (9am–12pm)</option><option>Afternoon (12pm–4pm)</option><option>Evening (4pm–7pm)</option></select></div>' +
      '</div>' +
      '<button type="submit" class="btn btn-primary modal-submit"><i class="fa-solid fa-calendar-check"></i> Request Tour</button>' +
    '</form>'
  );
}

/* ============================================================ */
/* NAVIGATION WIRING (Buy / Rent / Sell / Agents / Contact, etc.)  */
/* ============================================================ */
document.addEventListener('click', (e) => {
  const navLink = e.target.closest('[data-nav]');
  if(navLink){
    const nav = navLink.dataset.nav;
    const listingsSection = document.getElementById('listings');

    if(nav === 'sell'){
      e.preventDefault();
      Modal.open(listPropertyFormHTML());
    } else if(nav === 'agents'){
      e.preventDefault();
      Modal.open(agentsModalHTML());
    } else if(nav === 'contact'){
      e.preventDefault();
      Modal.open(contactFormHTML());
    } else if(nav === 'contact-agent'){
      e.preventDefault();
      Modal.open(contactAgentFormHTML());
    } else if(nav === 'schedule-tour'){
      e.preventDefault();
      Modal.open(scheduleTourFormHTML());
    } else if((nav === 'buy' || nav === 'rent') && listingsSection){
      // already on the homepage — just filter + scroll instead of reloading
      e.preventDefault();
      const status = nav === 'buy' ? 'sale' : 'rent';
      const chip = document.querySelector('.chip[data-status="' + status + '"]');
      if(chip){
        document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
      }
      applyFilters();
      listingsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    // if nav is buy/rent and #listings doesn't exist (e.g. on property-detail page),
    // we let the default link navigation to index.html happen normally.
    return;
  }

  const soonLink = e.target.closest('.js-soon');
  if(soonLink){
    e.preventDefault();
    showToast((soonLink.dataset.soon || 'This page') + ' is coming soon!', 'circle-info');
  }
});

/* ============================================================ */
/* PROPERTY DETAIL PAGE: SAVE / SHARE / PRINT BUTTONS              */
/* ============================================================ */
(function(){
  const saveBtn = document.getElementById('detailSaveBtn');
  if(saveBtn){
    saveBtn.addEventListener('click', () => {
      const icon = saveBtn.querySelector('i');
      icon.classList.toggle('fa-regular');
      icon.classList.toggle('fa-solid');
      const saved = icon.classList.contains('fa-solid');
      icon.style.color = saved ? '#ef4444' : '';
      showToast(saved ? 'Added to your favorites' : 'Removed from favorites', saved ? 'heart' : 'heart-crack');
    });
  }

  const shareBtn = document.getElementById('shareBtn');
  if(shareBtn){
    shareBtn.addEventListener('click', async () => {
      const shareData = {
        title: document.title,
        text: 'Check out this property on EstatePro',
        url: window.location.href
      };
      if(navigator.share){
        try { await navigator.share(shareData); } catch(err) { /* user cancelled, ignore */ }
      } else if(navigator.clipboard){
        try {
          await navigator.clipboard.writeText(shareData.url);
          showToast('Link copied to clipboard!', 'link');
        } catch(err){
          showToast('Could not copy link', 'circle-exclamation');
        }
      }
    });
  }

  const printBtn = document.getElementById('printBtn');
  if(printBtn){
    printBtn.addEventListener('click', () => window.print());
  }
})();

/* ============================================================ */
/* LISTING SEARCH + FILTER ENGINE (homepage)                      */
/* ============================================================ */
function priceRangeBounds(value){
  switch(value){
    case '0-300000': return [0, 300000];
    case '300000-600000': return [300000, 600000];
    case '600000-1000000': return [600000, 1000000];
    case '1000000-999999999': return [1000000, Infinity];
    default: return [0, Infinity];
  }
}

function resetFilters(){
  const ids = ['searchLocation', 'filterPrice', 'filterBeds', 'filterBaths', 'filterType'];
  ids.forEach(id => {
    const el = document.getElementById(id);
    if(!el) return;
    if(el.tagName === 'SELECT') el.value = el.querySelector('option').value;
    else el.value = '';
  });
  document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
  const allChip = document.querySelector('.chip[data-status="all"]');
  if(allChip) allChip.classList.add('active');
  applyFilters();
}

function applyFilters(){
  const grid = document.getElementById('listingsGrid');
  if(!grid) return;

  const cards = Array.from(grid.querySelectorAll('.card'));
  const searchTerm = (document.getElementById('searchLocation') || {}).value || '';
  const priceValue = (document.getElementById('filterPrice') || {}).value || 'any';
  const minBeds = parseInt((document.getElementById('filterBeds') || {}).value || '0', 10);
  const minBaths = parseInt((document.getElementById('filterBaths') || {}).value || '0', 10);
  const propType = ((document.getElementById('filterType') || {}).value || 'any').toLowerCase();
  const activeChip = document.querySelector('.chip.active');
  const statusFilter = activeChip ? activeChip.dataset.status : 'all';
  const [minPrice, maxPrice] = priceRangeBounds(priceValue);
  const term = searchTerm.toLowerCase().trim();

  let visibleCount = 0;
  cards.forEach(card => {
    const price = parseFloat(card.dataset.price || '0');
    const beds = parseInt(card.dataset.beds || '0', 10);
    const baths = parseInt(card.dataset.baths || '0', 10);
    const type = (card.dataset.type || '').toLowerCase();
    const status = card.dataset.status || '';
    const haystack = ((card.dataset.location || '') + ' ' + card.textContent).toLowerCase();

    let match = true;
    if(term && !haystack.includes(term)) match = false;
    if(priceValue !== 'any' && (price < minPrice || price > maxPrice)) match = false;
    if(minBeds > 0 && beds < minBeds) match = false;
    if(minBaths > 0 && baths < minBaths) match = false;
    if(propType !== 'any' && type !== propType) match = false;
    if(statusFilter !== 'all' && statusFilter !== 'new' && status !== statusFilter) match = false;

    card.style.display = match ? '' : 'none';
    if(match) visibleCount++;
  });

  let emptyMsg = document.getElementById('noResultsMsg');
  if(visibleCount === 0){
    if(!emptyMsg){
      emptyMsg = document.createElement('div');
      emptyMsg.id = 'noResultsMsg';
      emptyMsg.className = 'no-results';
      emptyMsg.innerHTML =
        '<i class="fa-solid fa-magnifying-glass"></i>' +
        '<h3>No properties match your search</h3>' +
        '<p>Try adjusting your filters or search a different area.</p>' +
        '<button class="btn btn-primary" id="resetFiltersBtn"><i class="fa-solid fa-rotate-left"></i> Reset Filters</button>';
      grid.insertAdjacentElement('afterend', emptyMsg);
      document.getElementById('resetFiltersBtn').addEventListener('click', resetFilters);
    }
  } else if(emptyMsg){
    emptyMsg.remove();
  }
}

(function(){
  const grid = document.getElementById('listingsGrid');
  if(!grid) return;

  const searchBtn = document.getElementById('searchBtn');
  const searchInput = document.getElementById('searchLocation');
  const selects = ['filterPrice', 'filterBeds', 'filterBaths', 'filterType']
    .map(id => document.getElementById(id))
    .filter(Boolean);

  if(searchBtn){
    searchBtn.addEventListener('click', () => {
      applyFilters();
      document.getElementById('listings').scrollIntoView({ behavior: 'smooth', block: 'start' });
      const resultCount = grid.querySelectorAll('.card:not([style*="display: none"])').length;
      showToast(resultCount + ' propert' + (resultCount === 1 ? 'y' : 'ies') + ' found', 'magnifying-glass');
    });
  }
  if(searchInput){
    searchInput.addEventListener('keyup', (e) => { if(e.key === 'Enter') applyFilters(); });
  }
  selects.forEach(sel => sel.addEventListener('change', applyFilters));
})();
