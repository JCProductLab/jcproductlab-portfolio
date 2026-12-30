# CHANGELOG

## 2026-12-30: Modal "El proceso" de AsDeporte ([PR #1](https://github.com/JCProductLab/jcproductlab-portfolio/pull/1))

**Qué cambió**
- Carrusel 3D con las cuatro fases (Discovery, Definition, Validation, Impact), con imagen de respaldo si no carga.
- El texto pasó a tarjetas: 4, 4, 4 y 2. Cada una tiene un resumen y "Leer completo", que abre el texto íntegro dentro del mismo modal.
- Las fases cambian con clic y sin avance automático. Esc regresa a las tarjetas; un segundo Esc cierra el modal.
- En escritorio, el título de este modal es más pequeño; hasta 860 px de alto se oculta la introducción.

**Dónde está**
- `caso-asdeporte.html`: resúmenes y textos completos. No se actualizan solos si cambia `assets/content/contenido_caso_estudio_AsDeporte.md`.
- `js/modal-proceso-tarjetas.js` y `css/modal-proceso-tarjetas.css`: tarjetas y lectura.
- `js/modal-proceso-carrusel.js` y `js/modal-proceso-carrusel-montaje.js`: carrusel.
- `js/modal-proceso.js`: usa el módulo de tarjetas solo si existe `data-tarjetas`. Gentera y ABC no lo tienen.
- Decisiones de diseño: `docs/superpowers/specs/2026-12-30-proceso-tarjetas-design.md`.

**Cómo regresar a la versión anterior**

    git checkout main
    git pull
    git revert -m 1 8864550
    git push

La etiqueta `antes-tarjetas-proceso` marca cómo estaba `main` antes de este cambio.
