// ============================================
// MÓDULO DE AUTENTICACIÓN - auth.js
// ============================================
// Maneja el estado del usuario actual y la verificación de permisos.
// ============================================

const AuthModule = {
    currentUser: null,

    /**
     * Inicializa el módulo, cargando al usuario desde localStorage si existe.
     * @returns {boolean} - True si el usuario está autenticado, false si no.
     */
    init() {
        const token = localStorage.getItem('sanku_token');
        const userData = localStorage.getItem('sanku_user');
        
        if (token && userData) {
            try {
                this.currentUser = JSON.parse(userData);
                return true;
            } catch (e) {
                console.error("Error al parsear datos de usuario.", e);
                this.handleLogout(); // Limpia datos corruptos
                return false;
            }
        }
        return false;
    },

    /**
     * (Usado por app.js) Establece el usuario actual después de un login exitoso.
     * @param {object} user - Los datos del usuario.
     * @param {string} token - El token JWT.
     */
    setSession(user, token) {
        this.currentUser = user;
        localStorage.setItem('sanku_user', JSON.stringify(user));
        localStorage.setItem('sanku_token', token);
    },

    /**
     * Cierra la sesión del usuario.
     */
    handleLogout() {
        this.currentUser = null;
        localStorage.removeItem('sanku_token');
        localStorage.removeItem('sanku_user');
        // app.js se encargará de recargar la página
    },

    /**
     * Verifica si el usuario actual tiene un permiso específico.
     * @param {string} permission - El permiso a verificar (ej. 'view_pacientes').
     * @returns {boolean} - True si tiene el permiso.
     */
    can(permission) {
        if (!this.currentUser || !this.currentUser.role || !permission) {
            return false;
        }
        return ROLES[this.currentUser.role]?.includes(permission) || false;
    },

    /**
     * Verifica si hay un usuario autenticado.
     * @returns {boolean} - True si está autenticado.
     */
    isAuthenticated() {
        return this.currentUser !== null;
    }
};
