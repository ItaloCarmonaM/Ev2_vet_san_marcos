import { describe, it, expect } from 'vitest';
import { esFueraDeHorario, horasDelDia, CODIGO_URGENCIA } from './horario';

describe('horario.js - Validación de turnos', () => {
  it('detecta correctamente cuando es horario laboral normal', () => {
    // Un lunes a las 11:00 AM (dentro de horario hábil)
    const fechaHabil = new Date('2026-10-19T11:00:00');
    
    const resultado = esFueraDeHorario(fechaHabil);
    expect(resultado).toBe(false);
  });

  it('detecta correctamente cuando está fuera de horario (ej: de madrugada)', () => {
    // Un lunes a las 03:00 AM (fuera de horario hábil)
    const fechaMadrugada = new Date('2026-10-19T03:00:00');
    
    const resultado = esFueraDeHorario(fechaMadrugada);
    expect(resultado).toBe(true);
  });
});

describe('horario.js - urgencia', () => {
  it('el código de urgencia es SV002', () => {
    expect(CODIGO_URGENCIA).toBe('SV002');
  });

  it('en urgencia ofrece los 48 bloques de 30 min, incluso en domingo', () => {
    // 2030-03-10 es domingo
    const horas = horasDelDia('2030-03-10', [], { urgencia: true });
    expect(horas).toHaveLength(48);
    expect(horas[0].valor).toBe('00:00');
    expect(horas[47].valor).toBe('23:30');
  });

  it('sin urgencia el domingo no tiene horas y un día de semana tiene 20 bloques', () => {
    expect(horasDelDia('2030-03-10', [])).toEqual([]);
    expect(horasDelDia('2030-03-05', [])).toHaveLength(20); // 09:00 a 19:00
  });

  it('marca como ocupada la hora que ya tiene una cita', () => {
    const horas = horasDelDia('2030-03-05', [{ fecha: '2030-03-05', hora: '10:00:00' }]);
    expect(horas.find((h) => h.valor === '10:00').deshabilitada).toBe(true);
  });
});
