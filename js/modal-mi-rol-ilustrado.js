'use strict';

// ============================================
// MÓDULO: Modal Mi Rol con ilustraciones animadas (solo AsDeporte)
// Copia independiente de initStepModal() (modal-proceso.js) más lo que
// necesitan las ilustraciones. Se duplicó a propósito para no tocar la
// lógica validada que comparten El Proceso, Qué Aprendí y los otros casos.
// Diferencias con el original:
// - El autoplay cuenta 5 segundos después de cada animación.
// - Al abrir, un mouse quieto no corta la entrada del dibujo.
// - Clic en la ilustración o barra espaciadora pausan (solo escritorio).
// Lo carga modal-rol-proceso.js cuando la imagen tiene data-ilustraciones.
// ============================================

import { initModalScrollHint } from './modal-scroll-hint.js';

const MQ_DESKTOP = '(min-width: 1200px) and (hover: hover) and (pointer: fine)';
const MQ_TABLET_LANDSCAPE = '(min-width: 900px) and (orientation: landscape)';

// loadVisual: función que devuelve una promesa con el creador de ilustraciones.
function initIllustratedModal(modal, triggerBtn, loadVisual) {
    const closeBtn = modal?.querySelector('.modal-rol-proceso__close');
    const overlay = modal?.querySelector('.modal-rol-proceso__overlay');
    const content = modal?.querySelector('.modal-rol-proceso__content');
    const steps = modal?.querySelectorAll('.modal-proceso__step');
    const description = modal?.querySelector('.modal-proceso__description');
    const detail = modal?.querySelector('.modal-proceso__detail');
    const scrollHintEl = modal?.querySelector('.modal-rol-proceso__scroll-hint');

    if (!modal || !triggerBtn || !closeBtn || !overlay || !content || !steps || !description) return;

    const isDesktop = window.matchMedia(MQ_DESKTOP).matches;
    const isTabletLandscape = window.matchMedia(MQ_TABLET_LANDSCAPE).matches;
    /* En tablet landscape el layout es 2 columnas: imagen a la izquierda
       (sin scroll, cabe entera) y descripción a la derecha con scroll
       interno. La pista de scroll y el reset de scrollTop deben
       apuntar a la columna que realmente scrollea (description), no
       al detail entero — si no, la pista queda fuera de lugar y el
       reset al cambiar de tab no funciona. */
    const scrollContainer = isTabletLandscape ? description : detail;
    const scrollHint = initModalScrollHint(scrollContainer, scrollHintEl);

    // Texto por paso: vive en el HTML (data-description de cada
    // .modal-proceso__step), no hardcodeado acá, porque este módulo se
    // carga vía main.js en todas las páginas de caso, no solo AsDeporte.
    const stepData = Array.from(steps).map(step => ({
        title: step.querySelector('.modal-proceso__title')?.textContent ?? '',
        text: step.dataset.description ?? ''
    }));

    let currentStep = 0;
    let autoPlayTimer = null;
    let fadeTimer = null;
    let isHovering = false;
    let isClosing = false;
    let visual = null;
    let visualReady = null;
    let isPaused = false;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    // Descarga las ilustraciones una sola vez. Si falla, el modal sigue
    // funcionando con el recuadro vacío y el autoplay normal.
    function prepareVisual() {
        if (!loadVisual) return Promise.resolve(null);
        if (!visualReady) {
            visualReady = loadVisual()
                .then(create => {
                    visual = create(modal.querySelector('.modal-proceso__image'), scheduleNext);
                    return visual;
                })
                .catch(() => null);
        }
        return visualReady;
    }

    // Con ilustraciones: 5 segundos quietos después de cada animación.
    function scheduleNext() {
        if (autoPlayTimer) clearTimeout(autoPlayTimer);
        autoPlayTimer = null;
        if (!isDesktop || isHovering || isPaused || isClosing || reducedMotion.matches) return;
        if (!modal.classList.contains('active')) return;
        autoPlayTimer = setTimeout(nextStep, 5000);
    }

    // Actualiza el paso activo con fade del texto
    function setActiveStep(index) {
        steps.forEach(step => step.classList.remove('modal-proceso__step--active'));
        steps[index].classList.add('modal-proceso__step--active');

        description.classList.add('modal-proceso__description--fading');

        if (fadeTimer) clearTimeout(fadeTimer);
        fadeTimer = setTimeout(() => {
            description.innerHTML = stepData[index].text.replace(/\n\n/g, '<br><br>');
            description.classList.remove('modal-proceso__description--fading');
            // El párrafo cambia de largo entre tabs — hay que revisar de
            // nuevo si el contenido desborda (mobile) recién acá, cuando
            // el texto nuevo ya está en el DOM.
            if (scrollContainer) scrollContainer.scrollTop = 0;
            scrollHint.update();
        }, 400);

        currentStep = index;
        visual?.go(index);
    }

    // Avanza al siguiente paso (loop infinito)
    function nextStep() {
        if (isHovering) return;
        const next = (currentStep + 1) % stepData.length;
        setActiveStep(next);
    }

    // Inicia el autoplay cada 5 segundos
    function startAutoPlay() {
        if (visual) {
            scheduleNext();
            return;
        }
        if (autoPlayTimer) clearInterval(autoPlayTimer);
        autoPlayTimer = setInterval(nextStep, 5000);
    }

    // Detiene el autoplay y limpia timers pendientes
    function stopAutoPlay() {
        if (autoPlayTimer) {
            clearInterval(autoPlayTimer);
            autoPlayTimer = null;
        }
        if (fadeTimer) {
            clearTimeout(fadeTimer);
            fadeTimer = null;
        }
    }

    // Abre el modal
    function openModal() {
        stopAutoPlay();
        gsap.killTweensOf(content);

        // Solo bloquear si el modal está abierto o abriendo;
        // permitir reopen durante el slide-out.
        if (modal.classList.contains('active') && !isClosing) return;
        isClosing = false;

        currentStep = 0;
        isHovering = false;
        isPaused = false;
        description.innerHTML = stepData[0].text.replace(/\n\n/g, '<br><br>');
        description.classList.remove('modal-proceso__description--fading');
        steps.forEach(step => step.classList.remove('modal-proceso__step--active'));
        steps[0].classList.add('modal-proceso__step--active');

        modal.classList.add('active');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';

        if (scrollContainer) scrollContainer.scrollTop = 0;
        scrollHint.update();

        // El dibujo empieza cuando el panel ya casi terminó de entrar.
        const openedAt = performance.now();
        const visualLoad = prepareVisual().then(v => {
            if (!v || isClosing || !modal.classList.contains('active')) return;
            v.open(Math.max(0, 0.6 - (performance.now() - openedAt) / 1000));
            // Por si cambiaron de paso mientras se descargaba el módulo.
            if (currentStep !== 0) v.go(currentStep);
            scrollHint.update();
        });

        gsap.fromTo(content,
            { x: '100%' },
            {
                x: 0,
                duration: 0.6,
                ease: 'power2.out',
                onComplete: () => {
                    // Sin autoplay en mobile/tablet — ver comentario del
                    // módulo arriba.
                    // Con ilustraciones, el autoplay lo programa cada
                    // animación al terminar (scheduleNext).
                    visualLoad.then(() => {
                        if (isDesktop && !visual && !isClosing && modal.classList.contains('active')) startAutoPlay();
                    });
                }
            }
        );
    }

    // Cierra el modal
    function closeModal() {
        if (!modal.classList.contains('active') || isClosing) return;

        stopAutoPlay();
        isHovering = false;
        isClosing = true;

        gsap.killTweensOf(content);

        gsap.to(content, {
            x: '100%',
            duration: 0.6,
            ease: 'power2.in',
            onComplete: () => {
                isClosing = false;
                visual?.stop();
                modal.classList.remove('active');
                modal.setAttribute('aria-hidden', 'true');
                document.body.style.overflow = 'auto';
            }
        });
    }

    // Desktop: hover en pasos pausa el autoplay y muestra ese paso.
    // Mobile/tablet: sin hover ni autoplay — tap directo para cambiar.
    steps.forEach((step, index) => {
        if (!isDesktop) {
            step.addEventListener('click', () => {
                setActiveStep(index);
                // La tab tocada puede estar parcialmente cortada (fila con
                // scroll horizontal, ver modal-rol-proceso.css) — la trae
                // a la vista con el mínimo scroll necesario, sea que se
                // corte por la izquierda (tab 1) o por la derecha (tab 3).
                step.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
            });
            return;
        }

        const enterStep = () => {
            isHovering = true;
            stopAutoPlay();
            setActiveStep(index);
        };

        step.addEventListener('mouseenter', () => {
            // Al abrir, el panel pasa por debajo del mouse: ese "hover" no
            // es intencional y no debe cortar la entrada de la ilustración.
            if (visual?.isOpening()) return;
            enterStep();
        });

        // Si el usuario sí mueve el mouse sobre un paso, se respeta.
        step.addEventListener('mousemove', (e) => {
            if (!visual || isHovering || gsap.isTweening(content)) return;
            if (Math.abs(e.movementX) + Math.abs(e.movementY) > 2) enterStep();
        });

        step.addEventListener('mouseleave', () => {
            if (!isHovering) return;
            isHovering = false;
            startAutoPlay();
        });
    });

    // Pausa voluntaria (WCAG 2.2.2): clic en la ilustración o barra espaciadora.
    if (loadVisual && isDesktop) {
        const togglePause = () => {
            if (!visual) return;
            isPaused = !isPaused;
            // Solo el autoplay: cortar también el fade dejaría el texto oculto.
            if (isPaused) clearTimeout(autoPlayTimer);
            else scheduleNext();
        };
        modal.querySelector('.modal-proceso__image')?.addEventListener('click', togglePause);
        document.addEventListener('keydown', (e) => {
            if (e.key !== ' ' || !modal.classList.contains('active') || e.target.closest?.('button, a')) return;
            e.preventDefault();
            togglePause();
        });
    }

    // Adelanta la descarga cuando es probable que abran el modal.
    if (loadVisual) triggerBtn.addEventListener('pointerenter', prepareVisual, { once: true });

    // Event listeners
    triggerBtn.addEventListener('click', openModal);
    closeBtn.addEventListener('click', closeModal);
    overlay.addEventListener('click', closeModal);

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeModal();
        }
    });
}

export function initModalMiRolIlustrado(modal) {
    // Mismo botón que initModalMiRol() en modal-proceso.js.
    const triggerBtn = document.querySelectorAll('.cs-contexto__actions .btn--secondary')[0];
    initIllustratedModal(modal, triggerBtn, () =>
        import('./modal-mi-rol-ilustraciones.js').then(m => m.createRolIllustrations)
    );
}
