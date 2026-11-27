import { useEffect, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Registers scoped GSAP ScrollTrigger choreography inside a section container.
 * Supports masked eyebrows (`[data-gsap="eyebrow"]`), word reveals (`[data-gsap="word"]`),
 * hairline dividers (`[data-gsap="hairline"]`), parallax frames (`[data-gsap="parallax"]`),
 * and staggered cards (`[data-gsap="stagger-item"]`).
 */
export function useSectionScrollChoreography(containerRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const isCoarse = window.matchMedia('(pointer: coarse)').matches;

    const ctx = gsap.context(() => {
      const eyebrows = el.querySelectorAll<HTMLElement>('[data-gsap="eyebrow"]');
      if (eyebrows.length > 0) {
        gsap.from(eyebrows, {
          x: -16,
          opacity: 0,
          duration: 0.55,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        });
      }

      const words = el.querySelectorAll<HTMLElement>('[data-gsap="word"]');
      if (words.length > 0) {
        gsap.from(words, {
          yPercent: 105,
          opacity: 0,
          duration: 0.65,
          stagger: 0.045,
          ease: 'power4.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: words[0],
            start: 'top 88%',
            once: true,
          },
        });
      }

      const lines = el.querySelectorAll<HTMLElement>('[data-gsap="line"]');
      if (lines.length > 0) {
        gsap.from(lines, {
          y: 22,
          opacity: 0,
          duration: 0.6,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: lines[0],
            start: 'top 88%',
            once: true,
          },
        });
      }

      const hairlines = el.querySelectorAll<HTMLElement>('[data-gsap="hairline"]');
      if (hairlines.length > 0) {
        gsap.from(hairlines, {
          scaleX: 0,
          transformOrigin: 'left center',
          duration: 0.85,
          ease: 'expo.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: hairlines[0],
            start: 'top 90%',
            once: true,
          },
        });
      }

      const staggerItems = el.querySelectorAll<HTMLElement>('[data-gsap="stagger-item"]');
      if (staggerItems.length > 0) {
        gsap.from(staggerItems, {
          y: 24,
          opacity: 0,
          duration: 0.58,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: staggerItems[0],
            start: 'top 86%',
            once: true,
          },
        });
      }

      if (!isCoarse) {
        const parallaxTargets = el.querySelectorAll<HTMLElement>('[data-gsap="parallax"]');
        parallaxTargets.forEach((target) => {
          const amount = Number(target.dataset.speed ?? '8');
          gsap.fromTo(
            target,
            { yPercent: -amount },
            {
              yPercent: amount,
              ease: 'none',
              scrollTrigger: {
                trigger: target,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.65,
              },
            }
          );
        });
      }
    }, el);

    return () => ctx.revert();
  }, [containerRef]);
}
