// ============================================
// APLICACIÓN PRINCIPAL - app.js
// ============================================
// Orquesta toda la aplicación:
// 1. Maneja el ruteo (basado en hash)
// 2. Controla el login/logout
// 3. Obtiene datos del ApiService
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
        
        // --- IMPORTANTE: Asegúrate de que el usuario exista antes de comprobar permisos ---
        if (AuthModule.isAuthenticated() && AuthModule.can(permission)) {
            this.currentPage = pageId;
            this.renderMainContent();
        } else if (!AuthModule.isAuthenticated()) {
             // Si no está autenticado, muestra la pantalla de login
            this.showLoginScreen();
        } else {
            console.warn(`Acceso denegado a '${pageId}' o página no existe. Redirigiendo a dashboard.`);
            window.location.hash = '#dashboard'; // Redirige a dashboard si tiene permiso
            // Si no tiene permiso ni para dashboard, se quedaría en la última página válida
        }
    },

    showLoginScreen() {
        document.getElementById('loginScreen').classList.remove('d-none');
        document.getElementById('mainApp').classList.add('d-none');
        window.location.hash = ''; // Limpia el hash para evitar bucles de redirección
    },

    showMainApp() {
        document.getElementById('loginScreen').classList.add('d-none');
        document.getElementById('mainApp').classList.remove('d-none');
        this.renderAppLayout();
    },
    
    // --- CORRECCIÓN 1: handleLogin ahora llama al backend real ---
    async handleLogin(email, password) {
        const errorEl = document.getElementById('loginError');
        errorEl.classList.add('d-none');

        try {
            // 1. Creamos el cuerpo de la petición (debe coincidir con tu DTO 'LoginRequest' de Spring)
            const loginRequest = {
                email: email, // O 'username' si tu backend lo espera así
                password: password
            };
    
            // 2. Llamamos a ApiService.post
            // (Asumo que tu endpoint en AuthController es '/auth/signin')
            console.log("Intentando iniciar sesión con:", loginRequest); // Log para depurar
            const authResponse = await ApiService.post('/auth/signin', loginRequest);
            console.log("Respuesta del backend:", authResponse); // Log para depurar
            
            // 3. El backend nos dará un token y los datos del usuario.
            //    Tu 'AuthResponse.java' debe devolver un objeto con estos campos.
            //    Extraemos los datos para que 'AuthModule' los entienda.
            //    ¡ASEGÚRATE DE QUE ESTOS CAMPOS COINCIDAN CON TU AuthResponse.java!
            const user = {
                id: authResponse.id, // Añade el ID si lo necesitas
                email: authResponse.email,
                nombre: authResponse.nombre, // Asegúrate que el backend envíe 'nombre'
                initials: authResponse.initials, // Asegúrate que el backend envíe 'initials'
                // Asumimos que 'roles' es un array de strings (ej. ["ROLE_ADMIN"])
                // y tomamos el primero. Ajusta si tu backend envía el rol de otra forma.
                role: authResponse.roles[0].replace('ROLE_', '') // Quita el prefijo
            };
    
            // 4. Guardamos la sesión usando el módulo de autenticación
            AuthModule.setSession(user, authResponse.token); // 'token' o 'accessToken' según tu backend
            
            // 5. Mostramos la aplicación principal y redirigimos
            this.showMainApp();
            window.location.hash = '#dashboard'; // Redirigimos al dashboard
            this.route(); // Llama a route para renderizar el contenido inicial

        } catch (error) {
            // Si ApiService falla (ej. 401 Credenciales Inválidas), mostrará un error
            errorEl.textContent = 'Credenciales incorrectas o error del servidor.';
            errorEl.classList.remove('d-none');
            console.error('Error de login:', error);
        }
    },
    // --- FIN CORRECCIÓN 1 ---

    renderAppLayout() {
        const mainApp = document.getElementById('mainApp');
        const user = AuthModule.currentUser;

        // Asegúrate de que user no sea null antes de intentar acceder a sus propiedades
        if (!user) {
            console.error("Intentando renderizar layout sin usuario logueado.");
            this.showLoginScreen(); // Vuelve al login si no hay usuario
            return;
        }
        
        const navLinks = NAV_ITEMS.map(item => {
            if (AuthModule.can(item.permission)) {
                // Añade un data-page-id para seleccionar más fácil
                return `<a href="#${item.id}" class="nav-item" data-page-id="${item.id}"><ion-icon name="${item.icon}"></ion-icon><span>${item.label}</span></a>`;
            }
            return '';
        }).join('');

        mainApp.innerHTML = `
            <div class="d-flex vh-100" id="mainAppContainer"> {/* Añadido vh-100 */}
                <aside id="sidebar" class="bg-white shadow-sm d-flex flex-column flex-shrink-0" style="width: 260px;"> {/* Ancho fijo */}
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
                    <header id="header" class="d-flex align-items-center justify-content-between bg-white border-bottom px-4 flex-shrink-0" style="height: 80px;"> {/* Altura fija */}
                        <h1 id="pageTitle" class="fs-3 fw-semibold text-dark mb-0"></h1>
                        <div class="d-flex align-items-center">
                            <div class="text-end me-3">
                                <span class="fw-semibold text-dark">${user.nombre}</span>
                                <span class="d-block small text-muted text-capitalize">${user.role.toLowerCase()}</span>
                            </div>
                            <div class="bg-gradient-primary-to-secondary text-white rounded-circle d-flex align-items-center justify-content-center fw-semibold" style="width: 40px; height: 40px;">${user.initials}</div>
                        </div>
                    </header>
                    {/* Contenedor principal con scroll */}
                    <main id="mainContent" class="flex-grow-1 overflow-y-auto p-3 p-md-4 bg-light"></main> 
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

        if (!mainContent || !pageConfig || !AuthModule.isAuthenticated()) {
             // Si no está autenticado o no hay config, no renderiza nada o redirige
             if (!AuthModule.isAuthenticated()) this.showLoginScreen();
             return;
        }

        pageTitle.textContent = pageConfig.label;
        // Usa data-page-id para la selección
        document.querySelectorAll('#navLinks .nav-item').forEach(link => {
             link.classList.toggle('active', link.dataset.pageId === this.currentPage);
        });

        mainContent.innerHTML = `<div class="d-flex justify-content-center align-items-center h-100 pt-5"><div class="spinner-border text-primary" style="width: 3rem; height: 3rem;" role="status"><span class="visually-hidden">Loading...</span></div></div>`;

        let contentHTML = '';
        const user = AuthModule.currentUser; // Obtén el usuario actual
        const userRole = user.role;
        
        try {
            switch(this.currentPage) {
                case 'dashboard':
                    // TODO: Llamar a ApiService para obtener datos reales del dashboard
                    console.warn("Dashboard aún usa datos simulados o necesita llamada a API.");
                    if (userRole === 'ADMIN') {
                        // Ejemplo: const adminData = await ApiService.get('/dashboard/admin');
                        contentHTML = AdminModule.getDashboardHTML({ pacientes: FAKE_DB.pacientes, pagos: FAKE_DB.pagos }); // Temporal
                    } else if (userRole === 'PSICOLOGO') {
                        // Ejemplo: const psicologoData = await ApiService.get('/dashboard/psicologo');
                        contentHTML = PsicologoModule.getDashboardHTML({ pacientes: FAKE_DB.pacientes, citas: FAKE_DB.citas, historias: FAKE_DB.historias }); // Temporal
                    } else { // PACIENTE
                        // Ejemplo: const pacienteData = await ApiService.get(`/dashboard/paciente/${user.id}`);
                        const citasDelPaciente = FAKE_DB.citas.filter(c => c.pacienteNombre.includes('Maria')); // Temporal
                        const historiasDelPaciente = FAKE_DB.historias.filter(h => h.pacienteId === 1); // Temporal (debería usar user.id)
                        contentHTML = PacienteModule.getDashboardHTML({ citas: citasDelPaciente, historias: historiasDelPaciente }); // Temporal
                    }
                    break;
                case 'pacientes':
                    contentHTML = PsicologoModule.getPacientesHTML(await ApiService.get('/pacientes'));
                    break;
                case 'historias':
                    // Usa el ID del usuario real para la llamada API
                    if (userRole === 'PACIENTE') contentHTML = PacienteModule.getHistoriasHTML(await ApiService.get(`/historias/paciente/${user.id}`));
                    else contentHTML = PsicologoModule.getHistoriasHTML(await ApiService.get('/historias'));
                    break;
                case 'agenda':
                     // Usa el ID del usuario real para la llamada API
                    if (userRole === 'PACIENTE') contentHTML = PacienteModule.getAgendaHTML(await ApiService.get(`/citas/paciente/${user.id}`));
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
            // Llama a initializeCharts DESPUÉS de establecer el HTML
            this.initializeCharts();

        } catch (error) {
            console.error('Error al renderizar contenido:', error);
            // Manejo de errores 401/403 (Token inválido/expirado o sin permisos)
            if (error.message.includes('401') || error.message.includes('403')) {
                alert("Tu sesión ha expirado o no tienes permiso. Por favor, inicia sesión de nuevo.");
                AuthModule.handleLogout();
                this.showLoginScreen();
            } else {
                 mainContent.innerHTML = `<div class="alert alert-danger">Error al cargar el contenido: ${error.message}</div>`;
            }
        }
    },

    initializeCharts() {
        // Asegúrate de destruir instancias anteriores si existen
        if (this.dashboardChartInstance) this.dashboardChartInstance.destroy();
        if (this.contableChartInstance) this.contableChartInstance.destroy();

        // Gráfico del Dashboard de Admin (o Psicólogo si aplica)
        const dashboardCanvas = document.getElementById('dashboardChart');
        if (dashboardCanvas) {
            // TODO: Usar datos reales de la API si es necesario
            const chartData = {
                labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'],
                datasets: [{
                    label: 'Ingresos Mensuales', // O 'Citas Atendidas', etc.
                    data: [1200, 1900, 3000, 5000, 2300, 3400], // Datos de ejemplo
                    borderColor: 'rgba(44, 82, 130, 0.8)',
                    backgroundColor: 'rgba(44, 82, 130, 0.2)',
                    tension: 0.1,
                    fill: true
                }]
            };
            // Guarda la instancia para poder destruirla después
            this.dashboardChartInstance = new Chart(dashboardCanvas.getContext('2d'), { 
                type: 'line', 
                data: chartData, 
                options: { responsive: true, maintainAspectRatio: false } 
            });
        }

        // Gráfico de la página Contable
        const contableCanvas = document.getElementById('contableChart');
        if (contableCanvas) {
            // TODO: Usar datos reales de la API (obtenidos en renderMainContent)
            const reportesData = FAKE_DB.reportes; // Temporal, usa datos de la API
            const chartData = {
                labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May'], // Ajusta según datos reales
                datasets: [
                    { label: 'Ingresos', data: reportesData.ingresosMensuales, backgroundColor: 'rgba(39, 103, 73, 0.6)' },
                    { label: 'Egresos', data: reportesData.egresosMensuales, backgroundColor: 'rgba(155, 44, 44, 0.6)' }
                ]
            };
             // Guarda la instancia para poder destruirla después
            this.contableChartInstance = new Chart(contableCanvas.getContext('2d'), {
                type: 'bar',
                data: chartData,
                options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true } } }
            });
        }
    },
    
    // --- Métodos para Modales (sin cambios, ya usan ApiService) ---
    openPacienteModal(paciente) {
        const modalContainer = document.getElementById('pacienteModal');
         // Previene errores si el modal no existe en el DOM aún
        if (!modalContainer) return;
        const modalTitle = paciente ? 'Editar Paciente' : 'Nuevo Paciente';
        // Simplificado para usar directamente el modal de Bootstrap
        modalContainer.querySelector('.modal-title').textContent = modalTitle;
        const form = modalContainer.querySelector('#pacienteForm');
        form.reset(); // Limpia el formulario
        form.pacienteId.value = paciente?.id || '';
        form.nombre.value = paciente?.nombre || '';
        form.apellido.value = paciente?.apellido || '';
        form.fechaNacimiento.value = paciente?.fechaNacimiento || '';
        form.numeroDocumento.value = paciente?.numeroDocumento || '';
        form.genero.value = paciente?.genero || 'Femenino'; // Valor por defecto

        // Asegura que el listener solo se añada una vez o lo reemplaza
        const newForm = form.cloneNode(true);
        form.parentNode.replaceChild(newForm, form);
        newForm.addEventListener('submit', this.handleSavePaciente.bind(this));
        
        const modal = bootstrap.Modal.getOrCreateInstance(modalContainer);
        modal.show();
    },

    async handleSavePaciente(event) {
        event.preventDefault();
        const modalContainer = document.getElementById('pacienteModal');
         if (!modalContainer) return;
        const modal = bootstrap.Modal.getInstance(modalContainer);
        const form = event.target;
        const pacienteData = {
            nombre: form.nombre.value.trim(),
            apellido: form.apellido.value.trim(),
            fechaNacimiento: form.fechaNacimiento.value,
            numeroDocumento: form.numeroDocumento.value.trim(),
            genero: form.genero.value,
        };
        try {
            // Muestra feedback al usuario (ej. un spinner)
            const submitButton = form.querySelector('button[type="submit"]');
            submitButton.disabled = true;
            submitButton.innerHTML = `<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Guardando...`;

            if (form.pacienteId.value) {
                await ApiService.put(`/pacientes/${form.pacienteId.value}`, pacienteData);
            } else {
                 await ApiService.post('/pacientes', pacienteData);
            }
             
             // Oculta modal y recarga SÓLO si la petición fue exitosa
            modal.hide();
            // Llama a renderMainContent para recargar la tabla/vista actual
            if (this.currentPage === 'pacientes') { // Recarga solo si está en la página correcta
                 await this.renderMainContent(); 
            }

        } catch (error) { 
             alert(`Error al guardar: ${error.message}`); 
             // Reactiva el botón en caso de error
             const submitButton = form.querySelector('button[type="submit"]');
             submitButton.disabled = false;
             submitButton.textContent = 'Guardar Paciente';
        }
    },

    async handleDeletePaciente(id) {
        if (confirm('¿Estás seguro de que deseas eliminar a este paciente?')) {
            try {
                 // Podrías mostrar un spinner aquí también
                await ApiService.delete(`/pacientes/${id}`);
                // Recarga la vista actual si es la de pacientes
                 if (this.currentPage === 'pacientes') {
                    await this.renderMainContent();
                 }
            } catch (error) { alert(`Error al eliminar: ${error.message}`); }
        }
    },

    openPersonalModal(personal) {
         const modalContainer = document.getElementById('personalModal');
         // Previene errores si el modal no existe en el DOM aún
        if (!modalContainer) return;
        const modalTitle = personal ? 'Editar Personal' : 'Nuevo Personal';
        modalContainer.querySelector('.modal-title').textContent = modalTitle;
        const form = modalContainer.querySelector('#personalForm');
        form.reset();
        form.personalId.value = personal?.id || '';
        form.personalNombre.value = personal?.nombre || '';
        form.personalRol.value = personal?.rol || '';
        form.personalEmail.value = personal?.email || '';
        form.personalSalario.value = personal?.salario || '';

        // Reemplaza listener
        const newForm = form.cloneNode(true);
        form.parentNode.replaceChild(newForm, form);
        newForm.addEventListener('submit', this.handleSavePersonal.bind(this));

        const modal = bootstrap.Modal.getOrCreateInstance(modalContainer);
        modal.show();
    },

    async handleSavePersonal(event) {
        event.preventDefault();
        const modalContainer = document.getElementById('personalModal');
        if (!modalContainer) return;
        const modal = bootstrap.Modal.getInstance(modalContainer);
        const form = event.target;
        const personalData = {
            nombre: form.personalNombre.value.trim(),
            rol: form.personalRol.value,
            email: form.personalEmail.value.trim(),
            salario: parseFloat(form.personalSalario.value),
             // NOTA: La fecha de ingreso debería manejarla el backend o no enviarse si es nuevo
        };
        try {
             // Muestra feedback al usuario
            const submitButton = form.querySelector('button[type="submit"]');
            submitButton.disabled = true;
            submitButton.innerHTML = `<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Guardando...`;

            if (form.personalId.value) {
                 await ApiService.put(`/personal/${form.personalId.value}`, personalData);
            } else {
                 await ApiService.post('/personal', personalData);
            }
            modal.hide();
             // Recarga la vista actual si es la de RRHH
            if (this.currentPage === 'rrhh') {
                 await this.renderMainContent();
            }
        } catch (error) { 
            alert(`Error al guardar: ${error.message}`); 
            // Reactiva botón
            const submitButton = form.querySelector('button[type="submit"]');
             submitButton.disabled = false;
             submitButton.textContent = 'Guardar Personal';
        }
    },
    
    async handleDeletePersonal(id) {
        if (confirm('¿Estás seguro de que deseas eliminar a este miembro del personal?')) {
            try {
                await ApiService.delete(`/personal/${id}`);
                // Recarga la vista actual si es la de RRHH
                if (this.currentPage === 'rrhh') {
                     await this.renderMainContent();
                }
            } catch (error) { alert(`Error al eliminar: ${error.message}`); }
        }
    }
};

// --- CORRECCIÓN 2: Bloque de Simulación Comentado ---
/*
(function() {
    console.warn("MODO DE SIMULACIÓN ACTIVO. Usando FAKE_DB.");
    const originalGet = ApiService.get.bind(ApiService);
    ApiService.get = async function(endpoint) {
        console.log(`[SIM] GET ${endpoint}`);
        await new Promise(r => setTimeout(r, 300));
        if (endpoint === '/pacientes') return FAKE_DB.pacientes;
        if (endpoint === '/historias') return FAKE_DB.historias;
        if (endpoint.startsWith('/historias/paciente/')) return FAKE_DB.historias.filter(h => h.pacienteId === 1); // Simula ID 1
        if (endpoint === '/citas') return FAKE_DB.citas;
        if (endpoint.startsWith('/citas/paciente/')) return FAKE_DB.citas.filter(c => c.pacienteNombre.includes('Maria')); // Simula 'Maria'
        if (endpoint === '/pagos') return FAKE_DB.pagos;
        if (endpoint === '/personal') return FAKE_DB.personal;
        if (endpoint === '/reportes') return FAKE_DB.reportes;
        // Si no es una ruta simulada, intenta llamar al original (que podría fallar si BASE_URL es incorrecta)
        console.warn(`[SIM] Endpoint no simulado: ${endpoint}. Intentando llamada real.`);
        try {
             return await originalGet(endpoint);
        } catch (e) {
             console.error("[SIM] Error en llamada real no simulada:", e);
             throw e; // Relanza el error
        }
    };
    const originalPost = ApiService.post.bind(ApiService);
    ApiService.post = async function(endpoint, body) {
        console.log(`[SIM] POST ${endpoint}`, body);
        await new Promise(r => setTimeout(r, 300));
        // Simulación de login (si no se eliminó handleLogin original)
        if (endpoint === '/auth/signin') { 
            const user = FAKE_DB.users[body.email];
            if (user && user.password === body.password) {
                return { 
                     token: 'fake-jwt-token-for-demo', 
                     id: Object.keys(FAKE_DB.users).indexOf(body.email) + 1, // Simula un ID
                     email: user.email,
                     nombre: user.nombre,
                     initials: user.initials,
                     roles: [user.role] // Envía como array
                 };
            } else {
                 throw new Error("401"); // Simula error de autenticación
            }
        }
        if (endpoint === '/pacientes') {
            const newId = FAKE_DB.siguientePacienteId++;
            const newPaciente = { id: newId, ...body };
            FAKE_DB.pacientes.push(newPaciente);
            return newPaciente;
        }
        if (endpoint === '/personal') {
             const newId = FAKE_DB.siguientePersonalId++;
            const newPersonal = { id: newId, ...body, fechaIngreso: new Date().toISOString().split('T')[0] }; // Añade fecha sim.
            FAKE_DB.personal.push(newPersonal);
            return newPersonal;
        }
         console.warn(`[SIM] Endpoint POST no simulado: ${endpoint}. Intentando llamada real.`);
         try {
             return await originalPost(endpoint, body);
         } catch (e) {
             console.error("[SIM] Error en llamada real no simulada:", e);
             throw e;
         }
    };
    const originalPut = ApiService.put.bind(ApiService);
    ApiService.put = async function(endpoint, body) {
        console.log(`[SIM] PUT ${endpoint}`, body);
        await new Promise(r => setTimeout(r, 300));
        if (endpoint.startsWith('/pacientes/')) {
            const id = parseInt(endpoint.split('/')[2]);
            const index = FAKE_DB.pacientes.findIndex(p => p.id === id);
            if (index !== -1) {
                FAKE_DB.pacientes[index] = { ...FAKE_DB.pacientes[index], ...body };
                 return FAKE_DB.pacientes[index];
            } else {
                 throw new Error("404"); // Simula Not Found
            }
        }
        if (endpoint.startsWith('/personal/')) {
            const id = parseInt(endpoint.split('/')[2]);
            const index = FAKE_DB.personal.findIndex(p => p.id === id);
             if (index !== -1) {
                 FAKE_DB.personal[index] = { ...FAKE_DB.personal[index], ...body };
                 return FAKE_DB.personal[index];
             } else {
                 throw new Error("404");
             }
        }
        console.warn(`[SIM] Endpoint PUT no simulado: ${endpoint}. Intentando llamada real.`);
        try {
            return await originalPut(endpoint, body);
        } catch (e) {
             console.error("[SIM] Error en llamada real no simulada:", e);
             throw e;
         }
    };
    const originalDelete = ApiService.delete.bind(ApiService);
    ApiService.delete = async function(endpoint) {
        console.log(`[SIM] DELETE ${endpoint}`);
        await new Promise(r => setTimeout(r, 300));
        if (endpoint.startsWith('/pacientes/')) {
            const id = parseInt(endpoint.split('/')[2]);
            const initialLength = FAKE_DB.pacientes.length;
            FAKE_DB.pacientes = FAKE_DB.pacientes.filter(p => p.id !== id);
             if (FAKE_DB.pacientes.length < initialLength) return null; // Éxito (204 No Content)
             else throw new Error("404"); // No encontrado
        }
         if (endpoint.startsWith('/personal/')) {
            const id = parseInt(endpoint.split('/')[2]);
             const initialLength = FAKE_DB.personal.length;
            FAKE_DB.personal = FAKE_DB.personal.filter(p => p.id !== id);
             if (FAKE_DB.personal.length < initialLength) return null;
             else throw new Error("404");
        }
         console.warn(`[SIM] Endpoint DELETE no simulado: ${endpoint}. Intentando llamada real.`);
         try {
             return await originalDelete(endpoint);
         } catch (e) {
             console.error("[SIM] Error en llamada real no simulada:", e);
             throw e;
         }
    };
})();
*/
// --- FIN CORRECCIÓN 2 ---


// Inicializa la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    app.init();
});