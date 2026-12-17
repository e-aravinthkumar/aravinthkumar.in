(() => {
  'use strict';

  const doc = document;
  const root = doc.documentElement;
  const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = matchMedia('(hover: hover)').matches;

  // Footer year
  const yearEl = doc.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  root.classList.add('js');

  // Staggered reveal delays within groups
  doc
    .querySelectorAll('.responsibilities, .projects, .skills-layout > div:last-child, .timeline')
    .forEach((group) => {
      group.querySelectorAll('.reveal').forEach((item, index) => {
        item.style.setProperty('--d', (index % 4) * 0.08 + 's');
      });
    });

  // Count-up numbers
  const animateCount = (el) => {
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    if (prefersReducedMotion) {
      el.textContent = target + suffix;
      return;
    }
    const start = performance.now();
    const duration = 1400;
    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (progress < 1) requestAnimationFrame(step);
    };
    el.textContent = '0' + suffix;
    requestAnimationFrame(step);
  };

  // Scroll reveals
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        entry.target.querySelectorAll('[data-count]').forEach(animateCount);
        revealObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
  );
  doc.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

  // Progress bar, header state, timeline fill, scroll-spy
  const progressBar = doc.querySelector('.progress');
  const header = doc.querySelector('header');
  const timeline = doc.querySelector('.timeline');
  const navLinks = [...doc.querySelectorAll('nav a[href^="#"]')];
  const navSections = navLinks
    .map((link) => doc.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  // Parallax elements (motion only)
  const motionEnabled = !prefersReducedMotion;
  const planes = motionEnabled ? [...doc.querySelectorAll('.plane')] : [];
  const driftHeadings = motionEnabled ? [...doc.querySelectorAll('[data-speed]')] : [];
  const bgOrbs = motionEnabled ? [...doc.querySelectorAll('.bg i')] : [];

  let pointerX = 0;
  let pointerY = 0;
  let easedX = 0;
  let easedY = 0;

  // Read layout for parallax, then write in one pass
  const applyParallax = (scrollTop, viewportHeight) => {
    if (!motionEnabled) return;

    // Reads
    const headingOffsets = driftHeadings.map((heading) => {
      const rect = heading.getBoundingClientRect();
      if (rect.bottom < -200 || rect.top > viewportHeight + 200) return null;
      const centerOffset = rect.top + rect.height / 2 - viewportHeight / 2;
      // Subtract the transform already applied so the offset stays stable
      const current = Number(heading.dataset.shift || 0);
      return (centerOffset - current) * Number(heading.dataset.speed);
    });

    // Writes
    if (scrollTop < viewportHeight * 1.2) {
      planes.forEach((plane) => {
        const depth = Number(plane.dataset.depth);
        const x = -easedX * 60 * depth;
        const y = -easedY * 40 * depth - scrollTop * depth * 0.35;
        plane.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      });
    }
    driftHeadings.forEach((heading, index) => {
      const shift = headingOffsets[index];
      if (shift === null) return;
      heading.dataset.shift = shift.toFixed(1);
      heading.style.transform = `translateY(${shift.toFixed(1)}px)`;
    });
    bgOrbs.forEach((orb, index) => {
      orb.style.translate = `0 ${(-scrollTop * (0.05 + index * 0.04)).toFixed(1)}px`;
    });
  };

  const onScrollFrame = () => {
    // Reads
    const scrollTop = scrollY;
    const viewportHeight = innerHeight;
    const scrollHeight = root.scrollHeight;
    const scrollable = scrollHeight - viewportHeight;
    const timelineRect = timeline ? timeline.getBoundingClientRect() : null;
    const atBottom = scrollTop + viewportHeight >= scrollHeight - 2;
    let currentId = null;
    if (atBottom && navSections.length) {
      currentId = navSections[navSections.length - 1].id;
    } else {
      navSections.forEach((section) => {
        if (section.getBoundingClientRect().top < viewportHeight * 0.4) currentId = section.id;
      });
    }

    // Writes
    if (progressBar) {
      progressBar.style.transform = 'scaleX(' + (scrollable > 0 ? scrollTop / scrollable : 0) + ')';
    }
    if (header) header.classList.toggle('scrolled', scrollTop > 20);
    if (timelineRect) {
      const fill = Math.min(Math.max((viewportHeight * 0.75 - timelineRect.top) / timelineRect.height, 0), 1);
      timeline.style.setProperty('--tl', fill);
    }
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === '#' + currentId);
    });

    applyParallax(scrollTop, viewportHeight);
  };

  // One rAF loop that runs only while something is moving
  let frameRequested = false;
  let scrollPending = false;

  const frame = () => {
    frameRequested = false;

    if (canHover && motionEnabled) {
      easedX += (pointerX - easedX) * 0.08;
      easedY += (pointerY - easedY) * 0.08;
    }

    if (scrollPending) {
      scrollPending = false;
      onScrollFrame(); // includes parallax
    } else {
      applyParallax(scrollY, innerHeight);
    }

    const pointerSettling =
      canHover &&
      motionEnabled &&
      (Math.abs(pointerX - easedX) > 0.001 || Math.abs(pointerY - easedY) > 0.001);
    if (pointerSettling) requestFrame();
  };

  const requestFrame = () => {
    if (frameRequested) return;
    frameRequested = true;
    requestAnimationFrame(frame);
  };

  addEventListener(
    'scroll',
    () => {
      scrollPending = true;
      requestFrame();
    },
    { passive: true }
  );
  addEventListener(
    'resize',
    () => {
      scrollPending = true;
      requestFrame();
    },
    { passive: true }
  );

  onScrollFrame();

  if (prefersReducedMotion) return;

  // Card spotlight
  if (canHover) {
    doc.querySelectorAll('.responsibility, .project').forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', event.clientX - rect.left + 'px');
        card.style.setProperty('--my', event.clientY - rect.top + 'px');
      });
    });

    // Pointer parallax wakes the loop
    addEventListener(
      'pointermove',
      (event) => {
        pointerX = event.clientX / innerWidth - 0.5;
        pointerY = event.clientY / innerHeight - 0.5;
        requestFrame();
      },
      { passive: true }
    );
  }
})();
