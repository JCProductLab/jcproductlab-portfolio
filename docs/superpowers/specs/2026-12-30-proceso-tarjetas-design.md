# Modal "El proceso" con tarjetas (AsDeporte): Design Spec

Fecha: 2026-12-30
Branch: `feature/carrusel-el-proceso`
Referencia visual: sección "Explore our benefits" de https://microsoft.ai/careers/

## Objetivo

Mostrar el contenido real de `assets/content/contenido_caso_estudio_AsDeporte.md` (4 fases, 14 apartados de 138 a 539 palabras), que no cabía en el diseño anterior. El carrusel 3D no cambia.

## Enfoques

1. **Resumen en tarjeta y texto completo aparte (elegido):** se lee rápido y no pierde el detalle.
2. Texto completo con scroll dentro de cada tarjeta: bloques densos, lejos de la referencia.
3. Solo el resumen: se pierde el detalle.

El texto completo reemplaza a las tarjetas dentro del mismo modal. Se descartaron un segundo modal (dos X, tapa la fase) y expandir la tarjeta (columna angosta y muy larga).

## Comportamiento

- Cada fase muestra sus tarjetas (4, 4, 4 y 2). En escritorio van en fila, con flechas y arrastre; en móvil, apiladas; en tablet vertical, en dos columnas.
- "Leer completo" abre el texto. "Volver" queda fijo y regresa a la misma tarjeta. "Siguiente" lleva al próximo texto y, en el último, a la fase siguiente.
- Esc regresa a las tarjetas; un segundo Esc cierra el modal.
- Sin autoplay, y las fases cambian con clic en vez de hover, para poder leer.
- En pantallas de escritorio de hasta 860 px de alto se oculta la introducción y se compactan las tarjetas.

## Archivos

- `caso-asdeporte.html`: contenido del modal. Resúmenes y textos viven aquí; si cambia el `.md`, hay que actualizarlos a mano.
- `js/modal-proceso-tarjetas.js`: lógica, independiente de `initStepModal()`.
- `css/modal-proceso-tarjetas.css`: estilos, limitados a `#modalProceso` y `.proceso-*`.
- `js/modal-proceso.js`: solo elige el módulo nuevo si existe `data-tarjetas`. Gentera y ABC siguen igual.
