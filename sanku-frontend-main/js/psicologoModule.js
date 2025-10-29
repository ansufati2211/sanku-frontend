// ============================================
// MÓDULO PSICÓLOGO - psicologoModule.js
// ============================================
// Genera el HTML para las vistas del rol PSICOLOGO.
// ============================================

const PsicologoModule = {

    /**
     * Genera el HTML para el Dashboard del Psicólogo.
     * @param {object} data - Contiene { pacientes, citas, historias }
     * @returns {string} HTML
     */
    getDashboardHTML(data) {
        const { pacientes, citas, historias } = data;

        const pacientesCount = pacientes.length;
        const citasHoy = citas.filter(c => {
            const citaDate = new Date(c.fechaHora);
            const today = new Date();
            return citaDate.toDateString() === today.toDateString();
        }).length;
        const historiasActivas = historias.filter(h => h.estado === 'En Tratamiento' || h.estado === 'Activo').length;

        return `
            <div class="row g-4 mb-4">
                <div class="col-md-4">
                    <div class="dashboard-card">
                        <h3 class="dashboard-card-title">Pacientes Activos</h3>
                        <p class="dashboard-card-value">${pacientesCount}</p>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="dashboard-card">
                        <h3 class="dashboard-card-title">Citas de Hoy</h3>
                        <p class="dashboard-card-value value-green">${citasHoy}</p>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="dashboard-card">
                        <h3 class="dashboard-card-title">Historias en Tratamiento</h3>
                        <p class="dashboard-card-value value-yellow">${historiasActivas}</p>
                    </div>
                </div>
            </div>
            <div class="dashboard-card">
                <h3 class="dashboard-card-title mb-4">Resumen de Actividad</h3>
                <p class="text-muted">Bienvenido al panel del psicólogo. Aquí podrás gestionar tus pacientes, historias clínicas y agenda de citas.</p>
            </div>
        `;
    },

    /**
     * Genera el HTML para la página de Gestión de Pacientes.
     * @param {Array} pacientesData - La lista de pacientes.
     * @returns {string} HTML
     */
    getPacientesHTML(pacientesData) {
        const calculateAge = (birthDateStr) => {
            if (!birthDateStr) return '?';
            const today = new Date();
            const birthDate = new Date(birthDateStr);
            let age = today.getFullYear() - birthDate.getFullYear();
            const m = today.getMonth() - birthDate.getMonth();
            if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
            return age >= 0 ? age : 0;
        };

        let rows = '';
        if (!pacientesData || pacientesData.length === 0) {
            rows = '<tr><td colspan="5" class="text-center text-muted py-5">No hay pacientes registrados.</td></tr>';
        } else {
            const sortedPacientes = [...pacientesData].sort((a, b) => a.apellido.localeCompare(b.apellido));
            sortedPacientes.forEach(paciente => {
                const initials = `${paciente.nombre[0] || ''}${paciente.apellido[0] || ''}`.toUpperCase();
                const pacienteJson = JSON.stringify(paciente).replace(/"/g, '&quot;');
                rows += `
                    <tr>
                        <td>
                            <div class="d-flex align-items-center">
                                <div class="bg-light rounded-circle d-flex align-items-center justify-content-center fw-semibold me-3" style="width: 40px; height: 40px;">
                                    ${initials}
                                </div>
                                <div class="table-cell-primary-text">${paciente.nombre} ${paciente.apellido}</div>
                            </div>
                        </td>
                        <td class="table-cell-secondary-text">${calculateAge(paciente.fechaNacimiento)} años</td>
                        <td><span class="table-cell-badge ${paciente.genero === 'Femenino' ? 'badge-pink' : paciente.genero === 'Masculino' ? 'badge-blue' : 'badge-gray'}">${paciente.genero}</span></td>
                        <td class="table-cell-secondary-text">${paciente.numeroDocumento}</td>
                        <td class="table-cell-action">
                            <button onclick='app.openPacienteModal(${pacienteJson})' class="btn-icon" title="Editar Paciente"><ion-icon name="pencil-outline"></ion-icon></button>
                            <button onclick="app.handleDeletePaciente(${paciente.id})" class="btn-icon delete" title="Eliminar Paciente"><ion-icon name="trash-outline"></ion-icon></button>
                        </td>
                    </tr>
                `;
            });
        }

        return `
            <div class="table-container">
                <div class="d-flex flex-wrap justify-content-between align-items-center p-3 p-md-4 border-bottom bg-light">
                    <div>
                        <h3 class="fs-5 fw-semibold text-dark mb-0">Gestión de Pacientes</h3>
                        <p class="small text-muted mt-1 mb-0">Administra y consulta información médica</p>
                    </div>
                    <button onclick="app.openPacienteModal(null)" class="btn btn-primary btn-add mt-2 mt-md-0">
                        <ion-icon name="add-outline" class="me-1"></ion-icon>Nuevo Paciente
                    </button>
                </div>
                <div class="table-responsive">
                    <table class="table table-hover mb-0">
                        <thead class="bg-light">
                            <tr><th>Paciente</th><th>Edad</th><th>Género</th><th>Documento</th><th>Acciones</th></tr>
                        </thead>
                        <tbody>${rows}</tbody>
                    </table>
                </div>
            </div>
        `;
    },

    /**
     * Genera el HTML para la página de Historias Clínicas (vista Psicólogo/Admin).
     * @param {Array} historiasData - La lista de historias.
     * @returns {string} HTML
     */
    getHistoriasHTML(historiasData) {
        let rows = '';
        if (!historiasData || historiasData.length === 0) {
            rows = '<tr><td colspan="5" class="text-center text-muted py-5">No hay historias clínicas registradas.</td></tr>';
        } else {
            [...historiasData].sort((a, b) => new Date(b.fecha) - new Date(a.fecha)).forEach(historia => {
                const estadoBadge = historia.estado === 'En Tratamiento' ? 'badge-blue' : historia.estado === 'Activo' ? 'badge-green' : historia.estado === 'Dado de Alta' ? 'badge-gray' : 'badge-yellow';
                rows += `
                    <tr>
                        <td class="table-cell-primary-text">${historia.pacienteNombre}</td>
                        <td class="table-cell-secondary-text">${new Date(historia.fecha).toLocaleDateString('es-PE')}</td>
                        <td class="table-cell-secondary-text">${historia.diagnostico}</td>
                        <td><span class="table-cell-badge ${estadoBadge}">${historia.estado}</span></td>
                        <td class="table-cell-action">
                            <button title="Ver Detalles (No implementado)" class="btn-icon disabled"><ion-icon name="eye-outline"></ion-icon></button>
                            <button title="Editar (No implementado)" class="btn-icon disabled ms-1"><ion-icon name="pencil-outline"></ion-icon></button>
                        </td>
                    </tr>
                `;
            });
        }

        return `
            <div class="table-container">
                <div class="d-flex flex-wrap justify-content-between align-items-center p-3 p-md-4 border-bottom bg-light">
                    <div>
                        <h3 class="fs-5 fw-semibold text-dark mb-0">Historias Clínicas</h3>
                        <p class="small text-muted mt-1 mb-0">Seguimiento integral de pacientes</p>
                    </div>
                    <button onclick="alert('Funcionalidad no implementada')" class="btn btn-primary btn-add mt-2 mt-md-0">
                        <ion-icon name="add-outline" class="me-1"></ion-icon>Nueva Historia
                    </button>
                </div>
                <div class="table-responsive">
                    <table class="table table-hover mb-0">
                        <thead class="bg-light">
                            <tr><th>Paciente</th><th>Última Actualización</th><th>Diagnóstico</th><th>Estado</th><th>Acciones</th></tr>
                        </thead>
                        <tbody>${rows}</tbody>
                    </table>
                </div>
            </div>
        `;
    },

    /**
     * Genera el HTML para la Agenda de Citas (vista Psicólogo/Admin).
     * @param {Array} citasData - La lista de citas.
     * @returns {string} HTML
     */
    getAgendaHTML(citasData) {
        let rows = '';
        const citasFuturas = (citasData || [])
                            .filter(cita => new Date(cita.fechaHora) >= new Date())
                            .sort((a, b) => new Date(a.fechaHora) - new Date(b.fechaHora));

        if (citasFuturas.length === 0) {
            rows = `<tr><td colspan="7" class="text-center text-muted py-5">No hay citas programadas.</td></tr>`;
        } else {
            citasFuturas.forEach(cita => {
                const estadoBadge = cita.estado === 'Confirmada' ? 'badge-green' : cita.estado === 'Programada' ? 'badge-yellow' : 'badge-red';
                const fechaHora = new Date(cita.fechaHora);
                const fechaStr = fechaHora.toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' });
                const horaStr = fechaHora.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', hour12: true });
                rows += `
                    <tr>
                        <td class="table-cell-primary-text">${cita.pacienteNombre}</td>
                        <td class="table-cell-secondary-text">${fechaStr}</td>
                        <td class="table-cell-secondary-text">${horaStr}</td>
                        <td class="table-cell-secondary-text">${cita.duracion} min</td>
                        <td><span class="table-cell-badge ${cita.tipo === 'Familiar' ? 'badge-pink' : 'badge-blue'}">${cita.tipo}</span></td>
                        <td><span class="table-cell-badge ${estadoBadge}">${cita.estado}</span></td>
                        <td class="table-cell-action">
                            <button title="Reprogramar (No implementado)" class="btn-icon disabled"><ion-icon name="calendar-outline"></ion-icon></button>
                            <button title="Cancelar (No implementado)" class="btn-icon disabled ms-1"><ion-icon name="close-circle-outline"></ion-icon></button>
                        </td>
                    </tr>
                `;
            });
        }

        return `
            <div class="table-container">
                <div class="d-flex flex-wrap justify-content-between align-items-center p-3 p-md-4 border-bottom bg-light">
                    <div>
                        <h3 classfs-5 fw-semibold text-dark mb-0">Agenda de Citas</h3>
                        <p class="small text-muted mt-1 mb-0">Próximas citas programadas</p>
                    </div>
                    <button onclick="alert('Funcionalidad no implementada')" class="btn btn-primary btn-add mt-2 mt-md-0">
                        <ion-icon name="add-outline" class="me-1"></ion-icon>Nueva Cita
                    </button>
                </div>
                <div class="table-responsive">
                    <table class="table table-hover mb-0">
                        <thead class="bg-light">
                            <tr><th>Paciente</th><th>Fecha</th><th>Hora</th><th>Duración</th><th>Tipo</th><th>Estado</th><th>Acciones</th></tr>
                        </thead>
                        <tbody>${rows}</tbody>
                    </table>
                </div>
            </div>
        `;
    }
};
