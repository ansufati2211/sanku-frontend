// ============================================
// APLICACIÓN PRINCIPAL - app.js
// ============================================
// Orquesta toda la aplicación:
// 1. Maneja el ruteo (basado en hash)
// 2. Controla el login/logout
// 3. Obtiene datos del ApiService (simulado)
// 4. Llama a los Módulos de Vistas para renderizar
// 5. Maneja los Modales de Bootstrap y los Gráficos de Chart.js
// ============================================

const app = {
    currentPage: 'dashboard',
    
    /**
     * Punto de entrada de la aplicación.
     */
    async init() {
        // Manejo de rutas simple basado en hash
        window.addEventListener('hashchange', () => this.route());
        
        // Manejar el envío del formulario de login
        document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            await this.handleLogin(email, password);
        });

        // Comprueba si el usuario ya ha iniciado sesión
        const isLoggedIn = AuthModule.init();
        if (isLoggedIn) {
            this.showMainApp();
            this.route(); // Navega a la página correcta
        } else {
            this.showLoginScreen();
        }
    },

    /**
     * Lee el hash de la URL y renderiza la página correspondiente.
     */
    route() {
        const hash = window.location.hash.replace('#', '') || 'dashboard';
        const pageId = hash.split('/')[0];
        
        const permission = NAV_ITEMS.find(item => item.id === pageId)?.permission;
        
        if (AuthModule.can(permission)) {
            this.currentPage = pageId;
            this.renderMainContent();
        } else {
            console.warn(`Acceso denegado a '${pageId}' o página no existe. Redirigiendo a dashboard.`);
            window.location.hash = '#dashboard';
        }
    },

    showLoginScreen() {
        document.getElementById('loginScreen').classList.remove('d-none');
        document.getElementById('mainApp').classList.add('d-none');
    },

    showMainApp() {
        document.getElementById('loginScreen').classList.add('d-none');
        document.getElementById('mainApp').classList.remove('d-none');
        this.renderAppLayout();
    },
    
    async handleLogin(email, password) {
        const errorEl = document.getElementById('loginError');
        errorEl.classList.add('d-none');

        try {
            const user = FAKE_DB.users[email];
            if (!user || user.password !== password) {
                throw new Error('Credenciales incorrectas. Intente de nuevo.');
            }
            const simulatedResponse = {
                token: 'fake-jwt-token-for-demo',
                user: user
            };
            
            AuthModule.setSession(simulatedResponse.user, simulatedResponse.token);
            
            this.showMainApp();
            window.location.hash = '#dashboard';

        } catch (error) {
            errorEl.textContent = error.message;
            errorEl.classList.remove('d-none');
        }
    },

    renderAppLayout() {
        const mainApp = document.getElementById('mainApp');
        const user = AuthModule.currentUser;
        
        const navLinks = NAV_ITEMS.map(item => {
            if (AuthModule.can(item.permission)) {
                return `<a href="#${item.id}" class="nav-item"><ion-icon name="${item.icon}"></ion-icon><span>${item.label}</span></a>`;
            }
            return '';
        }).join('');

        mainApp.innerHTML = `
            <div class="d-flex" id="mainAppContainer">
                <aside id="sidebar" class="bg-white shadow-sm d-flex flex-column flex-shrink-0">
                    <div class="d-flex align-items-center justify-content-center border-bottom px-4" style="height: 80px;">
                        <img src="img/logo.jpg" alt="Logo SANKU" class="rounded-circle" style="height: 40px; width: 40px;">
                        <span class="ms-3 fs-4 fw-bold text-dark tracking-wider">SANKU</span>
                    </div>
                    <nav id="navLinks" class="flex-grow-1 overflow-y-auto py-3">${navLinks}</nav>
                    <div class="border-top p-2">
                        <a href="#" id="logoutButton" class="nav-item logout-button"><ion-icon name="log-out-outline"></ion-icon><span>Cerrar Sesión</span></a>
                    </div>
                </aside>
                <div class="flex-grow-1 d-flex flex-column overflow-hidden">
                    <header id="header" class="d-flex align-items-center justify-content-between bg-white border-bottom px-4 flex-shrink-0">
                        <h1 id="pageTitle" class="fs-3 fw-semibold text-dark mb-0"></h1>
                        <div class="d-flex align-items-center">
                            <div class="text-end me-3">
                                <span class="fw-semibold text-dark">${user.nombre}</span>
                                <span class="d-block small text-muted text-capitalize">${user.role.toLowerCase()}</span>
                            </div>
                            <div class="bg-gradient-primary-to-secondary text-white rounded-circle d-flex align-items-center justify-content-center fw-semibold" style="width: 40px; height: 40px;">${user.initials}</div>
                        </div>
                    </header>
                    <main id="mainContent" class="flex-grow-1 overflow-y-auto p-3 p-md-4"></main>
                </div>
            </div>`;
        
        document.getElementById('logoutButton')?.addEventListener('click', (e) => {
            e.preventDefault();
            AuthModule.handleLogout();
            this.showLoginScreen();
        });
    },

    async renderMainContent() {
        const mainContent = document.getElementById('mainContent');
        const pageTitle = document.getElementById('pageTitle');
        const pageConfig = NAV_ITEMS.find(item => item.id === this.currentPage);

        if (!mainContent || !pageConfig) return;

        pageTitle.textContent = pageConfig.label;
        document.querySelectorAll('#navLinks .nav-item').forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${this.currentPage}`);
        });

        mainContent.innerHTML = `<div class="d-flex justify-content-center align-items-center h-100 pt-5"><div class="spinner-border text-primary" style="width: 3rem; height: 3rem;" role="status"><span class="visually-hidden">Loading...</span></div></div>`;

        let contentHTML = '';
        const userRole = AuthModule.currentUser.role;
        
        try {
            switch(this.currentPage) {
                case 'dashboard':
                    console.warn("[DEMO] El Dashboard está usando FAKE_DB directamente.");
                    if (userRole === 'ADMIN') {
                        contentHTML = AdminModule.getDashboardHTML({ pacientes: FAKE_DB.pacientes, pagos: FAKE_DB.pagos });
                    } else if (userRole === 'PSICOLOGO') {
                        contentHTML = PsicologoModule.getDashboardHTML({ pacientes: FAKE_DB.pacientes, citas: FAKE_DB.citas, historias: FAKE_DB.historias });
                    } else {
                        const citasDelPaciente = FAKE_DB.citas.filter(c => c.pacienteNombre.includes('Maria'));
                        const historiasDelPaciente = FAKE_DB.historias.filter(h => h.pacienteId === 1);
                        contentHTML = PacienteModule.getDashboardHTML({ citas: citasDelPaciente, historias: historiasDelPaciente });
                    }
                    break;
                case 'pacientes':
                    contentHTML = PsicologoModule.getPacientesHTML(await ApiService.get('/pacientes'));
                    break;
                case 'historias':
                    if (userRole === 'PACIENTE') contentHTML = PacienteModule.getHistoriasHTML(await ApiService.get(`/historias/paciente/${AuthModule.currentUser.id}`));
                    else contentHTML = PsicologoModule.getHistoriasHTML(await ApiService.get('/historias'));
                    break;
                case 'agenda':
                    if (userRole === 'PACIENTE') contentHTML = PacienteModule.getAgendaHTML(await ApiService.get(`/citas/paciente/${AuthModule.currentUser.id}`));
                    else contentHTML = PsicologoModule.getAgendaHTML(await ApiService.get('/citas'));
                    break;
                case 'pagos':
                    contentHTML = AdminModule.getPagosHTML(await ApiService.get('/pagos'));
                    break;
                case 'rrhh':
                    contentHTML = AdminModule.getRRHHHTML(await ApiService.get('/personal'));
                    break;
                case 'contable':
                    contentHTML = AdminModule.getContableHTML(await ApiService.get('/reportes'));
                    break;
                default:
                    contentHTML = `<div class="alert alert-warning">Página no encontrada.</div>`;
            }
            
            mainContent.innerHTML = contentHTML;
            this.initializeCharts();

        } catch (error) {
            console.error('Error al renderizar contenido:', error);
            mainContent.innerHTML = `<div class="alert alert-danger">Error al cargar el contenido: ${error.message}</div>`;
        }
    },

    initializeCharts() {
        // Gráfico del Dashboard de Admin
        const dashboardCanvas = document.getElementById('dashboardChart');
        if (dashboardCanvas) {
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
            new Chart(dashboardCanvas.getContext('2d'), { type: 'line', data: chartData, options: { responsive: true, maintainAspectRatio: false } });
        }

        // Gráfico de la página Contable
        const contableCanvas = document.getElementById('contableChart');
        if (contableCanvas) {
            const reportesData = FAKE_DB.reportes;
            const chartData = {
                labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May'],
                datasets: [
                    { label: 'Ingresos', data: reportesData.ingresosMensuales, backgroundColor: 'rgba(39, 103, 73, 0.6)' },
                    { label: 'Egresos', data: reportesData.egresosMensuales, backgroundColor: 'rgba(155, 44, 44, 0.6)' }
                ]
            };
            new Chart(contableCanvas.getContext('2d'), {
                type: 'bar',
                data: chartData,
                options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true } } }
            });
        }
    },
    
    openPacienteModal(paciente) {
        const modalContainer = document.getElementById('pacienteModal');
        const modalTitle = paciente ? 'Editar Paciente' : 'Nuevo Paciente';
        modalContainer.innerHTML = `<div class="modal-dialog modal-dialog-centered"><div class="modal-content"><form id="pacienteForm"><div class="modal-header"><h5 class="modal-title fs-5 fw-semibold text-dark">${modalTitle}</h5><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button></div><div class="modal-body"><input type="hidden" id="pacienteId" name="pacienteId" value="${paciente?.id || ''}"><div class="mb-3"><label for="nombre" class="modal-label">Nombre</label><input type="text" id="nombre" name="nombre" class="form-control modal-input" value="${paciente?.nombre || ''}" required /></div><div class="mb-3"><label for="apellido" class="modal-label">Apellido</label><input type="text" id="apellido" name="apellido" class="form-control modal-input" value="${paciente?.apellido || ''}" required /></div><div class="mb-3"><label for="fechaNacimiento" class="modal-label">Fecha de Nacimiento</label><input type="date" id="fechaNacimiento" name="fechaNacimiento" class="form-control modal-input" value="${paciente?.fechaNacimiento || ''}" required /></div><div class="mb-3"><label for="numeroDocumento" class="modal-label">N° Documento (DNI)</label><input type="text" id="numeroDocumento" name="numeroDocumento" class="form-control modal-input" value="${paciente?.numeroDocumento || ''}" required pattern="\\d{8}" title="Debe contener 8 dígitos"/></div><div class="mb-3"><label for="genero" class="modal-label">Género</label><select id="genero" name="genero" class="form-select modal-input"><option ${paciente?.genero === 'Femenino' ? 'selected' : ''}>Femenino</option><option ${paciente?.genero === 'Masculino' ? 'selected' : ''}>Masculino</option><option ${paciente?.genero === 'Otro' ? 'selected' : ''}>Otro</option></select></div></div><div class="modal-footer"><button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button><button type="submit" class="btn btn-primary">Guardar Paciente</button></div></form></div></div>`;
        
        document.getElementById('pacienteForm').addEventListener('submit', this.handleSavePaciente.bind(this));
        
        const modal = bootstrap.Modal.getOrCreateInstance(modalContainer);
        modal.show();
    },

    async handleSavePaciente(event) {
        event.preventDefault();
        const modal = bootstrap.Modal.getInstance(document.getElementById('pacienteModal'));
        const form = event.target;
        const pacienteData = {
            nombre: form.nombre.value.trim(),
            apellido: form.apellido.value.trim(),
            fechaNacimiento: form.fechaNacimiento.value,
            numeroDocumento: form.numeroDocumento.value.trim(),
            genero: form.genero.value,
        };
        try {
            if (form.pacienteId.value) await ApiService.put(`/pacientes/${form.pacienteId.value}`, pacienteData);
            else await ApiService.post('/pacientes', pacienteData);
            modal.hide();
            this.renderMainContent();
        } catch (error) { alert(`Error al guardar: ${error.message}`); }
    },

    async handleDeletePaciente(id) {
        if (confirm('¿Estás seguro de que deseas eliminar a este paciente?')) {
            try {
                await ApiService.delete(`/pacientes/${id}`);
                this.renderMainContent();
            } catch (error) { alert(`Error al eliminar: ${error.message}`); }
        }
    },

    openPersonalModal(personal) {
        const modalContainer = document.getElementById('personalModal');
        const modalTitle = personal ? 'Editar Personal' : 'Nuevo Personal';
        modalContainer.innerHTML = `<div class="modal-dialog modal-dialog-centered"><div class="modal-content"><form id="personalForm"><div class="modal-header"><h5 class="modal-title fs-5 fw-semibold text-dark">${modalTitle}</h5><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button></div><div class="modal-body"><input type="hidden" id="personalId" name="personalId" value="${personal?.id || ''}"><div class="mb-3"><label for="personalNombre" class="modal-label">Nombre Completo</label><input type="text" id="personalNombre" class="form-control modal-input" value="${personal?.nombre || ''}" required /></div><div class="mb-3"><label for="personalRol" class="modal-label">Rol</label><select id="personalRol" name="personalRol" class="form-select modal-input" required><option value="">Seleccionar Rol</option><option value="Psicólogo" ${personal?.rol === 'Psicólogo' ? 'selected' : ''}>Psicólogo</option><option value="Administrador" ${personal?.rol === 'Administrador' ? 'selected' : ''}>Administrador</option><option value="Asistente" ${personal?.rol === 'Asistente' ? 'selected' : ''}>Asistente</option></select></div><div class="mb-3"><label for="personalEmail" class="modal-label">Correo Electrónico</label><input type="email" id="personalEmail" class="form-control modal-input" value="${personal?.email || ''}" required /></div><div class="mb-3"><label for="personalSalario" class="modal-label">Salario Mensual (S/)</label><input type="number" id="personalSalario" class="form-control modal-input" value="${personal?.salario || ''}" required min="0" step="0.01" /></div></div><div class="modal-footer"><button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button><button type="submit" class="btn btn-primary">Guardar Personal</button></div></form></div></div>`;

        document.getElementById('personalForm').addEventListener('submit', this.handleSavePersonal.bind(this));

        const modal = bootstrap.Modal.getOrCreateInstance(modalContainer);
        modal.show();
    },

    async handleSavePersonal(event) {
        event.preventDefault();
        const modal = bootstrap.Modal.getInstance(document.getElementById('personalModal'));
        const form = event.target;
        const personalData = {
            nombre: form.personalNombre.value.trim(),
            rol: form.personalRol.value,
            email: form.personalEmail.value.trim(),
            salario: parseFloat(form.personalSalario.value),
        };
        try {
            if (form.personalId.value) await ApiService.put(`/personal/${form.personalId.value}`, personalData);
            else await ApiService.post('/personal', personalData);
            modal.hide();
            this.renderMainContent();
        } catch (error) { alert(`Error al guardar: ${error.message}`); }
    },
    
    async handleDeletePersonal(id) {
        if (confirm('¿Estás seguro de que deseas eliminar a este miembro del personal?')) {
            try {
                await ApiService.delete(`/personal/${id}`);
                this.renderMainContent();
            } catch (error) { alert(`Error al eliminar: ${error.message}`); }
        }
    }
};

(function() {
    console.warn("MODO DE SIMULACIÓN ACTIVO. Usando FAKE_DB.");
    const originalGet = ApiService.get.bind(ApiService);
    ApiService.get = async function(endpoint) {
        console.log(`[SIM] GET ${endpoint}`);
        await new Promise(r => setTimeout(r, 300));
        if (endpoint === '/pacientes') return FAKE_DB.pacientes;
        if (endpoint === '/historias') return FAKE_DB.historias;
        if (endpoint.startsWith('/historias/paciente/')) return FAKE_DB.historias.filter(h => h.pacienteId === 1);
        if (endpoint === '/citas') return FAKE_DB.citas;
        if (endpoint.startsWith('/citas/paciente/')) return FAKE_DB.citas.filter(c => c.pacienteNombre.includes('Maria'));
        if (endpoint === '/pagos') return FAKE_DB.pagos;
        if (endpoint === '/personal') return FAKE_DB.personal;
        if (endpoint === '/reportes') return FAKE_DB.reportes;
        return originalGet(endpoint);
    };
    const originalPost = ApiService.post.bind(ApiService);
    ApiService.post = async function(endpoint, body) {
        console.log(`[SIM] POST ${endpoint}`, body);
        await new Promise(r => setTimeout(r, 300));
        if (endpoint === '/pacientes') {
            const newId = FAKE_DB.siguientePacienteId++;
            const newPaciente = { id: newId, ...body };
            FAKE_DB.pacientes.push(newPaciente);
            return newPaciente;
        }
        if (endpoint === '/personal') {
             const newId = FAKE_DB.siguientePersonalId++;
            const newPersonal = { id: newId, ...body };
            FAKE_DB.personal.push(newPersonal);
            return newPersonal;
        }
        return originalPost(endpoint, body);
    };
    const originalPut = ApiService.put.bind(ApiService);
    ApiService.put = async function(endpoint, body) {
        console.log(`[SIM] PUT ${endpoint}`, body);
        await new Promise(r => setTimeout(r, 300));
        if (endpoint.startsWith('/pacientes/')) {
            const id = parseInt(endpoint.split('/')[2]);
            const index = FAKE_DB.pacientes.findIndex(p => p.id === id);
            if (index !== -1) FAKE_DB.pacientes[index] = { ...FAKE_DB.pacientes[index], ...body };
            return FAKE_DB.pacientes[index];
        }
        if (endpoint.startsWith('/personal/')) {
            const id = parseInt(endpoint.split('/')[2]);
            const index = FAKE_DB.personal.findIndex(p => p.id === id);
            if (index !== -1) FAKE_DB.personal[index] = { ...FAKE_DB.personal[index], ...body };
            return FAKE_DB.personal[index];
        }
        return originalPut(endpoint, body);
    };
    const originalDelete = ApiService.delete.bind(ApiService);
    ApiService.delete = async function(endpoint) {
        console.log(`[SIM] DELETE ${endpoint}`);
        await new Promise(r => setTimeout(r, 300));
        if (endpoint.startsWith('/pacientes/')) {
            const id = parseInt(endpoint.split('/')[2]);
            FAKE_DB.pacientes = FAKE_DB.pacientes.filter(p => p.id !== id);
            return null;
        }
         if (endpoint.startsWith('/personal/')) {
            const id = parseInt(endpoint.split('/')[2]);
            FAKE_DB.personal = FAKE_DB.personal.filter(p => p.id !== id);
            return null;
        }
        return originalDelete(endpoint);
    };
})();

document.addEventListener('DOMContentLoaded', () => {
    app.init();
});