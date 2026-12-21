/* Laboratorio ALCHISA · comportamiento del sitio
   GSAP 3.13.0 + ScrollTrigger + SplitText 3.13.0 y Lenis 1.3.11 (en vendor/). */

/* ===== DATOS PARA LLENAR =====
   Escribe aquí el WhatsApp (solo números, con 52 de México) y la dirección del portal.
   Mientras estén vacíos, los botones llevan a la sección de contacto. */
const CONTACTO = {
  whatsapp: '',   // ejemplo de formato: '5216140000000'  ← [WHATSAPP]
  portal: 'login.html', // el portal de resultados vive en este mismo sitio
};

document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const d = document, html = d.documentElement;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const safe = (fn) => { try { fn(); } catch (e) { console.warn('[alchisa]', e); } };

  /* ---------- Enlaces: WhatsApp con mensaje propio y portal de resultados ---------- */
  safe(() => {
    if (CONTACTO.whatsapp) {
      $$('[data-wa]').forEach((a) => {
        a.href = 'https://wa.me/' + CONTACTO.whatsapp + '?text=' + encodeURIComponent(a.dataset.wa);
        a.target = '_blank'; a.rel = 'noopener';
      });
    }
    if (CONTACTO.portal) {
      $$('[data-portal]').forEach((a) => { a.href = CONTACTO.portal; if (/^https?:/.test(CONTACTO.portal)) { a.target = '_blank'; a.rel = 'noopener'; } });
    }
  });

  /* ---------- Barra superior con línea al bajar ---------- */
  safe(() => {
    const top = $('[data-top]');
    const marcar = () => top.classList.toggle('is-scrolled', window.scrollY > 8);
    marcar(); window.addEventListener('scroll', marcar, { passive: true });
  });

  /* ---------- Barra fija del celular: se esconde en la portada y en contacto ---------- */
  safe(() => {
    const barra = $('[data-barra]'); if (!barra || !('IntersectionObserver' in window)) return;
    const vistos = new Set();
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => (e.isIntersecting ? vistos.add(e.target) : vistos.delete(e.target)));
      barra.classList.toggle('is-oculta', vistos.size > 0);
    }, { threshold: 0.05 });
    [$('.portada__acciones'), $('[data-contacto]'), $('.pie')].forEach((el) => el && io.observe(el));
  });

  /* ---------- Video de la portada: solo corre mientras se ve ---------- */
  const video = $('[data-video]');
  safe(() => {
    if (!video) return;
    if (RM) return; // con "Reducir movimiento" se queda la imagen fija
    const jugar = () => { const p = video.play(); if (p && p.catch) p.catch(() => {}); };
    // Repetición suave: al final el video se desvanece hacia su imagen fija y vuelve a aparecer desde el inicio,
    // así el corte no se nota (el servidor manda el video completo y no deja saltar a media reproducción).
    video.style.transition = 'opacity .6s ease';
    let fundido = false;
    video.addEventListener('timeupdate', () => {
      if (!video.duration) return;
      if (!fundido && video.currentTime > video.duration - .75) { fundido = true; video.style.opacity = '0'; }
      else if (fundido && video.currentTime > .2 && video.currentTime < 2) { fundido = false; video.style.opacity = '1'; }
    });
    video.addEventListener('ended', () => { video.currentTime = 0; jugar(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => (e.isIntersecting ? jugar() : video.pause()), { threshold: 0 }).observe(video);
    } else jugar();
  });

  /* ---------- Animación (si GSAP no carga, todo se ve quieto y completo) ---------- */
  const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  if (!hasGSAP) { html.classList.remove('js'); return; }
  gsap.registerPlugin(ScrollTrigger);
  if (window.SplitText) gsap.registerPlugin(SplitText);
  ScrollTrigger.config({ ignoreMobileResize: true });

  // Movimiento de la marca: limpio y preciso
  const M = { ease: 'power3.out', easeIO: 'power3.inOut', dur: 0.85, stagger: 0.08, dist: 18, lerp: 0.1 };

  if (RM) { html.classList.remove('js'); return; }

  safe(() => {
    if (!window.Lenis) return;
    const lenis = new Lenis({ lerp: M.lerp, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    // enlaces internos con el mismo scroll suave
    $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (ev) => {
      const id = a.getAttribute('href'); const dest = id.length > 1 && $(id);
      if (!dest) return; ev.preventDefault(); lenis.scrollTo(dest, { offset: -72 });
      history.replaceState(null, '', id);
    }));
  });

  /* Firma de la portada: el nombre sube línea por línea sobre el aceite y el lema llega al botón */
  safe(() => {
    const P = $('[data-portada]');
    const lineas = $$('.marca .ln__in', P), lema = $$('[data-lema] .ln__in', P);
    const piezas = $$('[data-pieza]', P), indice = $$('[data-indice] a', P);
    gsap.set(lineas, { yPercent: 115 }); gsap.set(lema, { yPercent: 115 });
    gsap.set(piezas, { autoAlpha: 0, y: M.dist }); gsap.set(indice, { autoAlpha: 0, y: 8 });
    const correr = () => {
      const tl = gsap.timeline({ defaults: { ease: M.ease } })
        .to(lineas, { yPercent: 0, duration: 1, stagger: .1 }, 0)
        .to(lema, { yPercent: 0, duration: M.dur + .1, stagger: .08 }, .55)
        .to(piezas, { autoAlpha: 1, y: 0, duration: M.dur }, 1.0)
        .to(indice, { autoAlpha: 1, y: 0, duration: .5, stagger: .04 }, 1.15);
      P.addEventListener('pointerdown', () => tl.progress(1), { once: true }); // un toque la salta
    };
    // espera las letras, pero nunca más de 1.2 s
    Promise.race([d.fonts ? d.fonts.ready : Promise.resolve(), new Promise((r) => setTimeout(r, 1200))]).then(correr);
    // al bajar, el aceite se acerca despacio
    if (video) gsap.to(video, { scale: 1.14, yPercent: 6, ease: 'none', scrollTrigger: { trigger: P, start: 'top top', end: 'bottom top', scrub: true } });
  });

  /* Entradas suaves */
  safe(() => {
    $$('[data-reveal]').forEach((el) => gsap.to(el, { autoAlpha: 1, y: 0, duration: M.dur, ease: M.ease, scrollTrigger: { trigger: el, start: 'top 88%', once: true } }));
  });

  /* Títulos: suben por líneas (después de cargar las letras para medir bien) */
  safe(() => {
    if (!window.SplitText) return;
    const dividir = () => $$('[data-split]').forEach((el) => {
      const s = SplitText.create(el, { type: 'lines', mask: 'lines' });
      gsap.from(s.lines, { yPercent: 110, duration: M.dur + .15, ease: M.ease, stagger: .08, scrollTrigger: { trigger: el, start: 'top 86%', once: true } });
    });
    (d.fonts ? d.fonts.ready : Promise.resolve()).then(dividir);
  });

  /* Fotos: se abren como cortina desde abajo */
  safe(() => {
    $$('[data-revelar]').forEach((f) => {
      const img = $('img', f);
      gsap.timeline({ scrollTrigger: { trigger: f, start: 'top 82%', once: true } })
        .fromTo(f, { clipPath: 'inset(18% 0 0 0 round 28px)' }, { clipPath: 'inset(0% 0 0 0 round 28px)', duration: 1.2, ease: M.easeIO })
        .fromTo(img, { scale: 1.14 }, { scale: 1, duration: 1.6, ease: M.ease }, 0);
    });
  });

  /* Pasos del reporte: aparecen uno por uno */
  safe(() => {
    const pasos = $$('[data-pasos] .paso');
    gsap.from(pasos, { autoAlpha: 0, x: -14, duration: .7, ease: M.ease, stagger: .14, scrollTrigger: { trigger: '[data-pasos]', start: 'top 82%', once: true } });
  });

  /* Paquetes: cada punto incluido se marca; el Advanced se ilumina en dorado */
  safe(() => {
    $$('[data-incluye]').forEach((ul) => gsap.from($$('li', ul), { autoAlpha: 0, x: -10, duration: .55, ease: M.ease, stagger: .09, scrollTrigger: { trigger: ul, start: 'top 85%', once: true } }));
    const top = $('[data-plan-top]');
    if (top) gsap.fromTo(top, { boxShadow: '0 0 0 1.5px rgba(227,178,30,0), 0 30px 70px -36px rgba(154,122,14,0)' },
      { boxShadow: '0 0 0 1.5px rgba(227,178,30,1), 0 30px 70px -36px rgba(154,122,14,.55)', duration: 1.4, ease: M.ease, scrollTrigger: { trigger: top, start: 'top 75%', once: true } });
  });

  /* Análisis individuales: cada fila entra y su clave se pinta de aceite */
  safe(() => {
    $$('[data-item]').forEach((it) => gsap.from(it, { autoAlpha: 0, y: 16, duration: .7, ease: M.ease,
      scrollTrigger: { trigger: it, start: 'top 86%', once: true, onEnter: () => setTimeout(() => it.classList.add('is-in'), 350) } }));
  });

  /* Normas: suben de una en una */
  safe(() => {
    gsap.from($$('[data-normas] .norma'), { autoAlpha: 0, y: 14, duration: .6, ease: M.ease, stagger: .1, scrollTrigger: { trigger: '[data-normas]', start: 'top 85%', once: true } });
  });

  /* Cómo enviar: la línea de cada paso se dibuja con el scroll */
  safe(() => {
    $$('[data-envio] .envio__n').forEach((n) => gsap.fromTo(n, { '--linea': 0 }, { '--linea': 1, ease: 'none', scrollTrigger: { trigger: n, start: 'top 90%', end: 'top 55%', scrub: true } }));
  });

  window.addEventListener('load', () => ScrollTrigger.refresh());
});
