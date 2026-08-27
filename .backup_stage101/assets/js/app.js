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
  initSkillsModal();
  initReviewsCarousel();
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
   3. Interactive 3-Phase Roadmap (Parallax Step-Locked Scroll & Tabs)
   ========================================================================== */
function initRoadmapTabs() {
  const section = document.getElementById('program');
  const tabBtns = document.querySelectorAll('.roadmap-tab-btn');
  const panels = document.querySelectorAll('.phase-content-panel');
  const phaseSwitchTriggers = document.querySelectorAll('[data-switch-phase]');

  if (!section || !tabBtns.length || !panels.length) return;

  let currentPhase = '1';
  let isProgrammatic = false;
  let scrollTimeout = null;

  function activatePhase(targetPhase, triggerGlow = false) {
    if (currentPhase === String(targetPhase) && !triggerGlow) return;
    currentPhase = String(targetPhase);

    // Update Tab Buttons
    tabBtns.forEach((btn) => {
      if (btn.getAttribute('data-phase') === currentPhase) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // Update Content Panels
    panels.forEach((panel) => {
      if (panel.getAttribute('id') === `phase-${currentPhase}`) {
        panel.classList.add('active');
        const mainCard = panel.querySelector('.roadmap-main-card');
        if (mainCard && triggerGlow) {
          mainCard.classList.remove('roadmap-highlight-glow');
          void mainCard.offsetWidth; // Reflow
          mainCard.classList.add('roadmap-highlight-glow');
        }
      } else {
        panel.classList.remove('active');
      }
    });
  }

  function onScroll() {
    if (isProgrammatic) return;
    if (window.innerWidth < 992) return; // Desktop/Laptop parallax mode

    const stickyViewport = section.querySelector('.roadmap-sticky-viewport');
    if (!stickyViewport) return;

    const navOffset = 76;
    const sectionRect = section.getBoundingClientRect();
    const stickyDistance = section.offsetHeight - stickyViewport.offsetHeight;

    if (stickyDistance <= 0) return;

    // Scrolled distance since the top of section reached the navbar offset
    const scrolledPastPin = navOffset - sectionRect.top;

    if (scrolledPastPin <= 0) {
      // Above or approaching: STAY on Phase 1
      activatePhase('1', false);
      return;
    }

    const progress = scrolledPastPin / stickyDistance;

    // Generous ~800px dwell time per phase
    if (progress < 0.33) {
      // Phase 1 (0% to 33% of pinned scroll)
      activatePhase('1', false);
    } else if (progress >= 0.33 && progress < 0.67) {
      // Phase 2 (33% to 67% of pinned scroll)
      activatePhase('2', false);
    } else {
      // Phase 3 (67% to 100% of pinned scroll)
      activatePhase('3', false);
    }
  }

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        onScroll();
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  // Initial check on load
  onScroll();

  // Helper to scroll smoothly to a specific phase on click
  function scrollToPhase(targetPhase) {
    activatePhase(targetPhase, true);

    if (window.innerWidth >= 992) {
      isProgrammatic = true;
      clearTimeout(scrollTimeout);

      const stickyViewport = section.querySelector('.roadmap-sticky-viewport');
      const navOffset = 76;
      const stickyDistance = section.offsetHeight - (stickyViewport ? stickyViewport.offsetHeight : 0);

      const baseTop = section.offsetTop - navOffset;
      let targetScrollY = baseTop + 10;
      if (targetPhase === '2') {
        targetScrollY = baseTop + (stickyDistance * 0.5);
      } else if (targetPhase === '3') {
        targetScrollY = baseTop + (stickyDistance * 0.85);
      }

      window.scrollTo({
        top: Math.max(0, targetScrollY),
        behavior: 'smooth'
      });

      scrollTimeout = setTimeout(() => {
        isProgrammatic = false;
      }, 750);
    } else {
      const topOffset = section.offsetTop - 75;
      window.scrollTo({
        top: topOffset,
        behavior: 'smooth'
      });
    }
  }

  // Tab Click Handlers
  tabBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const targetPhase = btn.getAttribute('data-phase');
      scrollToPhase(targetPhase);
    });
  });

  // External Triggers (Mega-Menu, Bento cards)
  phaseSwitchTriggers.forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const targetPhase = trigger.getAttribute('data-switch-phase') || '1';
      scrollToPhase(targetPhase);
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
   10. Robotic AI Knowledge Hub (Sidebar + ChatGPT Right Canvas)
   ========================================================================== */
function initAiKnowledgeHub() {
  const modalEl = document.getElementById('aiKnowledgeModal');
  const navItems = document.querySelectorAll('.ai-nav-item');
  const tabPanes = document.querySelectorAll('.ai-tab-pane');
  const canvasEl = document.getElementById('aiHubCanvas');
  const bottomDockEl = document.getElementById('aiHubBottomDock');

  const queryTitleEl = document.getElementById('aiResponseQueryTitle');
  const queryTextEl = document.getElementById('aiResponseText');
  const timeEl = document.getElementById('aiResponseTime');

  if (!modalEl) return;

  function switchTab(targetId) {
    navItems.forEach((btn) => {
      if (btn.getAttribute('data-target') === targetId) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    tabPanes.forEach((pane) => {
      if (pane.id === `pane-${targetId}`) {
        pane.classList.add('active');
      } else {
        pane.classList.remove('active');
      }
    });

    // Control visibility of the right-side bottom Ask AI prompt dock:
    // Hidden on welcome & active chat-response; visible on all content tabs (overview, phases, gigs, ats, etc.)
    if (bottomDockEl) {
      if (targetId === 'welcome' || targetId === 'chat-response') {
        bottomDockEl.classList.add('d-none');
      } else {
        bottomDockEl.classList.remove('d-none');
      }
    }

    if (canvasEl) canvasEl.scrollTop = 0;
  }

  // Auto focus ChatGPT prompt box on modal show & reset to welcome tab if desired
  modalEl.addEventListener('shown.bs.modal', () => {
    const welcomeInput = document.querySelector('#pane-welcome .chatGptSearchInput') || document.querySelector('.chatGptSearchInput');
    welcomeInput?.focus();
  });

  navItems.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-target');
      if (target) switchTab(target);
    });
  });

  // Knowledge base for instant generative AI answers
  const knowledgeBase = [
    {
      keywords: ['phase 1', 'clarity', 'mindset', 'psychometric', '25 days', 'habits', 'habit'],
      title: 'Phase 1: Career Clarity & Mindset Reset (25 Days)',
      answer: `
        <p><strong>Phase 1</strong> is a foundational 25-day sprint engineered to give you 100% clarity on your market strengths and execution habits:</p>
        <ul>
          <li><strong>1-on-1 Psychometric Audit:</strong> Unpack your innate strengths, communication style, and ideal career domain.</li>
          <li><strong>Habit Loop Architecture:</strong> Build unshakeable daily execution routines (deep work blocks, progress logging).</li>
          <li><strong>90-Day Personalized Blueprint:</strong> Step-by-step roadmap before writing a single line of code or taking generic tutorials.</li>
        </ul>
        <p class="mb-0 text-dark-50" style="color: #475569;"><i class="fas fa-check-circle text-accent me-1"></i> Outcome: Zero self-doubt, total direction, and high-energy accountability.</p>
      `
    },
    {
      keywords: ['phase 2', 'training', 'ai tools', 'prompt', 'tools', 'no code', '60 days'],
      title: 'Phase 2: Practical & AI-Powered Training (60 Days)',
      answer: `
        <p><strong>Phase 2</strong> is a 60-day intensive hands-on mastery sprint utilizing modern AI toolchains:</p>
        <ul>
          <li><strong>Modern AI Workflows:</strong> Practical prompt architecture, Cursor, GitHub Copilot, v0, and automation agents.</li>
          <li><strong>Full-Stack & Product Architecture:</strong> Building scalable client-ready applications, marketing automation pipelines, and ops infrastructure.</li>
          <li><strong>3 Verified Portfolio Deliverables:</strong> Production-grade proof-of-work rather than outdated academic toys.</li>
        </ul>
        <p class="mb-0 text-dark-50" style="color: #475569;"><i class="fas fa-check-circle text-accent me-1"></i> Outcome: Industry-level execution speed with AI multiplication.</p>
      `
    },
    {
      keywords: ['phase 3', 'gig', 'gigs', 'paid', 'stipend', 'money', 'client', 'freelance', 'placement'],
      title: 'Phase 3: Live Projects, Paid Gigs & Incubation (Months 3–12)',
      answer: `
        <p><strong>Phase 3</strong> is where training turns into real revenue and market validation:</p>
        <ul>
          <li><strong>Live Corporate Pods:</strong> Assigned to verified company briefs with partner startups and enterprises.</li>
          <li><strong>Paid Freelance Pipeline:</strong> High-ticket outreach, contract closing, and global client invoicing (₹15k–₹50k/mo avg).</li>
          <li><strong>Verified Recommendations & Placement:</strong> Direct introductions to founders and hiring managers with verifiable credentials.</li>
        </ul>
        <p class="mb-0 text-dark-50" style="color: #475569;"><i class="fas fa-check-circle text-accent me-1"></i> Outcome: Paid client deliverables, verifiable experience, and direct hiring access.</p>
      `
    },
    {
      keywords: ['code', 'coding', 'experience', 'background', 'eligible', 'who can join', 'degree', 'non-tech', 'commerce', 'arts'],
      title: 'Eligibility & Coding Experience Needed',
      answer: `
        <p><strong>No prior coding or technical degree is required to join JobReady!</strong></p>
        <ul>
          <li><strong>College Students (UG/PG/MBA):</strong> Build industry readiness before graduating.</li>
          <li><strong>Early-Career Job Switchers:</strong> Transition from low-growth jobs to modern tech/AI roles.</li>
          <li><strong>Freelancers & Creators:</strong> Scale client acquisition and charge premium retainers.</li>
          <li><strong>Aspiring Founders:</strong> Build and validate AI MVPs with mentorship.</li>
        </ul>
        <p class="mb-0 text-dark-50" style="color: #475569;"><i class="fas fa-check-circle text-accent me-1"></i> Specialized tracks exist for both Technical and Non-Technical (Operations, Marketing, No-Code AI) paths.</p>
      `
    },
    {
      keywords: ['mentor', 'mentorship', 'office hours', 'support', 'help', 'reviews', 'discord', 'community'],
      title: '1-on-1 Mentorship & Community Support',
      answer: `
        <p>You get continuous 1-on-1 guidance from active industry leaders throughout your journey:</p>
        <ul>
          <li><strong>Private 1-on-1 Office Hours:</strong> Weekly strategic 1-on-1 reviews, resume teardowns, and project feedback.</li>
          <li><strong>Daily Standup Loops:</strong> Peer accountability standups to keep you consistent every day.</li>
          <li><strong>24/7 Tribe Network:</strong> Private Discord and WhatsApp community with 500+ builders, hackathons, and guest masterclasses.</li>
        </ul>
        <p class="mb-0 text-dark-50" style="color: #475569;"><i class="fas fa-check-circle text-accent me-1"></i> You will never build or job-hunt alone again.</p>
      `
    },
    {
      keywords: ['fee', 'fees', 'cost', 'pricing', 'counseling', 'free call', 'book', 'price', 'stipend', 'transformation'],
      title: 'Pricing & 100% Free Strategy Session',
      answer: `
        <p>We believe in full transparency:</p>
        <ul>
          <li><strong>Free Career Diagnostic Call:</strong> A 30-minute private 1-on-1 evaluation with a senior mentor to assess your background and map your personalized 3-phase path. 100% Free with zero sales pressure.</li>
          <li><strong>Cohort Investment:</strong> Transparent cohort options with EMI and stipend-earning opportunities during Phase 3 to offset learning costs.</li>
        </ul>
        <p class="mb-0 text-dark-50" style="color: #475569;"><i class="fas fa-check-circle text-accent me-1"></i> Click the button below to reserve your free diagnostic slot.</p>
      `
    }
  ];

  const chatThreadEl = document.getElementById('aiChatThread');

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function scrollToBottom() {
    if (canvasEl) {
      setTimeout(() => {
        canvasEl.scrollTo({ top: canvasEl.scrollHeight, behavior: 'smooth' });
      }, 50);
    }
  }

  async function handleAiQuery(query, isVoice = false) {
    const cleanQuery = query.trim();
    if (!cleanQuery || !chatThreadEl) return;

    // Switch to ChatGPT Response Pane immediately
    navItems.forEach((btn) => btn.classList.remove('active'));
    tabPanes.forEach((pane) => pane.classList.remove('active'));

    if (bottomDockEl) {
      bottomDockEl.classList.add('d-none');
    }

    const responsePane = document.getElementById('pane-chat-response');
    if (responsePane) {
      responsePane.classList.add('active');
    }

    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // 1. Append User Question (Right Side)
    const userMsgHtml = `
      <div class="chatgpt-msg-user">
        <div class="chatgpt-user-bubble">
          <div class="chatgpt-user-text">${escapeHtml(cleanQuery)}</div>
          <div class="chatgpt-user-meta"><i class="fas fa-check-double text-accent fa-xs me-1"></i> ${timeStr}</div>
        </div>
      </div>
    `;
    chatThreadEl.insertAdjacentHTML('beforeend', userMsgHtml);

    // 2. Append AI Loading Placeholder (Left Side)
    const aiMsgId = 'ai-msg-' + Date.now();
    const aiMsgHtml = `
      <div class="chatgpt-msg-ai" id="${aiMsgId}">
        <div class="chatgpt-avatar-ai">
          <i class="fas fa-robot"></i>
        </div>
        <div class="chatgpt-ai-bubble">
          <div class="d-flex align-items-center justify-content-between mb-2">
            <div class="d-flex align-items-center gap-2">
              <span class="badge bg-warning text-dark fw-bold px-2 py-1 rounded-pill" style="font-size: 0.70rem;">
                ⚡ JobReady AI
              </span>
              <button type="button" class="btn-msg-speak" data-target-msg="${aiMsgId}" title="Listen to AI voice reply" aria-label="Listen to answer">
                <i class="fas fa-volume-high"></i>
                <span class="small" style="font-size:0.68rem;">Listen</span>
              </button>
            </div>
            <span class="small text-muted">${timeStr}</span>
          </div>
          <div class="chatgpt-ai-body">
            <div class="d-flex align-items-center gap-2 py-2 text-muted">
              <div class="spinner-border spinner-border-sm text-accent" role="status"></div>
              <span style="font-size: 0.88rem;">Thinking &amp; analyzing JobReady curriculum...</span>
            </div>
          </div>
        </div>
      </div>
    `;
    chatThreadEl.insertAdjacentHTML('beforeend', aiMsgHtml);
    scrollToBottom();

    let finalAnswerHtml = '';

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: cleanQuery })
      });

      const data = await res.json();
      if (data && data.success && data.answer) {
        finalAnswerHtml = data.answer;
      }
    } catch (err) {
      console.warn('[AI Chat Live API Error, using local fallback]:', err);
    }

    // Local Fallback if offline / server disconnected
    if (!finalAnswerHtml) {
      let matchedItem = null;
      let maxMatches = 0;
      const lowerQ = cleanQuery.toLowerCase();

      for (let item of knowledgeBase) {
        let matches = 0;
        for (let kw of item.keywords) {
          if (lowerQ.includes(kw)) matches += kw.length;
        }
        if (matches > maxMatches) {
          maxMatches = matches;
          matchedItem = item;
        }
      }

      if (!matchedItem) {
        matchedItem = {
          title: `AI Overview for: "${cleanQuery}"`,
          answer: `
            <p><strong>JobReady</strong> transforms ambitious students and professionals into high-earning, AI-fluent leaders through our proven 3-phase framework:</p>
            <ul>
              <li><strong>Phase 1 (25 Days):</strong> Psychometric career clarity &amp; daily habit loops.</li>
              <li><strong>Phase 2 (60 Days):</strong> Hands-on AI tool workflows &amp; 3 portfolio deliverables.</li>
              <li><strong>Phase 3 (Months 3–12):</strong> Live corporate pods, paid freelance gigs, and direct founder introductions.</li>
            </ul>
            <p class="mb-0 text-muted">Want a personalized roadmap for your exact goals? Book a 100% Free 30-Min Diagnostic session with our mentors.</p>
          `
        };
      }
      finalAnswerHtml = matchedItem.answer;
    }

    // Update AI Bubble with the rendered answer and action CTA
    const targetAiMsg = document.getElementById(aiMsgId);
    if (targetAiMsg) {
      const bodyEl = targetAiMsg.querySelector('.chatgpt-ai-body');
      if (bodyEl) {
        bodyEl.innerHTML = `
          ${finalAnswerHtml}
          <div class="d-flex gap-2 mt-3 pt-2" style="border-top: 1px dashed rgba(120, 120, 120, 0.2);">
            <button class="btn btn-accent btn-sm px-3 py-1 fw-bold btn-open-booking" data-plan="AI Search Strategy Session">
              <span>Book Free Strategy Session</span>
              <i class="fas fa-arrow-right ms-1"></i>
            </button>
          </div>
        `;
      }

      // Attach Speaker button click handler for on-demand playback / stop toggle
      const msgSpeakBtn = targetAiMsg.querySelector('.btn-msg-speak');
      if (msgSpeakBtn) {
        // If master voice is currently OFF, mark it visually muted
        if (!masterVoiceEnabled) {
          msgSpeakBtn.classList.add('voice-muted');
        }

        msgSpeakBtn.addEventListener('click', () => {
          // If master voice is OFF, do not play any audio
          if (!masterVoiceEnabled) {
            return;
          }
          if (window.speechSynthesis && window.speechSynthesis.speaking && currentSpeakingBtn === msgSpeakBtn) {
            stopSpeaking();
          } else {
            speakText(finalAnswerHtml, msgSpeakBtn);
          }
        });
      }

      // Automatically speak the answer ONLY when Master Voice is ON AND the question was asked via voice (Mic)
      if (isVoice && masterVoiceEnabled) {
        setTimeout(() => {
          speakText(finalAnswerHtml, msgSpeakBtn);
        }, 200);
      }
    }
    scrollToBottom();
  }

  // -------------------------------------------------------------------------
  // Speech-to-Text (Browser Native Web Speech API)
  // -------------------------------------------------------------------------
  let isListening = false;
  let activeMicBtn = null;
  let activeInput = null;
  let masterVoiceEnabled = true; // Master audio switch controlled by top header toggle
  let currentSpeakingBtn = null;

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  let recognition = null;

  if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      isListening = true;
      if (activeMicBtn) {
        activeMicBtn.classList.add('is-recording');
        activeMicBtn.innerHTML = '<i class="fas fa-stop"></i>';
        activeMicBtn.setAttribute('title', 'Listening... Click to stop');
      }
      if (activeInput) {
        activeInput.setAttribute('data-orig-placeholder', activeInput.placeholder);
        activeInput.placeholder = '🎙️ Listening... Speak your question now...';
      }
    };

    recognition.onresult = (event) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }

      if (activeInput) {
        activeInput.value = finalTranscript || interimTranscript;
      }

      if (finalTranscript.trim()) {
        const queryToSend = finalTranscript.trim();
        stopListening();
        setTimeout(() => {
          handleAiQuery(queryToSend, true); // isVoice = true
          if (activeInput) activeInput.value = '';
        }, 350);
      }
    };

    recognition.onerror = (event) => {
      console.warn('[Speech Recognition Error]:', event.error);
      stopListening();
    };

    recognition.onend = () => {
      stopListening();
    };
  }

  function startListening(micBtn, inputEl) {
    if (!SpeechRecognition) {
      if (window.Swal) {
        Swal.fire({
          icon: 'info',
          title: 'Voice Input Support',
          text: 'Voice recognition is available in Google Chrome, Microsoft Edge, Brave, and other Chromium browsers.',
          confirmButtonColor: '#f05736'
        });
      } else {
        alert('Voice input is supported in Google Chrome, Microsoft Edge, Brave, and other Chromium browsers.');
      }
      return;
    }

    // Stop any ongoing speech first
    stopSpeaking();

    activeMicBtn = micBtn;
    activeInput = inputEl;
    try {
      recognition.start();
    } catch (err) {
      console.warn('Recognition start error:', err);
    }
  }

  function stopListening() {
    isListening = false;
    if (activeMicBtn) {
      activeMicBtn.classList.remove('is-recording');
      activeMicBtn.innerHTML = '<i class="fas fa-microphone"></i>';
      activeMicBtn.setAttribute('title', 'Speak question (Browser Mic)');
      activeMicBtn = null;
    }
    if (activeInput) {
      const orig = activeInput.getAttribute('data-orig-placeholder');
      if (orig) activeInput.placeholder = orig;
      activeInput = null;
    }
    if (recognition) {
      try { recognition.stop(); } catch (_) {}
    }
  }

  // Hook all mic buttons across input capsules
  document.querySelectorAll('.chatGptMicBtn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const container = btn.closest('.chatgpt-input-container');
      const input = container?.querySelector('input');

      if (isListening && activeMicBtn === btn) {
        stopListening();
      } else {
        stopListening();
        startListening(btn, input);
      }
    });
  });

  // -------------------------------------------------------------------------
  // Text-to-Speech (AI Talk Back / Voice Output)
  // -------------------------------------------------------------------------
  function cleanHtmlForSpeech(htmlStr) {
    const tmp = document.createElement('div');
    tmp.innerHTML = htmlStr;
    tmp.querySelectorAll('button, script, style, .btn-open-booking').forEach(el => el.remove());
    let text = tmp.innerText || tmp.textContent || '';
    text = text.replace(/⚡|💼|🎯|🤝|💡|💀|🚀|✨|💻|🌐|📊|📈/g, '');
    return text.trim();
  }

  function speakText(textToSpeak, triggerBtn = null) {
    // If Master Voice switch is OFF, strictly do not play audio
    if (!masterVoiceEnabled || !window.speechSynthesis) return;

    window.speechSynthesis.cancel(); // Cancel prior speech

    if (currentSpeakingBtn) {
      currentSpeakingBtn.classList.remove('is-speaking');
      currentSpeakingBtn.innerHTML = '<i class="fas fa-volume-high"></i> <span class="small" style="font-size:0.68rem;">Listen</span>';
      currentSpeakingBtn.setAttribute('title', 'Listen to AI voice reply');
      currentSpeakingBtn = null;
    }

    const plainText = cleanHtmlForSpeech(textToSpeak);
    if (!plainText) return;

    const utterance = new SpeechSynthesisUtterance(plainText);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    // Pick a natural English voice
    const voices = window.speechSynthesis.getVoices();
    const naturalVoice = voices.find(v => (v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Samantha') || v.name.includes('Jenny') || v.name.includes('David')) && v.lang.startsWith('en')) || voices.find(v => v.lang.startsWith('en'));
    if (naturalVoice) utterance.voice = naturalVoice;

    if (triggerBtn) {
      currentSpeakingBtn = triggerBtn;
      triggerBtn.classList.add('is-speaking');
      triggerBtn.innerHTML = '<i class="fas fa-volume-high text-accent"></i> <div class="speak-equalizer"><span></span><span></span><span></span></div> <span class="small fw-bold text-accent" style="font-size:0.68rem;">Stop</span>';
      triggerBtn.setAttribute('title', 'Speaking... Click to Stop');
    }

    utterance.onend = () => {
      if (triggerBtn) {
        triggerBtn.classList.remove('is-speaking');
        triggerBtn.innerHTML = '<i class="fas fa-volume-high"></i> <span class="small" style="font-size:0.68rem;">Listen</span>';
        triggerBtn.setAttribute('title', 'Listen to AI voice reply');
      }
      currentSpeakingBtn = null;
    };

    utterance.onerror = () => {
      if (triggerBtn) {
        triggerBtn.classList.remove('is-speaking');
        triggerBtn.innerHTML = '<i class="fas fa-volume-high"></i> <span class="small" style="font-size:0.68rem;">Listen</span>';
        triggerBtn.setAttribute('title', 'Listen to AI voice reply');
      }
      currentSpeakingBtn = null;
    };

    window.speechSynthesis.speak(utterance);
  }

  function stopSpeaking() {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    if (currentSpeakingBtn) {
      currentSpeakingBtn.classList.remove('is-speaking');
      currentSpeakingBtn.innerHTML = '<i class="fas fa-volume-high"></i> <span class="small" style="font-size:0.68rem;">Listen</span>';
      currentSpeakingBtn.setAttribute('title', 'Listen to AI voice reply');
      currentSpeakingBtn = null;
    }
  }

  // Master Voice Toggle Button in Modal Header
  const voiceToggleBtn = document.getElementById('btnToggleVoiceReply');
  voiceToggleBtn?.addEventListener('click', () => {
    masterVoiceEnabled = !masterVoiceEnabled;
    if (masterVoiceEnabled) {
      voiceToggleBtn.classList.add('active');
      const statusText = voiceToggleBtn.querySelector('.voice-status-text');
      if (statusText) statusText.textContent = 'ON';
      voiceToggleBtn.querySelector('i').className = 'fas fa-volume-high';
      // Enable all speaker buttons visually
      document.querySelectorAll('.btn-msg-speak').forEach(btn => {
        btn.classList.remove('voice-muted');
      });
    } else {
      voiceToggleBtn.classList.remove('active');
      const statusText = voiceToggleBtn.querySelector('.voice-status-text');
      if (statusText) statusText.textContent = 'OFF';
      voiceToggleBtn.querySelector('i').className = 'fas fa-volume-xmark';
      stopSpeaking(); // Immediately silence all audio
      // Mark all speaker buttons visually muted
      document.querySelectorAll('.btn-msg-speak').forEach(btn => {
        btn.classList.add('voice-muted');
      });
    }
  });

  // Stop active speech or mic when modal closes
  modalEl.addEventListener('hidden.bs.modal', () => {
    stopListening();
    stopSpeaking();
  });

  // Handle all prompt inputs and send buttons across panes (text mode: isVoice = false)
  document.querySelectorAll('.chatGptSendBtn, #chatGptSendBtn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const container = e.target.closest('.chatgpt-input-container');
      const input = container?.querySelector('input');
      const q = input?.value || '';
      if (q.trim()) {
        handleAiQuery(q, false);
        if (input) input.value = '';
      }
    });
  });

  document.querySelectorAll('.chatGptSearchInput, #chatGptSearchInput').forEach((input) => {
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const q = input.value || '';
        if (q.trim()) {
          handleAiQuery(q, false);
          input.value = '';
        }
      }
    });
  });

  // Handle all starter prompt chips and tags (text mode: isVoice = false)
  document.querySelectorAll('.chatgpt-welcome-chip, .chatgpt-prompt-chip, .chatgpt-tag-btn').forEach((chip) => {
    chip.addEventListener('click', () => {
      const prompt = chip.getAttribute('data-prompt') || chip.textContent;
      handleAiQuery(prompt, false);
    });
  });

  // =========================================================================
  // 11. ATS Resume Scanner & Keyword Optimizer Controller
  // =========================================================================
  const atsInputCard = document.getElementById('atsInputCard');
  const atsLoadingState = document.getElementById('atsLoadingState');
  const atsResultDashboard = document.getElementById('atsResultDashboard');
  const atsResumeInput = document.getElementById('atsResumeInput');
  const atsTargetRole = document.getElementById('atsTargetRole');
  const atsCustomRoleWrap = document.getElementById('atsCustomRoleWrap');
  const atsCustomRoleInput = document.getElementById('atsCustomRoleInput');
  const btnRunAtsScan = document.getElementById('btnRunAtsScan');
  const btnFillSampleResume = document.getElementById('btnFillSampleResume');
  const btnAtsRescan = document.getElementById('btnAtsRescan');

  const atsUploadZone = document.getElementById('atsUploadZone');
  const atsFileInput = document.getElementById('atsFileInput');
  const atsFileBadge = document.getElementById('atsFileBadge');
  const atsFileName = document.getElementById('atsFileName');
  const atsFileSize = document.getElementById('atsFileSize');
  const btnRemoveFile = document.getElementById('btnRemoveFile');

  const atsScoreNum = document.getElementById('atsScoreNum');
  const atsGradeBadge = document.getElementById('atsGradeBadge');
  const atsSummaryText = document.getElementById('atsSummaryText');
  const atsMatchedKeywords = document.getElementById('atsMatchedKeywords');
  const atsMissingKeywords = document.getElementById('atsMissingKeywords');
  const atsImprovementsList = document.getElementById('atsImprovementsList');
  const atsEnhancedBulletsList = document.getElementById('atsEnhancedBulletsList');

  // Handle Custom Role toggle
  atsTargetRole?.addEventListener('change', () => {
    if (atsTargetRole.value === 'custom') {
      atsCustomRoleWrap?.classList.remove('d-none');
      atsCustomRoleInput?.focus();
    } else {
      atsCustomRoleWrap?.classList.add('d-none');
    }
  });

  // Handle PDF & Document File Upload
  if (window.pdfjsLib) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  }

  atsUploadZone?.addEventListener('click', (e) => {
    if (e.target.closest('#btnRemoveFile')) return;
    atsFileInput?.click();
  });

  atsUploadZone?.addEventListener('dragover', (e) => {
    e.preventDefault();
    atsUploadZone.classList.add('dragover');
  });

  atsUploadZone?.addEventListener('dragleave', () => {
    atsUploadZone.classList.remove('dragover');
  });

  atsUploadZone?.addEventListener('drop', (e) => {
    e.preventDefault();
    atsUploadZone.classList.remove('dragover');
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleUploadedFile(e.dataTransfer.files[0]);
    }
  });

  atsFileInput?.addEventListener('change', (e) => {
    if (e.target.files && e.target.files[0]) {
      handleUploadedFile(e.target.files[0]);
    }
  });

  btnRemoveFile?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (atsFileInput) atsFileInput.value = '';
    atsFileBadge?.classList.add('d-none');
    if (atsResumeInput) atsResumeInput.value = '';
  });

  async function handleUploadedFile(file) {
    if (!file) return;

    // Show badge
    if (atsFileName) atsFileName.textContent = file.name;
    if (atsFileSize) atsFileSize.textContent = `(${(file.size / 1024).toFixed(1)} KB)`;
    atsFileBadge?.classList.remove('d-none');

    const ext = file.name.split('.').pop().toLowerCase();

    try {
      if (ext === 'pdf' && window.pdfjsLib) {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        let extractedText = '';

        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          const pageText = textContent.items.map(item => item.str).join(' ');
          extractedText += pageText + '\n\n';
        }

        if (extractedText.trim().length > 10) {
          if (atsResumeInput) atsResumeInput.value = extractedText.trim();
          if (window.Swal) {
            Swal.fire({
              toast: true,
              position: 'top-end',
              icon: 'success',
              title: `Extracted ${extractedText.trim().split(/\s+/).length} words from PDF!`,
              showConfirmButton: false,
              timer: 2500
            });
          }
          return;
        }
      }

      // Fallback for TXT, MD or text files
      const text = await file.text();
      if (text && text.trim().length > 10) {
        if (atsResumeInput) atsResumeInput.value = text.trim();
        if (window.Swal) {
          Swal.fire({
            toast: true,
            position: 'top-end',
            icon: 'success',
            title: `Loaded ${file.name} successfully!`,
            showConfirmButton: false,
            timer: 2500
          });
        }
      }
    } catch (err) {
      console.warn('[PDF Text Extraction Error]:', err);
      if (window.Swal) {
        Swal.fire({
          icon: 'warning',
          title: 'Document Parsing',
          text: 'We loaded your file name. If text did not auto-fill, you can also paste your resume text directly below.',
          confirmButtonColor: '#f05736'
        });
      }
    }
  }

  const sampleResumes = {
    'General Tech & AI Roles': `Ambitious Technology & AI Professional with 1+ year practical execution experience.
Skills: Web Development, Python, JavaScript, AI Toolchains (Cursor, Copilot), Prompt Architecture, Git, SQL, Problem Solving.
Experience & Projects:
- Architected and shipped 2 responsive full-stack applications with integrated backend REST APIs.
- Automated client onboarding workflows using prompt engineering and no-code tools, saving 6 hours per week.
- Built interactive analytics dashboard extracting user retention metrics across 5,000+ data points.
- Collaborated in an agile sprint pod of 4 builders delivering production features under mentor supervision.`,
    'Software & AI Developer': `Full Stack Developer with 1.5 years experience.
Skills: React, JavaScript, Node.js, Express, MongoDB, Git.
Experience:
- Developed responsive web application components using React.js.
- Built REST API endpoints and connected MongoDB database.
- Fixed bugs and collaborated with frontend team members.
- Created final year project on e-commerce portal with user authentication.`,
    'Full Stack Web Engineer': `Junior Web Developer
Skills: HTML5, CSS3, JavaScript, React.js, Python, PostgreSQL.
Projects:
- Portfolio website and blog engine with user login.
- Task management tool with CRUD operations and REST APIs.
- Integrated payment gateway for checkout test environment.`,
    'AI Product & Operations Manager': `Associate Operations Specialist
Experience:
- Coordinated sprint meetings and tracked tasks on Jira.
- Managed user feedback spreadsheets and created weekly report decks.
- Automated daily email updates using basic Zapier triggers.
- Communicated with clients regarding project deliverables.`
  };

  btnFillSampleResume?.addEventListener('click', () => {
    let role = atsTargetRole?.value || 'General Tech & AI Roles';
    if (role === 'custom') {
      role = atsCustomRoleInput?.value?.trim() || 'General Tech & AI Roles';
    }
    if (atsResumeInput) {
      atsResumeInput.value = sampleResumes[role] || sampleResumes['General Tech & AI Roles'];
      atsResumeInput.focus();
    }
  });

  btnAtsRescan?.addEventListener('click', () => {
    atsResultDashboard?.classList.add('d-none');
    atsInputCard?.classList.remove('d-none');
    if (atsResumeInput) atsResumeInput.focus();
  });

  btnRunAtsScan?.addEventListener('click', async () => {
    const text = (atsResumeInput?.value || '').trim();
    let role = atsTargetRole?.value || 'General Tech & AI Roles';
    if (role === 'custom') {
      role = atsCustomRoleInput?.value?.trim() || 'General Tech & AI Roles';
    }

    if (!text || text.length < 15) {
      if (window.Swal) {
        Swal.fire({
          icon: 'info',
          title: 'Upload or Paste Resume',
          text: 'Please upload your resume PDF or paste your resume text/bullet points to calculate your ATS score.',
          confirmButtonColor: '#f05736'
        });
      } else {
        alert('Please upload or paste your resume text to scan.');
      }
      return;
    }

    // Show loading
    atsInputCard?.classList.add('d-none');
    atsResultDashboard?.classList.add('d-none');
    atsLoadingState?.classList.remove('d-none');
    if (canvasEl) canvasEl.scrollTop = 0;

    try {
      const res = await fetch('/api/ats-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeText: text, targetRole: role })
      });

      const data = await res.json();
      atsLoadingState?.classList.add('d-none');

      if (data && data.success && data.report) {
        renderAtsReport(data.report);
      } else {
        throw new Error(data.error || 'Failed to scan');
      }
    } catch (err) {
      console.warn('[ATS Scanner API Error]:', err);
      atsLoadingState?.classList.add('d-none');
      atsInputCard?.classList.remove('d-none');
      if (window.Swal) {
        Swal.fire({
          icon: 'error',
          title: 'Scan Error',
          text: 'Unable to analyze resume. Please try again.',
          confirmButtonColor: '#f05736'
        });
      }
    }
  });

  function renderAtsReport(report) {
    if (!atsResultDashboard) return;

    atsResultDashboard.classList.remove('d-none');

    // Animate score counter
    const targetScore = report.score || 65;
    let currentScore = 0;
    if (atsScoreNum) {
      atsScoreNum.textContent = '0';
      const timer = setInterval(() => {
        currentScore += 2;
        if (currentScore >= targetScore) {
          currentScore = targetScore;
          clearInterval(timer);
        }
        atsScoreNum.textContent = currentScore;
      }, 20);
    }

    // Grade & Summary
    if (atsGradeBadge) {
      atsGradeBadge.textContent = `Grade: ${report.grade || 'B'}`;
      if (targetScore >= 75) {
        atsGradeBadge.className = 'badge bg-success text-white fw-bold px-2 py-1 rounded-pill';
      } else if (targetScore >= 55) {
        atsGradeBadge.className = 'badge bg-warning text-dark fw-bold px-2 py-1 rounded-pill';
      } else {
        atsGradeBadge.className = 'badge bg-danger text-white fw-bold px-2 py-1 rounded-pill';
      }
    }

    if (atsSummaryText) {
      atsSummaryText.textContent = report.summary || 'Solid foundation with key growth opportunities.';
    }

    // Matched Keywords
    if (atsMatchedKeywords) {
      const matched = Array.isArray(report.matchedKeywords) ? report.matchedKeywords : ['Git', 'React', 'Teamwork'];
      atsMatchedKeywords.innerHTML = matched.map(k => `<span class="ats-badge-pill ats-badge-matched"><i class="fas fa-check fa-xs me-1"></i>${escapeHtml(k)}</span>`).join('');
    }

    // Missing Keywords
    if (atsMissingKeywords) {
      const missing = Array.isArray(report.missingKeywords) ? report.missingKeywords : ['AI Toolchains', 'Cloud CI/CD', 'Metrics'];
      atsMissingKeywords.innerHTML = missing.map(k => `<span class="ats-badge-pill ats-badge-missing"><i class="fas fa-plus fa-xs me-1"></i>${escapeHtml(k)}</span>`).join('');
    }

    // Improvements
    if (atsImprovementsList) {
      const imps = Array.isArray(report.improvements) ? report.improvements : ['Quantify outcomes using metrics.', 'Add AI tools.'];
      atsImprovementsList.innerHTML = imps.map(i => `<li class="mb-2">${escapeHtml(i)}</li>`).join('');
    }

    // Enhanced Bullets
    if (atsEnhancedBulletsList) {
      const bullets = Array.isArray(report.enhancedBullets) ? report.enhancedBullets : [];
      if (bullets.length === 0) {
        document.getElementById('atsEnhancedBulletsCard')?.classList.add('d-none');
      } else {
        document.getElementById('atsEnhancedBulletsCard')?.classList.remove('d-none');
        atsEnhancedBulletsList.innerHTML = bullets.map(b => {
          const beforeText = typeof b === 'string' ? b : b.before || 'Original sentence';
          const afterText = typeof b === 'string' ? b : b.after || 'Rewritten high impact bullet';
          return `
            <div class="ats-bullet-item">
              <div class="ats-bullet-before"><i class="fas fa-xmark text-danger me-1"></i> ${escapeHtml(beforeText)}</div>
              <div class="ats-bullet-after"><i class="fas fa-check text-success me-1"></i> ${escapeHtml(afterText)}</div>
            </div>
          `;
        }).join('');
      }
    }

    if (canvasEl) canvasEl.scrollTop = 0;
  }

  // Open Chatbot trigger inside AI modal
  const triggerChatbotBtn = document.getElementById('btnOpenAiChatFromModal');
  triggerChatbotBtn?.addEventListener('click', () => {
    if (window.bootstrap) {
      const modal = bootstrap.Modal.getInstance(modalEl);
      modal?.hide();
    }
    const chatTrigger = document.querySelector('.dxrad-chat-trigger, #chat-bubble-toggle, [aria-label="Open Chat"]');
    if (chatTrigger) {
      chatTrigger.click();
    }
  });
}

/* ==========================================================================
   12. All Skills & Toolchains Catalog Modal Controller
   ========================================================================== */
function initSkillsModal() {
  const skillsModalEl = document.getElementById('allSkillsModal');
  const openButtons = document.querySelectorAll('.btn-open-all-skills');
  const searchInput = document.getElementById('skillsSearchInput');

  if (!skillsModalEl) return;

  openButtons.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();

      // Close any open mega menu dropdowns cleanly
      document.querySelectorAll('.dropdown-mega .dropdown-menu.show').forEach((menu) => {
        menu.classList.remove('show');
      });
      document.querySelectorAll('.dropdown-mega > a').forEach((toggle) => {
        toggle.classList.remove('show');
        toggle.setAttribute('aria-expanded', 'false');
      });

      const track = btn.getAttribute('data-skills-tab') || 'launch';
      let targetTabId = 'pill-launch-tab';
      if (track === 'mentor') targetTabId = 'pill-mentor-tab';
      if (track === 'hire') targetTabId = 'pill-hire-tab';

      const targetTabBtn = document.getElementById(targetTabId);
      if (targetTabBtn && window.bootstrap) {
        const tabTrigger = new bootstrap.Tab(targetTabBtn);
        tabTrigger.show();
      }

      if (window.bootstrap) {
        const modal = bootstrap.Modal.getOrCreateInstance(skillsModalEl);
        modal.show();
      }

      // Reset search filter
      if (searchInput) {
        searchInput.value = '';
        filterSkills('');
      }
    });
  });

  function filterSkills(query) {
    const q = (query || '').toLowerCase().trim();
    const activeTab = document.querySelector('#skillsTabContent .tab-pane.active') || document.getElementById('tab-skills-launch');
    if (!activeTab) return;

    const cards = activeTab.querySelectorAll('.skills-group-card');
    cards.forEach((card) => {
      const tags = card.querySelectorAll('.skill-tag');
      let cardHasMatch = false;

      tags.forEach((tag) => {
        const text = tag.textContent.toLowerCase();
        if (!q || text.includes(q)) {
          tag.style.display = 'inline-flex';
          cardHasMatch = true;
        } else {
          tag.style.display = 'none';
        }
      });

      const cardCol = card.closest('.col-md-6') || card;
      if (!q || cardHasMatch) {
        cardCol.style.display = 'block';
      } else {
        cardCol.style.display = 'none';
      }
    });
  }

  searchInput?.addEventListener('input', (e) => {
    filterSkills(e.target.value);
  });

  // When tab changes, re-apply search filter
  document.querySelectorAll('#skillsNavPills button[data-bs-toggle="pill"]').forEach((tabBtn) => {
    tabBtn.addEventListener('shown.bs.tab', () => {
      filterSkills(searchInput?.value || '');
    });
  });
}

/* ==========================================================================
   13. Horizontal Reviews Carousel Controller
   ========================================================================== */
function initReviewsCarousel() {
  const track = document.getElementById('reviewsTrack');
  const btnPrev = document.getElementById('btnReviewPrev');
  const btnNext = document.getElementById('btnReviewNext');

  if (!track) return;

  const scrollAmount = 410;

  btnPrev?.addEventListener('click', () => {
    track.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
  });

  btnNext?.addEventListener('click', () => {
    track.scrollBy({ left: scrollAmount, behavior: 'smooth' });
  });

  // Mouse drag to scroll support
  let isDown = false;
  let startX = 0;
  let scrollLeft = 0;

  track.addEventListener('mousedown', (e) => {
    isDown = true;
    startX = e.pageX - track.offsetLeft;
    scrollLeft = track.scrollLeft;
    track.style.cursor = 'grabbing';
  });

  track.addEventListener('mouseleave', () => {
    isDown = false;
    track.style.cursor = 'grab';
  });

  track.addEventListener('mouseup', () => {
    isDown = false;
    track.style.cursor = 'grab';
  });

  track.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - track.offsetLeft;
    const walk = (x - startX) * 1.5;
    track.scrollLeft = scrollLeft - walk;
  });
}




