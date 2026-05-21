// Preloader
$(window).on('load', function() {
  $('#preloader').addClass('exit');
  setTimeout(() => $('#preloader').remove(), 700);
});

// Navbar affix
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('affix', window.scrollY > 80);
});

// Hamburger
const hamburger = document.getElementById('hamburger');
const navMenu = document.getElementById('navMenu');
hamburger.addEventListener('click', () => navMenu.classList.toggle('open'));
navMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => navMenu.classList.remove('open')));

// ScrollTop
const scrollBtn = document.getElementById('scrollTop');
window.addEventListener('scroll', () => {
  scrollBtn.classList.toggle('show', window.scrollY > 300);
});
scrollBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// Active nav
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-menu > li > a');
window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(s => {
    if (window.scrollY >= s.offsetTop - 200) current = s.getAttribute('id');
  });
  navLinks.forEach(a => {
    a.parentElement.classList.toggle('active', a.getAttribute('href') === '#' + current);
  });
});

// Scroll reveal animation — triggers .visible on elements with .anim, .anim-fade-*, .anim-zoom, .anim-flip
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.anim, .anim-fade-left, .anim-fade-right, .anim-zoom, .anim-flip').forEach(el => {
  revealObserver.observe(el);
});

// Section title underline — trigger on .title inside .section-title-wrap
const titleObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      titleObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });
document.querySelectorAll('.section-title-wrap .title').forEach(el => titleObserver.observe(el));

// Parallax hero background on scroll
const hero = document.querySelector('.hero');
if (hero) {
  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    if (scrolled < 600) {
      hero.style.backgroundPositionY = scrolled * 0.35 + 'px';
    }
  });
}

// Counters animation with pulse effect
function animateCounters(container) {
  container.querySelectorAll('.counterup').forEach(el => {
    const target = +el.getAttribute('data-target');
    const increment = Math.max(1, Math.floor(target / 60));
    let current = 0;
    function update() {
      if (current < target) {
        current = Math.min(current + increment, target);
        el.innerText = current.toLocaleString();
        el.closest('.counter-box').classList.add('animate');
        requestAnimationFrame(update);
      } else {
        el.innerText = target.toLocaleString();
        setTimeout(() => el.closest('.counter-box').classList.remove('animate'), 400);
      }
    }
    update();
  });
}

// Trigger counters on scroll
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounters(entry.target);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });
document.querySelectorAll('.counters').forEach(el => counterObserver.observe(el));

// Owl Carousels with fade-in on load
$(document).ready(function() {
  $('#featuresCarousel').owlCarousel({
    loop: true, margin: 20, nav: true, dots: false,
    navText: ['<i class="zmdi zmdi-chevron-left"></i>', '<i class="zmdi zmdi-chevron-right"></i>'],
    responsive: { 0: { items: 2 }, 768: { items: 3 }, 992: { items: 5 } },
    onInitialized: function() { $('#featuresCarousel').addClass('visible'); }
  });
  $('#screenshotCarousel').owlCarousel({
    loop: true, margin: 20, nav: true, dots: true,
    autoplay: true, autoplayTimeout: 3000, autoplayHoverPause: true,
    smartSpeed: 700,
    navText: ['<i class="zmdi zmdi-chevron-left"></i>', '<i class="zmdi zmdi-chevron-right"></i>'],
    responsive: { 0: { items: 1 }, 576: { items: 2 }, 992: { items: 4 } }
  });
  $('#testimonialCarousel').owlCarousel({
    loop: true, items: 1, nav: true, dots: true, autoplay: true, autoplayTimeout: 5000,
    navText: ['<i class="zmdi zmdi-chevron-left"></i>', '<i class="zmdi zmdi-chevron-right"></i>']
  });
  $('#blogCarousel').owlCarousel({
    loop: true, margin: 20, nav: true, dots: false,
    navText: ['<i class="zmdi zmdi-chevron-left"></i>', '<i class="zmdi zmdi-chevron-right"></i>'],
    responsive: { 0: { items: 1 }, 768: { items: 2 }, 992: { items: 3 } }
  });
});

// Video carousel
$(document).ready(function() {
  var $vc = $('#videoCarousel');
  $vc.owlCarousel({
    loop: true, margin: 30, nav: true, dots: true,
    autoplay: true, autoplayTimeout: 8000, autoplayHoverPause: true,
    smartSpeed: 700,
    navText: ['<i class="zmdi zmdi-chevron-left"></i>', '<i class="zmdi zmdi-chevron-right"></i>'],
    items: 1,
    onTranslate: function(e) {
      $vc.find('.owl-item.active .vslide-wrap iframe').each(function() {
        this.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'playVideo' }), '*');
      });
      $vc.find('.owl-item:not(.active) .vslide-wrap iframe').each(function() {
        this.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'pauseVideo' }), '*');
      });
    }
  });
});

// Video slide controls
document.querySelectorAll('.vslide-wrap').forEach(wrap => {
  const iframe = wrap.querySelector('iframe');
  const btns = wrap.querySelectorAll('.vbtn');
  let isPaused = false, isMuted = true;

  function postMsg(obj) { iframe.contentWindow.postMessage(JSON.stringify(obj), '*'); }

  btns.forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const action = btn.dataset.action;
      if (action === 'play') {
        isPaused = !isPaused;
        postMsg(isPaused ? { event: 'command', func: 'pauseVideo' } : { event: 'command', func: 'playVideo' });
        btn.innerHTML = isPaused ? '<i class="zmdi zmdi-play"></i>' : '<i class="zmdi zmdi-pause"></i>';
      }
      if (action === 'mute') {
        isMuted = !isMuted;
        postMsg({ event: 'command', func: isMuted ? 'mute' : 'unMute' });
        btn.innerHTML = isMuted ? '<i class="zmdi zmdi-volume-off"></i>' : '<i class="zmdi zmdi-volume-up"></i>';
      }
      if (action === 'restart') postMsg({ event: 'command', func: 'seekTo', args: [0, true] });
      if (action === 'fullscreen') {
        if (document.fullscreenElement) document.exitFullscreen();
        else wrap.closest('.video-slide').requestFullscreen();
      }
    });
  });
});


