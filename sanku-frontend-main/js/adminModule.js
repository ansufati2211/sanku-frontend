// ============================================
// MÓDULO ADMINISTRADOR - adminModule.js
// ============================================
// Genera el HTML para las vistas del rol ADMIN.
// Recibe datos del controlador (app.js).
// ============================================

const AdminModule = {

    /**
     * Genera el HTML para el Dashboard del Administrador.
     * @param {object} data - Contiene { pacientes, pagos }
     * @returns {string} HTML
     */
    getDashboardHTML(data) {
        const { pacientes, pagos } = data;
        const pacientesCount = pacientes.length;
        const pagosPendientes = pagos.filter(p => p.estado === 'Pendiente').reduce((sum, p) => sum + p.monto, 0);
        const pagosVencidos = pagos.filter(p => p.estado === 'Vencida').reduce((sum, p) => sum + p.monto, 0);
        const ingresosMes = pagos.filter(p => p.estado === 'Pagado').reduce((sum, p) => sum + p.monto, 0);

        const chartData = {
            labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'],
            datasets: [{
                label: 'Ingresos Mensuales',
                data: [1200, 1900, 3000, 5000, 2300, 3400],
                borderColor: 'rgba(44, 82, 130, 0.8)',
                backgroundColor: 'rgba(44, 82, 130, 0.2)',
                tension: 0.1,
                fill: true
            }]
        };

        return `
            <div class="row g-4 mb-4">
                <div class="col-sm-6 col-lg-3">
                    <div class="dashboard-card">
                        <h3 class="dashboard-card-title">Pacientes Activos</h3>
                        <p class="dashboard-card-value">${pacientesCount}</p>
                    </div>
                </div>
                <div class="col-sm-6 col-lg-3">
                    <div class="dashboard-card">
                        <h3 class="dashboard-card-title">Ingresos del Mes</h3>
                        <p class="dashboard-card-value value-green">S/ ${ingresosMes.toFixed(2)}</p>
                    </div>
                </div>
                <div class="col-sm-6 col-lg-3">
                    <div class="dashboard-card">
                        <h3 class="dashboard-card-title">Pagos Pendientes</h3>
                        <p class="dashboard-card-value value-yellow">S/ ${pagosPendientes.toFixed(2)}</p>
                    </div>
                </div>
                <div class="col-sm-6 col-lg-3">
                    <div class="dashboard-card">
                        <h3 class="dashboard-card-title">Pagos Vencidos</h3>
                        <p class="dashboard-card-value value-red">S/ ${pagosVencidos.toFixed(2)}</p>
                    </div>
                </div>
            </div>
            <div class="dashboard-card">
                <h3 class="dashboard-card-title mb-4">Evolución de Ingresos</h3>
                <div style="height: 300px;">
                    <canvas id="dashboardChart"></canvas>
                </div>
            </div>
            <script>
                // Iniciar el gráfico
                setTimeout(() => {
                    const ctx = document.getElementById('dashboardChart')?.getContext('2d');
                    if (ctx) {
                        new Chart(ctx, { type: 'line', data: ${JSON.stringify(chartData)} });
                    }
                }, 100);
            </script>
        `;
    },

    /**
     * Genera el HTML para la página de RRHH.
     * @param {Array} personalData - La lista de personal.
     * @returns {string} HTML
     */
    getRRHHHTML(personalData) {
        let rows = '';
        if (!personalData || personalData.length === 0) {
            rows = '<tr><td colspan="5" class="text-center text-muted py-5">No hay personal registrado.</td></tr>';
        } else {
            const sortedPersonal = [...personalData].sort((a, b) => a.nombre.localeCompare(b.nombre));
            sortedPersonal.forEach(persona => {
                const rolBadge = persona.rol === 'Psicólogo' ? 'badge-blue' : persona.rol === 'Administrador' ? 'badge-green' : 'badge-gray';
                // Escapar comillas para JSON en el atributo onclick
                const personaJson = JSON.stringify(persona).replace(/"/g, '&quot;');
                rows += `
                    <tr>
                        <td class="table-cell-primary-text">${persona.nombre}</td>
                        <td><span class="table-cell-badge ${rolBadge}">${persona.rol}</span></td>
                        <td class="table-cell-secondary-text">${persona.email}</td>
                        <td class="table-cell-secondary-text text-end">S/ ${persona.salario.toFixed(2)}</td>
                        <td class="table-cell-action">
                            <button onclick='app.openPersonalModal(${personaJson})' class="btn-icon" title="Editar Personal"><ion-icon name="pencil-outline"></ion-icon></button>
                            <button onclick="app.handleDeletePersonal(${persona.id})" class="btn-icon delete" title="Eliminar Personal"><ion-icon name="trash-outline"></ion-icon></button>
                        </td>
                    </tr>
                `;
            });
        }

        const totalPersonal = personalData.length;
        const totalSalarios = personalData.reduce((sum, p) => sum + p.salario, 0);

        return `
            <div class="row g-4 mb-4">
                <div class="col-md-6">
                    <div class="dashboard-card">
                        <h3 class="dashboard-card-title">Personal Total</h3>
                        <p class="dashboard-card-value">${totalPersonal}</p>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="dashboard-card">
                        <h3 class="dashboard-card-title">Gasto en Salarios (Mensual)</h3>
                        <p class="dashboard-card-value value-red">S/ ${totalSalarios.toFixed(2)}</p>
                    </div>
                </div>
            </div>
            
            <div class="table-container">
                <div class="d-flex flex-wrap justify-content-between align-items-center p-3 p-md-4 border-bottom bg-light">
                    <div>
                        <h3 class="fs-5 fw-semibold text-dark mb-0">Gestión de Personal</h3>
                        <p class="small text-muted mt-1 mb-0">Control y administración de recursos humanos</p>
                    </div>
                    <button onclick="app.openPersonalModal(null)" class="btn btn-primary btn-add mt-2 mt-md-0">
                        <ion-icon name="add-outline" class="me-1"></ion-icon>Nuevo Personal
                    </button>
                </div>
                <div class="table-responsive">
                    <table class="table table-hover mb-0">
                        <thead class="bg-light">
                            <tr>
                                <th scope="col">Nombre</th>
                                <th scope="col">Rol</th>
                                <th scope="col">Email</th>
                                <th scope="col" class="text-end">Salario</th>
                                <th scope="col">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>${rows}</tbody>
                    </table>
                </div>
            </div>
        `;
    },

    /**
     * Genera el HTML para la página Contable.
     * @param {object} reportesData - Los datos para los reportes.
     * @returns {string} HTML
     */
    getContableHTML(reportesData) {
        const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May'];
        const ingresos = reportesData.ingresosMensuales;
        const egresos = reportesData.egresosMensuales;

        const chartData = {
            labels: meses,
            datasets: [
                { label: 'Ingresos', data: ingresos, backgroundColor: 'rgba(39, 103, 73, 0.6)' },
                { label: 'Egresos', data: egresos, backgroundColor: 'rgba(155, 44, 44, 0.6)' }
            ]
        };

        return `
            <div class="dashboard-card mb-4">
                <h3 class="fs-5 fw-semibold text-dark mb-2">Generación de Reportes Contables</h3>
                <p class="text-muted mb-4">Automatiza y estandariza la generación de reportes financieros.</p>
                <div class="d-flex flex-wrap gap-2">
                    <select id="reportPeriodo" class="form-select" style="width: auto;">
                        <option value="mensual">Mensual</option>
                        <option value="trimestral">Trimestral</option>
                        <option value="anual">Anual</option>
                    </select>
                    <input type="date" id="reportFechaInicio" class="form-control" style="width: auto;">
                    <input type="date" id="reportFechaFin" class="form-control" style="width: auto;">
                    <button onclick="alert('Generando reporte...')" class="btn btn-primary">Generar Reporte</button>
                    <button onclick="alert('Exportando...')" class="btn btn-secondary">Exportar PDF/Excel</button>
                </div>
            </div>

            <div class="row g-4 mb-4">
                <div class="col-lg-4">
                    <div class="dashboard-card">
                        <h3 class="dashboard-card-title">Balance General</h3>
                        <p class="dashboard-card-value value-green">S/ ${reportesData.balance.toFixed(2)}</p>
                    </div>
                </div>
                <div class="col-lg-4">
                    <div class="dashboard-card">
                        <h3 class="dashboard-card-title">Ingresos Totales (5m)</h3>
                        <p class="dashboard-card-value value-green">S/ ${ingresos.reduce((sum, i) => sum + i, 0).toFixed(2)}</p>
                    </div>
                </div>
                <div class="col-lg-4">
                    <div class="dashboard-card">
                        <h3 class="dashboard-card-title">Egresos Totales (5m)</h3>
                        <p class="dashboard-card-value value-red">S/ ${egresos.reduce((sum, e) => sum + e, 0).toFixed(2)}</p>
                    </div>
                </div>
            </div>

            <div class="dashboard-card">
                <h4 class="fs-6 fw-semibold text-dark mb-3">Gráfico de Ingresos vs Egresos</h4>
                <div style="height: 300px;">
                    <canvas id="contableChart"></canvas>
                </div>
            </div>
            
            <script>
                setTimeout(() => {
                    const contableCtx = document.getElementById('contableChart')?.getContext('2d');
                    if (contableCtx) {
                        new Chart(contableCtx, {
                            type: 'bar',
                            data: ${JSON.stringify(chartData)},
                            options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true } } }
                        });
                    }
                }, 100);
            </script>
        `;
    },

    /**
     * Genera el HTML para la página de Pagos.
     * @param {Array} pagosData - La lista de pagos.
     * @returns {string} HTML
     */
    getPagosHTML(pagosData) {
        let rows = '';
        if (!pagosData || pagosData.length === 0) {
            rows = '<tr><td colspan="6" class="text-center text-muted py-5">No hay transacciones registradas.</td></tr>';
        } else {
            [...pagosData].sort((a, b) => new Date(b.fecha) - new Date(a.fecha)).forEach(pago => {
                const estadoBadge = pago.estado === 'Pagado' ? 'badge-green' : pago.estado === 'Pendiente' ? 'badge-yellow' : 'badge-red';
                rows += `
                    <tr>
                        <td class="table-cell-primary-text">${pago.pacienteNombre}</td>
                        <td class="table-cell-secondary-text">${new Date(pago.fecha).toLocaleDateString('es-PE')}</td>
                        <td class="table-cell-secondary-text">${pago.descripcion}</td>
                        <td class="table-cell-secondary-text fw-medium text-end">S/ ${pago.monto.toFixed(2)}</td>
                        <td><span class="table-cell-badge ${estadoBadge}">${pago.estado}</span></td>
                        <td class="table-cell-action">
                            <button title="Registrar Pago (No implementado)" class="btn-icon disabled"><ion-icon name="cash-outline"></ion-icon></button>
                            <button title="Ver Factura (No implementado)" class="btn-icon disabled ms-1"><ion-icon name="document-text-outline"></ion-icon></button>
                        </td>
                    </tr>
                `;
            });
        }
        const ingresosMes = pagosData.filter(p => p.estado === 'Pagado').reduce((sum, p) => sum + p.monto, 0);
        const pagosPendientes = pagosData.filter(p => p.estado === 'Pendiente').reduce((sum, p) => sum + p.monto, 0);
        const pagosVencidos = pagosData.filter(p => p.estado === 'Vencida').reduce((sum, p) => sum + p.monto, 0);

        return `
            <div class="table-container">
                <div class="d-flex flex-wrap justify-content-between align-items-center p-3 p-md-4 border-bottom bg-light">
                    <div>
                        <h3 class="fs-5 fw-semibold text-dark mb-0">Módulo de Pagos</h3>
                        <p class="small text-muted mt-1 mb-0">Control de ingresos y transacciones</p>
                    </div>
                    <button onclick="alert('Funcionalidad no implementada')" class="btn btn-primary btn-add mt-2 mt-md-0">
                        <ion-icon name="add-outline" class="me-1"></ion-icon>Registrar Pago
                    </button>
                </div>
                <div class="row g-0 p-3 p-md-4 border-bottom bg-light">
                    <div class="col-md-4 p-2"><div class="p-3 rounded-2 text-center payment-card-blue"><h4 class="payment-card-title">Ingresos del Mes</h4><p class="payment-card-value">S/ ${ingresosMes.toFixed(2)}</p></div></div>
                    <div class="col-md-4 p-2"><div class="p-3 rounded-2 text-center payment-card-yellow"><h4 class="payment-card-title">Pagos Pendientes</h4><p class="payment-card-value">S/ ${pagosPendientes.toFixed(2)}</p></div></div>
                    <div class="col-md-4 p-2"><div class="p-3 rounded-2 text-center payment-card-red"><h4 class="payment-card-title">Pagos Vencidos</h4><p class="payment-card-value">S/ ${pagosVencidos.toFixed(2)}</p></div></div>
                </div>
                <h4 class="fs-6 fw-semibold text-dark px-3 px-md-4 pt-4">Transacciones Recientes</h4>
                <div class="table-responsive">
                    <table class="table table-hover mb-0">
                        <thead class="bg-light">
                            <tr><th>Paciente</th><th>Fecha</th><th>Descripción</th><th class="text-end">Monto</th><th>Estado</th><th>Acciones</th></tr>
                        </thead>
                        <tbody>${rows}</tbody>
                    </table>
                </div>
            </div>
        `;
    }
};
