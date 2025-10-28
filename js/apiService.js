// ============================================
// SERVICIO API - apiService.js
// ============================================
// Responsable de toda la comunicación con el backend de Spring Boot.
// Abstrae el uso de 'fetch' y centraliza la configuración de la API.
// ============================================

const ApiService = {
    // CAMBIAR ESTO por la URL de tu backend de Spring Boot
    BASE_URL: 'http://localhost:8080/api/v1',

    /**
     * Realiza una petición a la API.
     * @param {string} endpoint - El endpoint al que se llamará (ej. '/pacientes').
     * @param {object} options - Opciones para la petición fetch (method, headers, body).
     * @returns {Promise<any>} - La respuesta de la API en formato JSON.
     */
    async request(endpoint, options = {}) {
        const url = `${this.BASE_URL}${endpoint}`;
        
        // Obtiene el token de autenticación (JWT) almacenado
        const token = localStorage.getItem('sanku_token');

        const defaultHeaders = {
            'Content-Type': 'application/json',
        };

        // Si existe un token, lo añade a la cabecera de autorización
        if (token) {
            defaultHeaders['Authorization'] = `Bearer ${token}`;
        }

        const config = {
            ...options,
            headers: {
                ...defaultHeaders,
                ...options.headers,
            },
        };
        
        try {
            const response = await fetch(url, config);
            
            if (!response.ok) {
                // Si la respuesta es un error (4xx, 5xx), intenta leer el cuerpo del error.
                const errorData = await response.json().catch(() => ({ message: response.statusText }));
                throw new Error(errorData.message || 'Ocurrió un error en la petición');
            }
            
            // Si la respuesta no tiene contenido (ej. un 204 No Content de un DELETE)
            if (response.status === 204) {
                return null;
            }
            
            return response.json();
        } catch (error) {
            console.error('Error en ApiService:', error);
            // Propaga el error para que el módulo que llamó (ej. app.js) pueda manejarlo.
            throw error;
        }
    },

    // --- Métodos de conveniencia para operaciones CRUD ---

    /**
     * Realiza una petición GET.
     * @param {string} endpoint - ej. '/pacientes'
     */
    get(endpoint) {
        return this.request(endpoint, { method: 'GET' });
    },

    /**
     * Realiza una petición POST.
     * @param {string} endpoint - ej. '/pacientes'
     * @param {object} body - El cuerpo de la petición (se convertirá a JSON)
     */
    post(endpoint, body) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(body),
        });
    },

    /**
     * Realiza una petición PUT.
     * @param {string} endpoint - ej. '/pacientes/1'
     * @param {object} body - El cuerpo de la petición
     */
    put(endpoint, body) {
        return this.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(body),
        });
    },

    /**
     * Realiza una petición DELETE.
     * @param {string} endpoint - ej. '/pacientes/1'
     */
    delete(endpoint) {
        return this.request(endpoint, { method: 'DELETE' });
    },
};
