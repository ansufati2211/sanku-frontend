// ============================================
// CONFIGURACIÓN CENTRAL - config.js
// ============================================
// Contiene la base de datos simulada (temporal) y las
// configuraciones de navegación y permisos.
// ============================================

// Base de datos simulada
const FAKE_DB = {
    users: {
        'admin@sanku.com': { password: 'admin', role: 'ADMIN', nombre: 'Dr. Administrador', initials: 'DA', email: 'admin@sanku.com' },
        'psi@sanku.com': { password: 'psi', role: 'PSICOLOGO', nombre: 'Dr. Psicólogo', initials: 'DP', email: 'psi@sanku.com' },
        'paciente@sanku.com': { password: 'paciente', role: 'PACIENTE', nombre: 'Ana Torres', initials: 'AT', email: 'paciente@sanku.com' }
    },
    pacientes: [
        { id: 1, nombre: 'Maria', apellido: 'García López', fechaNacimiento: '2014-05-20', genero: 'Femenino', numeroDocumento: '71234567' },
        { id: 2, nombre: 'Juan', apellido: 'Rodriguez Pérez', fechaNacimiento: '1978-11-15', genero: 'Masculino', numeroDocumento: '12345678' },
        { id: 3, nombre: 'Carmen', apellido: 'Sánchez Villa', fechaNacimiento: '1991-03-10', genero: 'Femenino', numeroDocumento: '45678901' },
    ],
    historias: [
        { id: 101, pacienteId: 1, pacienteNombre: 'Maria García López', fecha: '2024-01-14', diagnostico: 'Trastorno de Ansiedad Generalizada', estado: 'En Tratamiento'},
        { id: 102, pacienteId: 2, pacienteNombre: 'Juan Rodriguez Pérez', fecha: '2023-11-11', diagnostico: 'Depresión Mayor', estado: 'Activo'},
        { id: 103, pacienteId: 3, pacienteNombre: 'Carmen Sánchez Villa', fecha: '2024-01-09', diagnostico: 'Trastorno Bipolar', estado: 'En Tratamiento'},
        { id: 104, pacienteId: 1, pacienteNombre: 'Maria García López', fecha: '2023-12-19', diagnostico: 'Seguimiento Ansiedad', estado: 'Dado de Alta'},
    ],
    citas: [
        { id: 201, pacienteNombre: 'Maria García López', fechaHora: '2025-09-02T09:00:00', duracion: 60, estado: 'Confirmada', tipo: 'Individual'},
        { id: 202, pacienteNombre: 'Juan Rodriguez Pérez', fechaHora: '2025-09-02T10:30:00', duracion: 50, estado: 'Programada', tipo: 'Individual'},
        { id: 203, pacienteNombre: 'Carmen Sánchez Villa', fechaHora: '2025-09-02T14:00:00', duracion: 90, estado: 'Confirmada', tipo: 'Familiar'},
        { id: 204, pacienteNombre: 'Juan Rodriguez Pérez', fechaHora: '2025-09-03T11:00:00', duracion: 60, estado: 'Cancelada', tipo: 'Individual'},
    ],
    pagos: [
        { id: 301, pacienteNombre: 'Maria García López', fecha: '2025-01-15', descripcion: 'Terapia Familiar - Paquete 8 sesiones', monto: 480, estado: 'Pagado'},
        { id: 302, pacienteNombre: 'Juan Rodriguez Pérez', fecha: '2025-01-16', descripcion: 'Terapia Individual - Adultos', monto: 80, estado: 'Pendiente'},
        { id: 303, pacienteNombre: 'Carmen Sánchez Villa', fecha: '2025-01-10', descripcion: 'Evaluación Psicológica Completa', monto: 160, estado: 'Vencida'},
    ],
    personal: [
        { id: 1, nombre: 'Dr. Juan Pérez', rol: 'Psicólogo', email: 'juan.perez@sanku.com', salario: 3500.00, fechaIngreso: '2023-01-15' },
        { id: 2, nombre: 'Ana López', rol: 'Administrador', email: 'ana.lopez@sanku.com', salario: 2800.00, fechaIngreso: '2022-06-20' },
        { id: 3, nombre: 'Carlos Ramírez', rol: 'Asistente', email: 'carlos.ramirez@sanku.com', salario: 1500.00, fechaIngreso: '2024-03-10' },
    ],
    reportes: {
        ingresosMensuales: [480, 80, 160, 3500, 2800],
        egresosMensuales: [2000, 1500, 1200, 1800, 2200],
        balance: 4500
    },
    siguientePacienteId: 4,
    siguientePersonalId: 4,
};

// Definición de roles y permisos
const ROLES = {
    ADMIN: ['view_dashboard', 'view_pacientes', 'view_historias', 'view_agenda', 'view_pagos', 'view_rrhh', 'view_contable'],
    PSICOLOGO: ['view_dashboard', 'view_pacientes', 'view_historias', 'view_agenda'],
    PACIENTE: ['view_dashboard', 'view_historias', 'view_agenda'] // Paciente ahora puede ver dashboard
};

// Configuración de navegación
const NAV_ITEMS = [
    { id: 'dashboard', label: 'Dashboard', icon: 'bar-chart-outline', permission: 'view_dashboard' },
    { id: 'pacientes', label: 'Pacientes', icon: 'people-outline', permission: 'view_pacientes' },
    { id: 'historias', label: 'Historias Clínicas', icon: 'clipboard-outline', permission: 'view_historias' },
    { id: 'agenda', label: 'Agenda de Citas', icon: 'calendar-outline', permission: 'view_agenda' },
    { id: 'pagos', label: 'Módulo de Pagos', icon: 'card-outline', permission: 'view_pagos' },
    { id: 'rrhh', label: 'RRHH', icon: 'construct-outline', permission: 'view_rrhh' },
    { id: 'contable', label: 'Contable', icon: 'calculator-outline', permission: 'view_contable' }
];
