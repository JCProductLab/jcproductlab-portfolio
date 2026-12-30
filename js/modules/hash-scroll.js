'use strict';

// ============================================
// MÓDULO: Llegar a una sección desde otra página
// Al entrar con un enlace como ./#hablemos, ScrollTrigger mide la página al
// cargar y deja el scroll en 0, así que el salto del navegador se pierde.
// Este módulo lo repite cuando las medidas ya están listas. Sin "#seccion"
// en la dirección no hace nada, y si el usuario ya empezó a moverse, tampoco.
// ============================================

export function initHashScroll() {
    let id = '';
    try {
        id = decodeURIComponent(window.location.hash.slice(1));
    } catch {
        return;
    }
    const target = id && document.getElementById(id);
    if (!target) return;

    const USER_EVENTS = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
    let userMoved = false;
    const onUser = () => { userMoved = true; };
    USER_EVENTS.forEach(type => window.addEventListener(type, onUser, { once: true, passive: true }));

    const go = () => {
        if (userMoved) return;
        const offset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
        const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - offset);
        if (Math.abs(window.scrollY - top) > 2) {
            window.scrollTo({ top, left: 0, behavior: 'instant' });
        }
    };

    // El segundo intento corrige si algo cambió de alto justo después.
    setTimeout(go, 100);
    setTimeout(() => {
        go();
        USER_EVENTS.forEach(type => window.removeEventListener(type, onUser));
    }, 700);
}
