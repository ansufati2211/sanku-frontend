// ============================================
// MÓDULO PACIENTE - pacienteModule.js
// ============================================
// Genera el HTML para las vistas del rol PACIENTE.
// ============================================

const PacienteModule = {

    /**
     * Genera el HTML para el Dashboard del Paciente.
     * @param {object} data - Contiene { paciente, citas, historias }
     * @returns {string} HTML
     */
    getDashboardHTML(data) {
        const { citas, historias } = data;

        const citasProximas = (citas || []).filter(c => new Date(c.fechaHora) >= new Date()).length;
        const historiasActivas = (historias || []).filter(h => h.estado === 'En Tratamiento' || h.estado === 'Activo').length;

        return `
            <div class="row g-4 mb-4">
                <div class="col-md-6">
                    <div class="dashboard-card">
                        <h3 class="dashboard-card-title">Citas Próximas</h3>
                        <p class="dashboard-card-value value-green">${citasProximas}</p>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="dashboard-card">
                        <h3 class="dashboard-card-title">Tratamientos Activos</h3>
                        <p class="dashboard-card-value value-yellow">${historiasActivas}</p>
                    </div>
                </div>
            </div>
            <div class="dashboard-card">
                <h3 class="dashboard-card-title mb-4">Bienvenido a tu Panel</h3>
                <p class="text-muted mb-4">Desde aquí puedes consultar tus historias clínicas y revisar tus citas programadas.</p>
                <div class="alert alert-primary d-flex align-items-center" role="alert">
                    <ion-icon name="information-circle-outline" class="fs-4 me-2"></ion-icon>
                    <div class="small">
                        Recuerda asistir puntualmente a tus citas. Si necesitas cancelar o reprogramar, comunícate con el centro con al menos 24 horas de anticipación.
                    </div>
                </div>
            </div>
        `;
    },

    /**
     * Genera el HTML para las Historias Clínicas (vista Paciente).
     * @param {Array} historiasData - La lista de historias del paciente.
     * @returns {string} HTML
     */
    getHistoriasHTML(historiasData) {
        let rows = '';
        if (!historiasData || historiasData.length === 0) {
            rows = '<tr><td colspan="4" class="text-center text-muted py-5">No tienes historias clínicas registradas.</td></tr>';
        } else {
            [...historiasData].sort((a, b) => new Date(b.fecha) - new Date(a.fecha)).forEach(historia => {
                const estadoBadge = historia.estado === 'En Tratamiento' ? 'badge-blue' : historia.estado === 'Activo' ? 'badge-green' : historia.estado === 'Dado de Alta' ? 'badge-gray' : 'badge-yellow';
                rows += `
                    <tr>
                        <td class="table-cell-secondary-text">${new Date(historia.fecha).toLocaleDateString('es-PE')}</td>
                        <td class="table-cell-secondary-text">${historia.diagnostico}</td>
                        <td><span class="table-cell-badge ${estadoBadge}">${historia.estado}</span></td>
                        <td class="table-cell-action">
                            <button title="Ver Detalles (No implementado)" class="btn-icon disabled"><ion-icon name="eye-outline"></ion-icon></button>
                        </td>
                    </tr>
                `;
            });
        }

        return `
            <div class="table-container">
                <div class="d-flex flex-wrap justify-content-between align-items-center p-3 p-md-4 border-bottom bg-light">
                    <div>
                        <h3 class="fs-5 fw-semibold text-dark mb-0">Mis Historias Clínicas</h3>
                        <p class="small text-muted mt-1 mb-0">Consulta tu historial médico</p>
                    </div>
                </div>
                <div class="table-responsive">
                    <table class="table table-hover mb-0">
                        <thead class="bg-light">
                            <tr><th>Fecha</th><th>Diagnóstico</th><th>Estado</th><th>Acciones</th></tr>
                        </thead>
                        <tbody>${rows}</tbody>
                    </table>
                </div>
            </div>
        `;
    },

    /**
     * Genera el HTML para la Agenda de Citas (vista Paciente).
     * @param {Array} citasData - La lista de citas del paciente.
     * @returns {string} HTML
     */
    getAgendaHTML(citasData) {
        let rows = '';
        const citasFuturas = (citasData || [])
                            .filter(cita => new Date(cita.fechaHora) >= new Date())
                            .sort((a, b) => new Date(a.fechaHora) - new Date(b.fechaHora));

        if (citasFuturas.length === 0) {
            rows = `<tr><td colspan="6" class="text-center text-muted py-5">No tienes citas programadas.</td></tr>`;
        } else {
            citasFuturas.forEach(cita => {
                const estadoBadge = cita.estado === 'Confirmada' ? 'badge-green' : cita.estado === 'Programada' ? 'badge-yellow' : 'badge-red';
                const fechaHora = new Date(cita.fechaHora);
                const fechaStr = fechaHora.toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' });
                const horaStr = fechaHora.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', hour12: true });
                rows += `
                    <tr>
                        <td class="table-cell-secondary-text">${fechaStr}</td>
                        <td class="table-cell-secondary-text">${horaStr}</td>
                        <td class="table-cell-secondary-text">${cita.duracion} min</td>
                        <td><span class="table-cell-badge ${cita.tipo === 'Familiar' ? 'badge-pink' : 'badge-blue'}">${cita.tipo}</span></td>
                        <td><span class="table-cell-badge ${estadoBadge}">${cita.estado}</span></td>
                        <td class="table-cell-action">
                            <button title="Ver Detalles (No implementado)" class="btn-icon disabled"><ion-icon name="eye-outline"></ion-icon></button>
                        </td>
                    </tr>
                `;
            });
        }

        return `
            <div class="table-container">
                <div class="d-flex flex-wrap justify-content-between align-items-center p-3 p-md-4 border-bottom bg-light">
                    <div>
                        <h3 class="fs-5 fw-semibold text-dark mb-0">Mis Citas</h3>
                        <p class="small text-muted mt-1 mb-0">Consulta tus citas programadas</p>
                    </div>
                </div>
                <div class="table-responsive">
                    <table class="table table-hover mb-0">
                        <thead class="bg-light">
                            <tr><th>Fecha</th><th>Hora</th><th>Duración</th><th>Tipo</th><th>Estado</th><th>Acciones</th></tr>
                        </thead>
                        <tbody>${rows}</tbody>
                    </table>
                </div>
            </div>
        `;
    }
};
