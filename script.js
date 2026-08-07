document.addEventListener('DOMContentLoaded', () => {
  // 1. Header scroll effect
  const header = document.querySelector('header');
  const handleScroll = () => {
    if (window.scrollY > 30) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', handleScroll);
  handleScroll(); // Initial check

  // 2. Mobile Menu Toggle
  const hamburger = document.querySelector('.hamburger');
  const navMenu = document.querySelector('.nav-menu');
  const navLinks = document.querySelectorAll('.nav-item a, .btn-signin');

  const toggleMenu = () => {
    hamburger.classList.toggle('open');
    navMenu.classList.toggle('open');
    
    // Toggle body scroll
    if (navMenu.classList.contains('open')) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  };

  const closeMenu = () => {
    hamburger.classList.remove('open');
    navMenu.classList.remove('open');
    document.body.style.overflow = '';
  };

  hamburger.addEventListener('click', toggleMenu);
  navLinks.forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // 3. Scroll Reveal via Intersection Observer
  const revealElements = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        // Unobserve once shown to keep performance optimal
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
  });

  revealElements.forEach(element => {
    revealObserver.observe(element);
  });

  // 4. Subtle Parallax effect on floating glass panels (Chapter 3)
  const glassPanelsContainer = document.querySelector('.glass-panels-container');
  const glassPanels = document.querySelectorAll('.glass-panel');

  if (glassPanelsContainer && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.addEventListener('mousemove', (e) => {
      const { clientX, clientY } = e;
      const { innerWidth, innerHeight } = window;
      
      // Calculate normalized mouse positions (-0.5 to 0.5)
      const x = (clientX / innerWidth) - 0.5;
      const y = (clientY / innerHeight) - 0.5;

      glassPanels.forEach((panel, index) => {
        // Different intensity for each panel to create depth
        const intensity = (index + 1) * 6; 
        const moveX = x * intensity;
        const moveY = y * intensity;
        
        // Base translation from CSS is preserved
        const baseTranslateX = index * 30; // 0px, 30px, 60px, 90px
        
        // Only apply mouse move displacement on wider screens
        if (window.innerWidth > 768) {
          panel.style.transform = `translateY(${moveY}px) translateX(${baseTranslateX + moveX}px)`;
        }
      });
    });
  }
});
