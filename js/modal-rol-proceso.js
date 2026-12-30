'use strict';

// ============================================
// MÓDULO: Modal Mi Rol (wrapper de compat)
// Mi Rol y El Proceso comparten exactamente la misma estructura y
// comportamiento (panel deslizante + carrusel de pasos). La lógica vive
// en modal-proceso.js como initStepModal(); este archivo solo
// re-exporta el wrapper específico de Mi Rol para no tocar main.js.
// Excepción: si la imagen del modal tiene data-ilustraciones (hoy solo
// AsDeporte), usa la versión con ilustraciones animadas.
// ============================================

import { initModalMiRol as initModalMiRolBase } from './modal-proceso.js';
import { initModalMiRolIlustrado } from './modal-mi-rol-ilustrado.js';

export function initModalMiRol() {
    const modal = document.getElementById('modalMiRol');
    if (modal?.querySelector('.modal-proceso__image[data-ilustraciones]')) {
        initModalMiRolIlustrado(modal);
        return;
    }
    initModalMiRolBase();
}
