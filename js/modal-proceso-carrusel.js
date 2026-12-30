'use strict';

// ============================================
// MÓDULO: Carrusel 3D del modal El Proceso (solo AsDeporte)
// Ocho tarjetas curvas en un cilindro que gira solo, dos por fase: el
// principio y el dato que lo prueba. Las tarjetas se dibujan en un canvas
// 2D y Three.js las curva; solo los iconos son imágenes.
// No conoce el modal: ofrece iniciar(), detener() y alternarPausa().
// Lo descarga y lo controla modal-proceso-carrusel-montaje.js.
// ============================================

import * as THREE from './vendor/three-0.188.0-minimo.js';

// Rutas relativas a este archivo: funcionan igual en local y en GitHub Pages.
const RUTA_ICONOS = new URL('../assets/images/cases/carrusel-proceso/', import.meta.url).href;
const RUTA_FUENTES = new URL('../assets/fonts/', import.meta.url).href;

// Valores de diseño aprobados.
const VALORES = {
    alto: 300,        // alto de la tarjeta (el ancho es siempre 532)
    texto: 26,        // texto pequeño
    icono: 1,         // escala del icono respecto al diseño de Figma
    vuelta: 28,       // segundos por vuelta
    inclinacion: 13,  // grados hacia la cámara
    ladeo: 11.5       // grados de lado
};

// Contenido: es lo único que cambia entre un caso y otro.
const FASES = [
    { nombre: 'Discovery', principio: ['Evidencia', 'antes que', 'opinión.'], icono: 'lupa',
        dato: '42', texto: ['de 100 en', 'usabilidad, con', 'hasta 4.8 estrellas', 'en tiendas.'] },
    { nombre: 'Definition', principio: ['Definir', 'antes que', 'rehacer.'], icono: 'lapiz',
        dato: '10', texto: ['minutos para', 'corregir lo que', 'en código habría', 'tomado dos', 'semanas.'] },
    { nombre: 'Validation', principio: ['Comprobar', 'antes que', 'suponer.'], icono: 'celular',
        dato: '90', texto: ['de 100 en', 'usabilidad con el', 'nuevo diseño,', 'contra 42 de la', 'app anterior.'] },
    { nombre: 'Impact', principio: ['Medir', 'antes que', 'celebrar.'], icono: 'trofeo',
        dato: '11.5%', texto: ['de conversión,', 'contra una', 'meta de 9.2%.'] }
];

// Posición de cada icono, tomada de Figma. m = matriz, lado = tamaño, caja = recorte del PNG original.
const ICONOS = {
    lupa:    { m: [1, 0, 0, 1, 168, -40], lado: 436, caja: [0.2945, 0.1545, 0.9145, 0.8655] },
    lapiz:   { m: [-0.925, -0.38, -0.38, 0.925, 636.5, 81], lado: 325.3, caja: [0.1609, 0.1445, 0.8436, 0.8573] },
    celular: { m: [1, 0, 0, 1, 215, 7], lado: 362, caja: [0.2582, 0.0991, 0.7418, 0.9182] },
    trofeo:  { m: [1, 0, 0, 1, 233.6, 23], lado: 325.3, caja: [0.1818, 0.1, 0.8091, 0.9164] }
};

const ANCHO = 532, RADIO = 22, ESCALA = 2;
const ANGULO_INICIAL = 0.04; // Discovery al frente, igual que respaldo.webp
const FUENTE = 'Sora Carrusel'; // copia propia: no cambia la tipografía del sitio
const NEGRO = '#0D0D0D', GRIS = '#666666', VERDE = '#00D46E';
const rad = THREE.MathUtils.degToRad;

function escribir(x, texto, px, py, tam, peso, color, espacio, alinear = 'left') {
    x.font = `${peso} ${tam}px "${FUENTE}", Sora, sans-serif`;
    x.letterSpacing = `${espacio}px`;
    x.fillStyle = color;
    x.textAlign = alinear;
    x.textBaseline = 'alphabetic';
    x.fillText(texto, px, py);
}

function tarjeta(lienzo, alto, dibujar) {
    lienzo.width = ANCHO * ESCALA;
    lienzo.height = alto * ESCALA;
    const x = lienzo.getContext('2d');
    x.scale(ESCALA, ESCALA);
    x.beginPath();
    x.roundRect(0, 0, ANCHO, alto, RADIO);
    x.clip();
    x.fillStyle = '#FFFFFF';
    x.fillRect(0, 0, ANCHO, alto);
    dibujar(x);
}

function dibujarPrincipio(lienzo, fase, img, v) {
    tarjeta(lienzo, v.alto, x => {
        const ic = ICONOS[fase.icono], [l, t, r, b] = ic.caja;
        x.save();
        x.translate(ANCHO, 0); x.scale(v.icono, v.icono); x.translate(-ANCHO, 0); // crece desde arriba a la derecha
        x.transform(...ic.m);
        x.imageSmoothingQuality = 'high';
        x.drawImage(img, l * ic.lado, t * ic.lado, (r - l) * ic.lado, (b - t) * ic.lado);
        x.restore();
        escribir(x, fase.nombre, 48, 86, 40, 600, NEGRO, -1.8);
        const paso = v.texto * 1.27, base = v.alto - 54 - paso * (fase.principio.length - 1);
        fase.principio.forEach((linea, i) => escribir(x, linea, 88, base + paso * i, v.texto, 600, GRIS, -0.02 * v.texto));
        const cy = base - v.texto * 0.35;
        x.fillStyle = NEGRO;
        x.beginPath(); x.arc(64, cy, 16, 0, Math.PI * 2); x.fill();
        x.strokeStyle = '#FFFFFF'; x.lineWidth = 3; x.lineCap = x.lineJoin = 'round';
        x.beginPath(); x.moveTo(61.3, cy - 5.3); x.lineTo(66.6, cy); x.lineTo(61.3, cy + 5.3); x.stroke();
    });
}

function dibujarDato(lienzo, fase, v) {
    tarjeta(lienzo, v.alto, x => {
        x.save();
        x.translate(24, 25);
        x.fillStyle = VERDE;
        x.fill(new Path2D(`M36.3 55.8H231.3C246.7 55.8 259.6 50.8 269.4 41.3L301.5 12.5C310.9 4.1 322.4 0 335.7 0H447.8C467.8 0 484 15.7 484 35V${v.alto}H0V91C0 71.5 16.2 55.8 36.3 55.8Z`));
        x.restore();
        const largo = fase.dato.length > 2, centro = 81 + (v.alto - 81) / 2;
        escribir(x, fase.dato, (largo ? 148 : 127.5), centro + 29, 80, 800, NEGRO, -4, 'center');
        const paso = v.texto * 1.2, n = fase.texto.length;
        fase.texto.forEach((linea, i) => escribir(x, linea, largo ? 266 : 229,
            centro + v.texto * 0.35 + paso * (i - (n - 1) / 2), v.texto, 400, NEGRO, -0.02 * v.texto));
    });
}

function cargarIcono(nombre) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error(`No cargó el icono ${nombre}`));
        img.src = `${RUTA_ICONOS}${nombre}.webp`;
    });
}

async function cargarFuente(peso) {
    const fuente = new FontFace(FUENTE, `url("${RUTA_FUENTES}sora-latin-${peso}.woff2")`, { weight: String(peso) });
    document.fonts.add(await fuente.load());
}

// Tipografía e iconos: tienen que estar listos antes de dibujar.
export async function descargarRecursos() {
    const [iconos] = await Promise.all([
        Promise.all(FASES.map(fase => cargarIcono(fase.icono))),
        ...[400, 600, 800].map(cargarFuente)
    ]);
    return iconos;
}

// Monta el carrusel detenido dentro de contenedor. Lanza un error si no hay WebGL.
export function crearCarrusel(contenedor, iconos) {
    const v = VALORES;
    const render = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    render.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const lienzo = render.domElement;
    lienzo.className = 'carrusel-proceso__lienzo';
    lienzo.setAttribute('role', 'img');
    lienzo.setAttribute('aria-label', FASES
        .map(f => `${f.nombre}: ${f.principio.join(' ')} ${f.dato} ${f.texto.join(' ')}`).join(' '));
    contenedor.append(lienzo);

    // ---- Escena ----
    const escena = new THREE.Scene();
    const camara = new THREE.PerspectiveCamera(35.5, 1, 0.1, 100);
    camara.position.z = 4.6;
    const eje = new THREE.Group();
    const anillo = new THREE.Group();
    eje.position.y = -0.3;
    eje.rotation.z = rad(v.ladeo);
    eje.add(anillo);
    escena.add(eje);

    const radio = 2.05;
    const arco = Math.PI / 4 - 0.045;
    const geometria = new THREE.CylinderGeometry(radio, radio, radio * arco * v.alto / ANCHO, 48, 1, true, -arco / 2, arco);

    FASES.flatMap((fase, i) => [
        dibujo => dibujarPrincipio(dibujo, fase, iconos[i], v),
        dibujo => dibujarDato(dibujo, fase, v)
    ]).forEach((dibujar, i) => {
        const dibujo = document.createElement('canvas');
        dibujar(dibujo);
        const map = new THREE.CanvasTexture(dibujo);
        map.colorSpace = THREE.SRGBColorSpace;
        map.anisotropy = render.capabilities.getMaxAnisotropy();
        // El reverso va oscurecido y se pinta primero.
        const caras = [
            new THREE.Mesh(geometria, new THREE.MeshBasicMaterial({ map, transparent: true, side: THREE.BackSide, color: '#4a4f4c' })),
            new THREE.Mesh(geometria, new THREE.MeshBasicMaterial({ map, transparent: true }))
        ];
        caras.forEach((cara, orden) => {
            cara.renderOrder = orden;
            cara.rotation.y = i * Math.PI / 4;
            anillo.add(cara);
        });
    });

    // ---- Giro ----
    const menosMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');
    let angulo = ANGULO_INICIAL;
    let antes = 0;
    let iniciado = false;   // el modal está abierto
    let visible = true;     // el recuadro está en pantalla
    let cursorEncima = false;
    let enPausa = false;    // pausa voluntaria: toque o barra espaciadora

    function pintar() {
        anillo.rotation.set(-rad(v.inclinacion), angulo, 0);
        render.render(escena, camara);
    }

    function cuadro(ahora) {
        const segundos = Math.min((ahora - antes) / 1000, 0.1);
        antes = ahora;
        if (cursorEncima || enPausa) return;
        angulo -= segundos * Math.PI * 2 / v.vuelta;
        pintar();
    }

    // El ciclo de dibujo solo existe mientras hace falta.
    function actualizar() {
        const activo = iniciado && visible && !document.hidden && !menosMovimiento.matches;
        antes = performance.now();
        render.setAnimationLoop(activo ? cuadro : null);
        if (iniciado) pintar();
    }

    // El diseño está hecho para 240 px de alto. Crece si el recuadro es más
    // grande (tablet), pero en celular no se encoge: se recortan los costados
    // para que el texto siga siendo legible.
    function medir() {
        const ancho = contenedor.clientWidth;
        const alto = contenedor.clientHeight;
        if (!ancho || !alto) return;
        const escala = Math.min(Math.max(1, Math.min(alto / 240, ancho / 425)), alto / 200);
        render.setSize(ancho, alto, false);
        camara.aspect = ancho / alto;
        camara.zoom = escala * 240 / alto;
        camara.updateProjectionMatrix();
        if (iniciado) pintar();
    }

    new ResizeObserver(medir).observe(contenedor);
    new IntersectionObserver(([entrada]) => {
        visible = entrada.isIntersecting;
        actualizar();
    }).observe(contenedor);
    document.addEventListener('visibilitychange', actualizar);
    menosMovimiento.addEventListener('change', actualizar);

    // Solo cuenta si el mouse se mueve: al abrir, el panel pasa por debajo de
    // un mouse quieto y eso no debe detener el giro.
    contenedor.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'mouse' && (e.movementX || e.movementY)) cursorEncima = true;
    });
    contenedor.addEventListener('pointerleave', () => { cursorEncima = false; });
    // Toque para pausar. El tipo se guarda en pointerdown porque Safari no
    // siempre lo informa en el click.
    let tipoPuntero = 'mouse';
    contenedor.addEventListener('pointerdown', (e) => { tipoPuntero = e.pointerType; });
    contenedor.addEventListener('click', () => {
        if (tipoPuntero !== 'mouse') enPausa = !enPausa;
    });

    return {
        lienzo,
        iniciar() {
            angulo = ANGULO_INICIAL;
            cursorEncima = false;
            enPausa = false;
            iniciado = true;
            medir();
            actualizar();
        },
        detener() {
            iniciado = false;
            actualizar();
        },
        alternarPausa() {
            enPausa = !enPausa;
        }
    };
}
