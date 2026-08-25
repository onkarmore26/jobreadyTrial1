/**
 * JobReady — Modern Web Application Core
 * Fast, Responsive, Accessible, and Interactive
 */

document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initNavbar();
  initAudioPlayer();
  initRoadmapTabs();
  initBookingModal();
  initLoginModal();
  initContactForm();
  initAiKnowledgeHub();
  initScrollAnimations();
});

/* ==========================================================================
   1. Navbar & ScrollSpy
   ========================================================================== */
function initNavbar() {
  const navbar = document.getElementById('mainNavbar');
  const navLinks = document.querySelectorAll('.nav-link-custom');
  const sections = document.querySelectorAll('section[id]');
  const mobileNav = document.getElementById('navbarCollapse');

  // Sticky navbar shadow and blur
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      navbar?.classList.add('scrolled');
    } else {
      navbar?.classList.remove('scrolled');
    }
  });

  // Robust Mega-Menu Hover & Interaction Controller
  const megaDropdowns = document.querySelectorAll('.dropdown-mega');
  let megaCloseTimer = null;

  function closeAllMegaMenus() {
    megaDropdowns.forEach((d) => d.classList.remove('show'));
  }

  function openMegaMenu(dropdown) {
    if (megaCloseTimer) {
      clearTimeout(megaCloseTimer);
      megaCloseTimer = null;
    }
    megaDropdowns.forEach((d) => {
      if (d !== dropdown) d.classList.remove('show');
    });
    dropdown.classList.add('show');
  }

  function startMegaCloseTimer() {
    if (megaCloseTimer) clearTimeout(megaCloseTimer);
    megaCloseTimer = setTimeout(() => {
      closeAllMegaMenus();
    }, 200);
  }

  function cancelMegaCloseTimer() {
    if (megaCloseTimer) {
      clearTimeout(megaCloseTimer);
      megaCloseTimer = null;
    }
  }

  megaDropdowns.forEach((dropdown) => {
    const toggle = dropdown.querySelector('.dropdown-toggle-custom');
    const panel = dropdown.querySelector('.mega-menu-panel');

    // Desktop hover entering dropdown or heading
    dropdown.addEventListener('mouseenter', () => {
      if (window.innerWidth >= 992) {
        openMegaMenu(dropdown);
      }
    });

    dropdown.addEventListener('mouseleave', () => {
      if (window.innerWidth >= 992) {
        startMegaCloseTimer();
      }
    });

    panel?.addEventListener('mouseenter', () => {
      if (window.innerWidth >= 992) {
        cancelMegaCloseTimer();
      }
    });

    panel?.addEventListener('mouseleave', () => {
      if (window.innerWidth >= 992) {
        startMegaCloseTimer();
      }
    });

    // Click toggle (Both desktop & mobile)
    toggle?.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const isOpen = dropdown.classList.contains('show');
      if (isOpen) {
        dropdown.classList.remove('show');
      } else {
        openMegaMenu(dropdown);
      }
    });
  });

  // Global click outside to close open menus
  document.addEventListener('click', (e) => {
    if (!navbar?.contains(e.target)) {
      closeAllMegaMenus();
    }
  });

  // Mega-menu links click handler (close mobile collapse and smooth navigate)
  const megaLinks = document.querySelectorAll('.mega-menu-panel a');
  megaLinks.forEach((link) => {
    link.addEventListener('click', () => {
      closeAllMegaMenus();
      if (window.bootstrap && mobileNav && mobileNav.classList.contains('show')) {
        const bsCollapse = bootstrap.Collapse.getInstance(mobileNav);
        bsCollapse?.hide();
      }
    });
  });

  // Mobile nav auto close on link click
  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      if (window.innerWidth >= 992) return;
      if (link.classList.contains('dropdown-toggle-custom')) return;
      if (window.bootstrap && mobileNav && mobileNav.classList.contains('show')) {
        const bsCollapse = bootstrap.Collapse.getInstance(mobileNav);
        bsCollapse?.hide();
      }
    });
  });
}

/* ==========================================================================
   2. Dual-Language Voice Note / Audio Player Engine (English & Hindi Popover)
   ========================================================================== */
function initAudioPlayer() {
  const audio = document.getElementById('heroAudio');
  const playBtn = document.getElementById('audioPlayToggle');
  const voiceCard = document.getElementById('audioVoiceCard');
  const scrubber = document.getElementById('audioScrubber');
  const scrubberFill = document.getElementById('audioScrubberFill');
  const timeDisplay = document.getElementById('audioTimeDisplay');
  const waveformBars = document.querySelectorAll('.waveform-bar');
  const waveformContainer = document.getElementById('waveformVisualizer');
  const langPopover = document.getElementById('audioLangPopover');
  const closePopoverBtn = document.getElementById('closeLangPopover');
  const langChoices = document.querySelectorAll('.audio-lang-choice');

  if (!audio || !playBtn) return;

  const audioSources = {
    en: 'assets/audio/welcome_intro_en.mp3?v=2',
    hi: 'assets/audio/welcome_intro_hi.mp3?v=2'
  };

  const knownDurations = {
    en: 45.0,
    hi: 60.5
  };

  let currentLang = 'en';
  let isDragging = false;
  let hasUserChosen = false;
  let animFrameId = null;

  function getValidDuration() {
    if (audio.duration && !isNaN(audio.duration) && isFinite(audio.duration) && audio.duration >= 30) {
      return audio.duration;
    }
    if (audio.seekable && audio.seekable.length > 0) {
      const seekEnd = audio.seekable.end(audio.seekable.length - 1);
      if (seekEnd && isFinite(seekEnd) && seekEnd >= 30) return seekEnd;
    }
    return knownDurations[currentLang] || 45.0;
  }

  function showPopover() {
    langPopover?.classList.remove('d-none');
  }

  function hidePopover() {
    langPopover?.classList.add('d-none');
  }

  function selectLanguageAndPlay(lang) {
    currentLang = lang;
    hasUserChosen = true;
    hidePopover();

    audio.src = audioSources[lang] || audioSources.en;
    audio.load();
    audio.play().then(() => {
      updatePlayState(true);
    }).catch(console.warn);

    showToast(`Playing ${lang === 'hi' ? 'Hindi (हिंदी)' : 'English'} welcome message`, 'info');
  }

  // Play/Pause Button Logic
  playBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!audio.paused) {
      audio.pause();
      updatePlayState(false);
    } else {
      if (!hasUserChosen) {
        showPopover();
      } else {
        audio.play().then(() => {
          updatePlayState(true);
        }).catch(console.warn);
      }
    }
  });

  // Language Popover Buttons
  langChoices.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const lang = btn.getAttribute('data-lang') || 'en';
      selectLanguageAndPlay(lang);
    });
  });

  // Close Popover
  closePopoverBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    hidePopover();
  });

  // Close popover on clicking outside
  document.addEventListener('click', (e) => {
    if (langPopover && !langPopover.classList.contains('d-none') && !langPopover.contains(e.target) && e.target !== playBtn) {
      hidePopover();
    }
  });

  function startSmoothTracking() {
    if (animFrameId) cancelAnimationFrame(animFrameId);
    function track() {
      if (!audio.paused && !isDragging) {
        updateScrubberUI(audio.currentTime);
        animFrameId = requestAnimationFrame(track);
      }
    }
    animFrameId = requestAnimationFrame(track);
  }

  function stopSmoothTracking() {
    if (animFrameId) {
      cancelAnimationFrame(animFrameId);
      animFrameId = null;
    }
  }

  function updatePlayState(isPlaying) {
    if (isPlaying) {
      playBtn.innerHTML = '<i class="fas fa-pause"></i>';
      voiceCard?.classList.add('audio-playing');
      startSmoothTracking();
    } else {
      playBtn.innerHTML = '<i class="fas fa-play"></i>';
      voiceCard?.classList.remove('audio-playing');
      stopSmoothTracking();
    }
  }

  function updateScrubberUI(currentTime) {
    const duration = getValidDuration();
    const progress = Math.max(0, Math.min(100, (currentTime / duration) * 100));
    if (scrubberFill) scrubberFill.style.width = `${progress}%`;

    // Highlight waveform bars progressively
    const totalBars = waveformBars.length;
    const activeBars = Math.floor((progress / 100) * totalBars);
    waveformBars.forEach((bar, index) => {
      if (index <= activeBars) {
        bar.classList.add('active');
      } else {
        bar.classList.remove('active');
      }
    });

    if (timeDisplay) {
      const currentMin = Math.floor(currentTime / 60);
      const currentSec = Math.floor(currentTime % 60).toString().padStart(2, '0');
      timeDisplay.textContent = `${currentMin}:${currentSec}`;
    }
  }

  // Audio lifecycle events
  audio.addEventListener('play', () => updatePlayState(true));
  audio.addEventListener('pause', () => updatePlayState(false));
  audio.addEventListener('timeupdate', () => {
    if (!isDragging) updateScrubberUI(audio.currentTime);
  });

  audio.addEventListener('loadedmetadata', () => {
    updateScrubberUI(audio.currentTime);
  });

  audio.addEventListener('ended', () => {
    updatePlayState(false);
    if (scrubberFill) scrubberFill.style.width = '0%';
    waveformBars.forEach((bar) => bar.classList.remove('active'));
    if (timeDisplay) timeDisplay.textContent = '0:00';
  });

  // Seek Functionality (Traverse anywhere in message)
  function seekToPosition(clientX, containerElement) {
    const targetElement = containerElement || scrubber;
    if (!targetElement) return;

    const rect = targetElement.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const duration = getValidDuration();
    const targetTime = ratio * duration;

    audio.currentTime = targetTime;
    updateScrubberUI(targetTime);

    // Auto play on seek if paused
    if (audio.paused && hasUserChosen) {
      audio.play().then(() => updatePlayState(true)).catch(console.warn);
    }
  }

  // Click & Drag on Scrubber
  if (scrubber) {
    scrubber.addEventListener('pointerdown', (e) => {
      isDragging = true;
      scrubber.setPointerCapture(e.pointerId);
      seekToPosition(e.clientX, scrubber);
    });

    scrubber.addEventListener('pointermove', (e) => {
      if (isDragging) {
        seekToPosition(e.clientX, scrubber);
      }
    });

    scrubber.addEventListener('pointerup', (e) => {
      if (isDragging) {
        isDragging = false;
        try { scrubber.releasePointerCapture(e.pointerId); } catch(err){}
      }
    });

    scrubber.addEventListener('pointercancel', () => {
      isDragging = false;
    });
  }

  // Click on Waveform visualizer also seeks
  if (waveformContainer) {
    waveformContainer.addEventListener('click', (e) => {
      seekToPosition(e.clientX, waveformContainer);
    });
  }
}

/* ==========================================================================
   3. Interactive 3-Phase Roadmap (100% Static Clean Interactive Tabs)
   ========================================================================== */
function initRoadmapTabs() {
  const tabBtns = document.querySelectorAll('.roadmap-tab-btn');
  const panels = document.querySelectorAll('.phase-content-panel');
  const phaseSwitchTriggers = document.querySelectorAll('[data-switch-phase]');

  if (!tabBtns.length || !panels.length) return;

  function activatePhase(targetPhase) {
    // Update Tab Buttons
    tabBtns.forEach((btn) => {
      if (btn.getAttribute('data-phase') === targetPhase) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // Update Content Panels
    panels.forEach((panel) => {
      if (panel.getAttribute('id') === `phase-${targetPhase}`) {
        panel.classList.add('active');
        const mainCard = panel.querySelector('.roadmap-main-card');
        if (mainCard) {
          mainCard.classList.remove('roadmap-highlight-glow');
          void mainCard.offsetWidth; // Reflow
          mainCard.classList.add('roadmap-highlight-glow');
        }
      } else {
        panel.classList.remove('active');
      }
    });
  }

  // Tab Click Handlers
  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetPhase = btn.getAttribute('data-phase');
      activatePhase(targetPhase);
    });
  });

  // External Triggers (Mega-Menu, Bento cards)
  phaseSwitchTriggers.forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const targetPhase = trigger.getAttribute('data-switch-phase');
      activatePhase(targetPhase);

      const roadmapSection = document.getElementById('program');
      if (roadmapSection) {
        const topOffset = roadmapSection.offsetTop - 75;
        window.scrollTo({
          top: topOffset,
          behavior: 'smooth'
        });
      }
    });
  });
}

/* ==========================================================================
   4. Multi-Step Career Counseling Booking Modal
   ========================================================================== */
let selectedStage = 'College Student';

function initBookingModal() {
  const stageOptions = document.querySelectorAll('.stage-option-card');
  const bookingForm = document.getElementById('bookingDetailsForm');
  const openModalBtns = document.querySelectorAll('.btn-open-booking');

  stageOptions.forEach((option) => {
    option.addEventListener('click', () => {
      stageOptions.forEach((opt) => opt.classList.remove('selected'));
      option.classList.add('selected');
      selectedStage = option.getAttribute('data-stage') || 'College Student';
    });
  });

  openModalBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const planName = btn.getAttribute('data-plan') || 'Free Career Counseling';
      const modalPlanTitle = document.getElementById('modalPlanTitle');
      if (modalPlanTitle) modalPlanTitle.textContent = planName;

      // If clicked from inside AI Knowledge Modal or any other open modal, close it first
      const aiModalEl = document.getElementById('aiKnowledgeModal');
      if (aiModalEl && aiModalEl.classList.contains('show') && window.bootstrap) {
        const aiModal = bootstrap.Modal.getInstance(aiModalEl);
        aiModal?.hide();
      }

      if (window.bootstrap) {
        const modalEl = document.getElementById('bookingModal');
        const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
        setTimeout(() => {
          modal.show();
        }, 120);
      }
    });
  });

  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('bookName')?.value.trim();
      const phone = document.getElementById('bookPhone')?.value.trim();
      const goal = document.getElementById('bookGoal')?.value.trim() || 'General Counseling & Mentorship';

      if (!name || !phone) {
        showToast('Please fill in your name and WhatsApp phone number.', 'warning');
        return;
      }

      // Format WhatsApp message
      const textMessage = encodeURIComponent(
        `Hi JobReady Team! I would like to schedule my Free Career Counseling Session.\n\n*Name:* ${name}\n*Phone:* ${phone}\n*Stage:* ${selectedStage}\n*Background / Goal:* ${goal}`
      );
      const waUrl = `https://wa.me/919112662357?text=${textMessage}`;

      // Close modal
      if (window.bootstrap) {
        const modalEl = document.getElementById('bookingModal');
        const modal = bootstrap.Modal.getInstance(modalEl);
        modal?.hide();
      }

      bookingForm.reset();

      // Show confirmation & option to open WhatsApp
      if (window.Swal) {
        Swal.fire({
          title: 'Counseling Requested!',
          html: `Thank you <strong>${name}</strong>. Our senior mentor will review your profile (${selectedStage}) and contact you on WhatsApp.<br><br>Want an instant confirmation?`,
          icon: 'success',
          showCancelButton: true,
          confirmButtonColor: '#f05736',
          cancelButtonColor: '#304974',
          confirmButtonText: '<i class="fab fa-whatsapp me-2"></i> Confirm on WhatsApp',
          cancelButtonText: 'Done'
        }).then((res) => {
          if (res.isConfirmed) {
            window.open(waUrl, '_blank');
          }
        });
      } else {
        showToast('Counseling session requested successfully! Our mentor will connect with you soon.', 'success');
      }
    });
  }
}

/* ==========================================================================
   5. Member & Partner Login Modal
   ========================================================================== */
function initLoginModal() {
  const loginTriggers = document.querySelectorAll('.btn-login-trigger');
  const loginForm = document.getElementById('loginForm');

  loginTriggers.forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const type = trigger.getAttribute('data-type') || 'Community Member';
      const loginTypeTitle = document.getElementById('loginTypeTitle');
      if (loginTypeTitle) loginTypeTitle.textContent = `${type} Portal`;

      if (window.bootstrap) {
        const modalEl = document.getElementById('loginModal');
        const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
        modal.show();
      }
    });
  });

  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('loginId')?.value.trim();

      if (window.bootstrap) {
        const modalEl = document.getElementById('loginModal');
        const modal = bootstrap.Modal.getInstance(modalEl);
        modal?.hide();
      }

      loginForm.reset();

      if (window.Swal) {
        Swal.fire({
          title: 'Portal Access',
          text: `A secure login link has been sent to ${email}. Please check your email or WhatsApp to proceed.`,
          icon: 'info',
          confirmButtonColor: '#304974',
          confirmButtonText: 'Great, thanks!'
        });
      } else {
        showToast('Login verification sent to your registered contact.', 'success');
      }
    });
  }
}

/* ==========================================================================
   6. Contact Form
   ========================================================================== */
function initContactForm() {
  const contactForm = document.getElementById('contactForm');
  if (!contactForm) return;

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('contactName')?.value.trim();
    const email = document.getElementById('contactEmail')?.value.trim();
    const phone = document.getElementById('contactPhone')?.value.trim();
    const message = document.getElementById('contactMessage')?.value.trim();

    if (!name || !email || !phone) {
      showToast('Please fill in all required fields.', 'warning');
      return;
    }

    // Direct WhatsApp fallback option
    const textMsg = encodeURIComponent(
      `*New JobReady Inquiry*\nName: ${name}\nEmail: ${email}\nPhone: ${phone}\nMessage: ${message || 'N/A'}`
    );
    const waUrl = `https://wa.me/919112662357?text=${textMsg}`;

    contactForm.reset();

    if (window.Swal) {
      Swal.fire({
        title: 'Message Sent!',
        text: `Thank you ${name}. Our team will get back to you within 24 hours.`,
        icon: 'success',
        confirmButtonColor: '#304974',
        showCancelButton: true,
        confirmButtonText: '<i class="fab fa-whatsapp me-2"></i> Chat on WhatsApp',
        cancelButtonText: 'Close'
      }).then((res) => {
        if (res.isConfirmed) {
          window.open(waUrl, '_blank');
        }
      });
    } else {
      showToast('Message sent successfully! We will contact you soon.', 'success');
    }
  });
}

/* ==========================================================================
   7. Micro-Interactions & Scroll Animations
   ========================================================================== */
function initScrollAnimations() {
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate-in');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  document.querySelectorAll('.feature-card, .audience-card, .testimonial-card, .roadmap-main-card').forEach((el) => {
    observer.observe(el);
  });
}

/* ==========================================================================
   8. Modern Toast Notifications
   ========================================================================== */
function showToast(message, type = 'info') {
  let toastContainer = document.getElementById('toastContainer');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'toastContainer';
    toastContainer.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      gap: 10px;
    `;
    document.body.appendChild(toastContainer);
  }

  const toast = document.createElement('div');
  const bgColors = {
    success: '#f05736',
    warning: '#e67e22',
    error: '#e74c3c',
    info: '#304974'
  };

  toast.style.cssText = `
    background: ${bgColors[type] || bgColors.info};
    color: #ffffff;
    padding: 12px 20px;
    border-radius: 12px;
    box-shadow: 0 10px 25px rgba(0,0,0,0.15);
    font-family: var(--font-display);
    font-size: 0.9rem;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 10px;
    animation: slideInRight 0.3s ease forwards;
    max-width: 340px;
  `;

  const iconMap = {
    success: '<i class="fas fa-check-circle"></i>',
    warning: '<i class="fas fa-exclamation-triangle"></i>',
    error: '<i class="fas fa-times-circle"></i>',
    info: '<i class="fas fa-info-circle"></i>'
  };

  toast.innerHTML = `${iconMap[type] || iconMap.info} <span>${message}</span>`;
  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(20px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

/* ==========================================================================
   9. Day & Night Mode Theme Switcher
   ========================================================================== */
function initThemeToggle() {
  const toggleBtn = document.getElementById('themeToggleBtn');
  const toggleBtnMobile = document.getElementById('themeToggleBtnMobile');
  const navbarLogo = document.getElementById('navbarLogo');
  const metaThemeColor = document.getElementById('metaThemeColor');

  // Detect current theme or retrieve saved preference
  function getCurrentTheme() {
    return document.documentElement.getAttribute('data-theme') || 'dark';
  }

  function applyTheme(theme, isUserAction = false) {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.setAttribute('data-bs-theme', theme);

    // Update navbar logo based on theme
    if (navbarLogo) {
      if (theme === 'light') {
        navbarLogo.src = 'assets/img/logo.svg';
      } else {
        navbarLogo.src = 'assets/img/logo_dark.svg';
      }
    }

    // Update mobile status bar theme color
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', theme === 'light' ? '#ffffff' : '#070b14');
    }

    // Update aria labels and tooltips
    const label = theme === 'light' 
      ? 'Currently in Day Mode (Light). Click for Night Mode (Dark).' 
      : 'Currently in Night Mode (Dark). Click for Day Mode (Light).';
    
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-label', label);
      toggleBtn.setAttribute('title', label);
    }
    if (toggleBtnMobile) {
      toggleBtnMobile.setAttribute('aria-label', label);
      toggleBtnMobile.setAttribute('title', label);
    }

    // Persist user selection in localStorage
    try {
      localStorage.setItem('jobready_theme', theme);
    } catch (e) {}
  }

  function toggleTheme() {
    const currentTheme = getCurrentTheme();
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    applyTheme(newTheme, true);
  }

  // Bind desktop and mobile toggle triggers
  if (toggleBtn) {
    toggleBtn.addEventListener('click', toggleTheme);
  }
  if (toggleBtnMobile) {
    toggleBtnMobile.addEventListener('click', toggleTheme);
  }

  // Initialize theme on start
  const initialTheme = getCurrentTheme();
  applyTheme(initialTheme, false);

  // Listen to OS system color scheme changes if user hasn't explicitly set preference
  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', (e) => {
      if (!localStorage.getItem('jobready_theme')) {
        applyTheme(e.matches ? 'light' : 'dark', false);
      }
    });
  }
}

/* ==========================================================================
   10. Robotic AI Knowledge Hub & Search Engine
   ========================================================================== */
function initAiKnowledgeHub() {
  const modalEl = document.getElementById('aiKnowledgeModal');
  const searchInput = document.getElementById('aiKnowledgeSearchInput');
  const clearBtn = document.getElementById('aiSearchClearBtn');
  const catPills = document.querySelectorAll('.ai-cat-pill');
  const faqItems = document.querySelectorAll('.ai-faq-item');
  const emptyState = document.getElementById('aiFaqEmptyState');

  if (!modalEl) return;

  // Auto focus search input on modal show
  modalEl.addEventListener('shown.bs.modal', () => {
    searchInput?.focus();
  });

  let currentCategory = 'all';

  function filterFaqs() {
    const query = (searchInput?.value || '').trim().toLowerCase();
    let visibleCount = 0;

    if (query.length > 0) {
      clearBtn?.classList.remove('d-none');
    } else {
      clearBtn?.classList.add('d-none');
    }

    faqItems.forEach((item) => {
      const category = item.getAttribute('data-category') || 'all';
      const text = item.textContent.toLowerCase();

      const matchesCat = currentCategory === 'all' || category === currentCategory;
      const matchesQuery = query === '' || text.includes(query);

      if (matchesCat && matchesQuery) {
        item.classList.remove('d-none');
        visibleCount++;
        // If user searched a query, automatically expand matching items for immediate answer
        if (query.length >= 2) {
          const collapse = item.querySelector('.accordion-collapse');
          const btn = item.querySelector('.accordion-button');
          collapse?.classList.add('show');
          btn?.classList.remove('collapsed');
        }
      } else {
        item.classList.add('d-none');
      }
    });

    if (emptyState) {
      if (visibleCount === 0) {
        emptyState.classList.remove('d-none');
      } else {
        emptyState.classList.add('d-none');
      }
    }
  }

  searchInput?.addEventListener('input', filterFaqs);

  clearBtn?.addEventListener('click', () => {
    if (searchInput) searchInput.value = '';
    filterFaqs();
    searchInput?.focus();
  });

  catPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      catPills.forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      currentCategory = pill.getAttribute('data-category') || 'all';
      filterFaqs();
    });
  });

  // Open Chatbot trigger inside AI modal
  const triggerChatbotBtn = document.getElementById('btnOpenAiChatFromModal');
  triggerChatbotBtn?.addEventListener('click', () => {
    const modal = bootstrap.Modal.getInstance(modalEl);
    modal?.hide();
    const chatTrigger = document.querySelector('.dxrad-chat-trigger, #chat-bubble-toggle, [aria-label="Open Chat"]');
    if (chatTrigger) {
      chatTrigger.click();
    }
  });
}




