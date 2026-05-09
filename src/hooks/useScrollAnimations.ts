import { useEffect } from 'react';

export const useScrollAnimations = () => {
  useEffect(() => {
    // 1. Intersection Observer for Scroll Animations
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          entry.target.classList.add('appear');
          
          if (entry.target.classList.contains('section-title')) {
            entry.target.classList.add('animate-underline');
          }
          
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -15% 0px'
    });

    // 2. Set scroll margins for fixed header
    const setScrollMargins = () => {
      const sections = document.querySelectorAll('section[id]');
      const headerHeight = document.querySelector('nav')?.offsetHeight || 80; // Default to ~80px if nav not found

      sections.forEach(section => {
        (section as HTMLElement).style.scrollMarginTop = `${headerHeight}px`;
      });
    };

    // Initialize after a small delay to ensure DOM is ready
    const timeoutId = setTimeout(() => {
      const elements = document.querySelectorAll('.fade-in-up, .fade-in-left, .fade-in-right, .scale-in, .section-title');
      elements.forEach(el => observer.observe(el));
      
      setScrollMargins();
    }, 100);

    return () => {
      observer.disconnect();
      clearTimeout(timeoutId);
    };
  }, []);
};
