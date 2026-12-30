'use strict';

// ============================================
// MÓDULO: Montaje del carrusel 3D en el modal El Proceso
// Conecta el carrusel con el modal sin tocar modal-proceso.js: observa la
// clase "active" de #modalProceso. Al abrir, descarga e inicia; al cerrar,
// detiene. Si la imagen del modal no tiene data-carrusel (Gentera, ABC,
// inicio), no hace nada.
// ============================================

// Lo que tarda en entrar el panel (ver openModal en modal-proceso.js).
const ENTRADA_MS = 600;

export function initCarruselProceso() {
    const modal = document.getElementById('modalProceso');
    const contenedor = modal?.querySelector('.modal-proceso__image[data-carrusel]');
    if (!contenedor) return;

    let descarga = null;
    let carrusel = null;
    let apertura = 0;
    const estaAbierto = () => modal.classList.contains('active');

    // Descarga el módulo, los iconos y la tipografía una sola vez.
    function descargar() {
        descarga ??= import('./modal-proceso-carrusel.js')
            .then(async modulo => ({ modulo, iconos: await modulo.descargarRecursos() }));
        return descarga;
    }

    // Imagen fija: se ve mientras carga el 3D y se queda si falla.
    function ponerRespaldo() {
        if (contenedor.querySelector('.carrusel-proceso__respaldo')) return;
        const img = document.createElement('img');
        img.className = 'carrusel-proceso__respaldo';
        img.src = new URL('../assets/images/cases/carrusel-proceso/respaldo.webp', import.meta.url).href;
        img.alt = 'Anillo de tarjetas con las fases Discovery, Definition, Validation e Impact.';
        contenedor.prepend(img);
    }

    async function abrir() {
        const estaApertura = ++apertura;
        ponerRespaldo();
        try {
            // Espera a que el panel termine de entrar para no trabarlo.
            const [{ modulo, iconos }] = await Promise.all([
                descargar(),
                new Promise(resolve => { setTimeout(resolve, ENTRADA_MS); })
            ]);
            if (estaApertura !== apertura || !estaAbierto()) return;
            carrusel ??= crear(modulo, iconos);
            carrusel.iniciar();
            contenedor.classList.add('carrusel-proceso--listo');
        } catch {
            // Se queda el respaldo. La próxima vez que abran, se intenta de nuevo.
            descarga = null;
        }
    }

    function crear(modulo, iconos) {
        const nuevo = modulo.crearCarrusel(contenedor, iconos);
        // Si el navegador retira el contexto WebGL, vuelve el respaldo.
        nuevo.lienzo.addEventListener('webglcontextlost', () => {
            contenedor.classList.remove('carrusel-proceso--listo');
        });
        nuevo.lienzo.addEventListener('webglcontextrestored', () => {
            contenedor.classList.add('carrusel-proceso--listo');
        });
        return nuevo;
    }

    let estabaAbierto = false;
    new MutationObserver(() => {
        const abierto = estaAbierto();
        if (abierto === estabaAbierto) return;
        estabaAbierto = abierto;
        if (abierto) abrir();
        else carrusel?.detener();
    }).observe(modal, { attributes: true, attributeFilter: ['class'] });

    // Adelanta la descarga cuando es probable que abran el modal.
    // Mismo botón que initModalProceso() en modal-proceso.js.
    const botones = document.querySelectorAll('.cs-contexto__actions .btn--secondary');
    botones[botones.length - 1]?.addEventListener('pointerenter', () => {
        descargar().catch(() => { descarga = null; });
    }, { once: true });

    // Pausa con la barra espaciadora (WCAG 2.2.2), solo con este modal abierto.
    document.addEventListener('keydown', (e) => {
        if (e.key !== ' ' || !carrusel || !estaAbierto() || e.target.closest?.('button, a')) return;
        e.preventDefault();
        if (!e.repeat) carrusel.alternarPausa();
    });
}
