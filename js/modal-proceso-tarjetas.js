'use strict';

// ============================================
// MÓDULO: Modal El Proceso con tarjetas (solo AsDeporte)
// Copia independiente de initStepModal() (modal-proceso.js), igual que
// modal-mi-rol-ilustrado.js, para no tocar la lógica que comparten Qué
// Aprendí y los otros casos. Diferencias con el original:
// - Cada fase muestra tarjetas; "Leer completo" las cambia por el texto.
// - Sin autoplay y con clic en vez de hover: aquí hay que poder leer.
// - Esc regresa a las tarjetas; un segundo Esc cierra el modal.
// Todo el contenido vive en el HTML. Lo carga modal-proceso.js cuando la
// descripción tiene data-tarjetas.
// ============================================

import { initModalScrollHint } from './modal-scroll-hint.js';

const MQ_DESKTOP = '(min-width: 1200px) and (hover: hover) and (pointer: fine)';
const MQ_TABLET_LANDSCAPE = '(min-width: 900px) and (orientation: landscape)';
const FADE_MS = 200; // igual que la transición en modal-proceso-tarjetas.css

export function initModalProcesoTarjetas(modal, triggerBtn) {
    const closeBtn = modal.querySelector('.modal-rol-proceso__close');
    const overlay = modal.querySelector('.modal-rol-proceso__overlay');
    const content = modal.querySelector('.modal-rol-proceso__content');
    const steps = [...modal.querySelectorAll('.modal-proceso__step')];
    const detail = modal.querySelector('.modal-proceso__detail');
    const description = modal.querySelector('.modal-proceso__description');
    const fases = [...modal.querySelectorAll('.proceso-fase')];
    const lecturas = [...modal.querySelectorAll('.proceso-lectura')];
    if (!triggerBtn || !closeBtn || !overlay || !content || !detail) return;

    const isDesktop = window.matchMedia(MQ_DESKTOP).matches;
    const isTabletLandscape = window.matchMedia(MQ_TABLET_LANDSCAPE).matches;
    // En tablet landscape scrollea el texto; en lo demás, toda la columna.
    const scrollContainer = !isDesktop && isTabletLandscape ? description : detail;
    const scrollHint = initModalScrollHint(scrollContainer, modal.querySelector('.modal-rol-proceso__scroll-hint'));
    const menosMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');

    let lecturaAbierta = null;
    let fadeTimer = null;
    let isClosing = false;

    // ---- Qué se ve en la columna derecha ----

    function mostrar(elemento) {
        [...fases, ...lecturas].forEach(el => { el.hidden = el !== elemento; });
        lecturaAbierta = lecturas.includes(elemento) ? elemento : null;
        detail.classList.toggle('modal-proceso__detail--leyendo', !!lecturaAbierta);
    }

    // Cambia el contenido con un fade corto. Un solo timer: si llega otro
    // cambio a la mitad, gana el último.
    function cambiar(elemento, despues) {
        clearTimeout(fadeTimer);
        description.classList.add('modal-proceso__description--fading');
        fadeTimer = setTimeout(() => {
            mostrar(elemento);
            scrollContainer.scrollTop = 0;
            despues?.();
            description.classList.remove('modal-proceso__description--fading');
            scrollHint.update();
        }, FADE_MS);
    }

    function marcarPaso(index) {
        steps.forEach((step, i) => {
            step.classList.toggle('modal-proceso__step--active', i === index);
            step.setAttribute('aria-pressed', String(i === index));
        });
    }

    function irAFase(index, despues) {
        marcarPaso(index);
        cambiar(fases[index], () => {
            const pista = fases[index].querySelector('.proceso-fase__pista');
            pista.scrollLeft = 0;
            actualizarFlechas(fases[index]);
            despues?.();
        });
    }

    // alInicio: al pasar de un texto al siguiente, deja el texto nuevo
    // arriba en vez de regresar hasta el carrusel.
    function abrirLectura(lectura, { alInicio = false } = {}) {
        cambiar(lectura, () => {
            if (alInicio) {
                scrollContainer.scrollTop = lectura.getBoundingClientRect().top
                    - scrollContainer.getBoundingClientRect().top;
            }
            lectura.querySelector('.proceso-lectura__titulo').focus({ preventScroll: true });
        });
    }

    // Regresa a la misma tarjeta desde la que se abrió (o a la del último
    // texto leído, si se avanzó con "Siguiente").
    function volver() {
        const boton = modal.querySelector(`.proceso-tarjeta__leer[aria-controls="${lecturaAbierta.id}"]`);
        const fase = boton.closest('.proceso-fase');
        cambiar(fase, () => {
            const tarjeta = boton.closest('.proceso-tarjeta');
            const pista = fase.querySelector('.proceso-fase__pista');
            pista.scrollTo({ left: tarjeta.offsetLeft - pista.offsetLeft, behavior: 'instant' });
            // Apiladas (mobile/tablet): deja la tarjeta arriba. Se calcula a mano
            // porque scrollIntoView también movería el panel.
            if (!isDesktop) {
                scrollContainer.scrollTop = tarjeta.getBoundingClientRect().top
                    - scrollContainer.getBoundingClientRect().top;
            }
            actualizarFlechas(fase);
            boton.focus({ preventScroll: true });
        });
    }

    // ---- Fila de tarjetas: flechas y arrastre (solo escritorio) ----

    function actualizarFlechas(fase) {
        const pista = fase.querySelector('.proceso-fase__pista');
        const [anterior, siguiente] = fase.querySelectorAll('.proceso-fase__flecha');
        const final = pista.scrollWidth - pista.clientWidth;
        anterior.disabled = pista.scrollLeft <= 2;
        siguiente.disabled = pista.scrollLeft >= final - 2;
        anterior.parentElement.hidden = final <= 2;
    }

    fases.forEach(fase => {
        const pista = fase.querySelector('.proceso-fase__pista');
        const tarjeta = pista.querySelector('.proceso-tarjeta');

        fase.querySelectorAll('.proceso-fase__flecha').forEach((flecha, i) => {
            flecha.addEventListener('click', () => {
                const paso = tarjeta.offsetWidth + parseFloat(getComputedStyle(pista).columnGap || 0);
                pista.scrollBy({
                    left: i === 0 ? -paso : paso,
                    behavior: menosMovimiento.matches ? 'instant' : 'smooth'
                });
            });
        });
        pista.addEventListener('scroll', () => actualizarFlechas(fase), { passive: true });

        if (!isDesktop) return;
        let inicio = null;
        let arrastro = false;
        pista.addEventListener('pointerdown', (e) => {
            arrastro = false;
            if (e.pointerType === 'mouse' && e.button === 0) inicio = { x: e.clientX, left: pista.scrollLeft };
        });
        window.addEventListener('pointermove', (e) => {
            if (!inicio) return;
            const dx = e.clientX - inicio.x;
            // Menos de 6 px sigue siendo un clic.
            if (!arrastro && Math.abs(dx) < 6) return;
            arrastro = true;
            pista.classList.add('proceso-fase__pista--arrastrando');
            pista.scrollLeft = inicio.left - dx;
        });
        const soltar = () => {
            inicio = null;
            pista.classList.remove('proceso-fase__pista--arrastrando');
        };
        window.addEventListener('pointerup', soltar);
        window.addEventListener('pointercancel', soltar);
        // Soltar sobre "Leer completo" después de arrastrar no lo abre.
        pista.addEventListener('click', (e) => {
            if (!arrastro) return;
            arrastro = false;
            e.preventDefault();
            e.stopPropagation();
        }, true);
    });

    if (isDesktop) {
        window.addEventListener('resize', () => {
            const visible = fases.find(fase => !fase.hidden);
            if (visible) actualizarFlechas(visible);
        });
    }

    // ---- Clics ----

    description.addEventListener('click', (e) => {
        const boton = e.target.closest('button');
        if (!boton) return;
        if (boton.matches('.proceso-tarjeta__leer')) {
            abrirLectura(document.getElementById(boton.getAttribute('aria-controls')));
        } else if (boton.matches('.proceso-lectura__volver')) {
            volver();
        } else if (boton.dataset.lectura) {
            abrirLectura(document.getElementById(boton.dataset.lectura), { alInicio: true });
        } else if (boton.dataset.fase) {
            const index = Number(boton.dataset.fase);
            irAFase(index, () => steps[index].focus({ preventScroll: true }));
        }
    });

    // En la lectura, la barra espaciadora baja el texto: no debe llegar al
    // atajo que pausa el carrusel.
    description.addEventListener('keydown', (e) => {
        if (e.key === ' ' && lecturaAbierta) e.stopPropagation();
    });

    steps.forEach((step, index) => {
        const elegir = () => {
            irAFase(index);
            // En mobile la tab puede estar cortada: la trae a la vista.
            if (!isDesktop) step.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
        };
        step.addEventListener('click', elegir);
        step.addEventListener('keydown', (e) => {
            if (e.key !== 'Enter' && e.key !== ' ') return;
            e.preventDefault();
            e.stopPropagation();
            elegir();
        });
    });

    // ---- Abrir y cerrar: igual que modal-proceso.js ----

    function openModal() {
        gsap.killTweensOf(content);
        if (modal.classList.contains('active') && !isClosing) return;
        isClosing = false;

        clearTimeout(fadeTimer);
        description.classList.remove('modal-proceso__description--fading');
        marcarPaso(0);
        mostrar(fases[0]);

        modal.classList.add('active');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';

        fases[0].querySelector('.proceso-fase__pista').scrollLeft = 0;
        actualizarFlechas(fases[0]);
        scrollContainer.scrollTop = 0;
        scrollHint.update();

        gsap.fromTo(content, { x: '100%' }, { x: 0, duration: 0.6, ease: 'power2.out' });
    }

    function closeModal() {
        if (!modal.classList.contains('active') || isClosing) return;
        isClosing = true;
        gsap.killTweensOf(content);
        gsap.to(content, {
            x: '100%',
            duration: 0.6,
            ease: 'power2.in',
            onComplete: () => {
                isClosing = false;
                modal.classList.remove('active');
                modal.setAttribute('aria-hidden', 'true');
                document.body.style.overflow = 'auto';
            }
        });
    }

    triggerBtn.addEventListener('click', openModal);
    closeBtn.addEventListener('click', closeModal);
    overlay.addEventListener('click', closeModal);
    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape' || !modal.classList.contains('active')) return;
        if (lecturaAbierta) volver();
        else closeModal();
    });
}
