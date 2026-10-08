import {useEffect} from 'react';

// Observe newly rendered cards too, including filtered results and admin data.
export default function useReveal() {
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!('IntersectionObserver' in window)) return;
    const selector = '.shop .product, .benefits > div, .shoe-edit, .newsletter, .footer-main > div, .dashboard-stats > div, .dashboard-main .order, .low-stock';
    const tracked = new Set();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal-visible');
          observer.unobserve(entry.target);
        }
      }
    }, {threshold: 0.08});
    function discover() {
      for (const element of tracked) {
        if (!element.isConnected) { observer.unobserve(element); tracked.delete(element); }
      }
      for (const element of document.querySelectorAll(selector)) {
        if (tracked.has(element)) continue;
        tracked.add(element);
        if (!preference.matches) {
          element.classList.add('reveal-ready');
          observer.observe(element);
        }
      }
    }
    function reduceMotion() {
      if (preference.matches) {
        observer.disconnect();
        for (const element of tracked) element.classList.add('reveal-visible');
      }
    }
    const mutations = new MutationObserver(discover);
    mutations.observe(document.getElementById('root'), {childList: true, subtree: true});
    preference.addEventListener('change', reduceMotion);
    discover();
    return () => {
      observer.disconnect(); mutations.disconnect();
      preference.removeEventListener('change', reduceMotion);
      for (const element of tracked) element.classList.remove('reveal-ready', 'reveal-visible');
    };
  }, []);
}
