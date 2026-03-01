// Aislamos la lógica que decide el perfil ganador basada en los totales calculados
const determinarPerfilFinal = (totales) => {
    const max = Math.max(totales.total_a, totales.total_b, totales.total_c, totales.total_d);
    if (max === totales.total_a) return 'Clarificador';
    if (max === totales.total_b) return 'Ideador';
    if (max === totales.total_c) return 'Desarrollador';
    return 'Implementador';
};

// Suite de Pruebas Unitarias para el Backend
describe('Pruebas Unitarias Backend - Asignación de Perfil', () => {
    
    test('Debe asignar el perfil "Clarificador" cuando total_a es el mayor', () => {
        const totalesMock = { total_a: 45, total_b: 30, total_c: 20, total_d: 10 };
        const perfil = determinarPerfilFinal(totalesMock);
        expect(perfil).toBe('Clarificador');
    });

    test('Debe asignar el perfil "Implementador" cuando total_d es el mayor', () => {
        const totalesMock = { total_a: 15, total_b: 15, total_c: 20, total_d: 48 };
        const perfil = determinarPerfilFinal(totalesMock);
        expect(perfil).toBe('Implementador');
    });

    test('Debe manejar un empate resolviendo por el primer perfil en orden de jerarquía (A)', () => {
        const totalesMock = { total_a: 50, total_b: 50, total_c: 10, total_d: 10 };
        const perfil = determinarPerfilFinal(totalesMock);
        // Según la lógica, si A y B son iguales y son el máximo, A se evalúa primero
        expect(perfil).toBe('Clarificador'); 
    });

});