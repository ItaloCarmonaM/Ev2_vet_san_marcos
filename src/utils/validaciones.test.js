import { describe, it, expect } from "vitest";
import {
  campoObligatorio,
  validarEmail,
  validarClave,
  validarTelefono,
  validarConfirmacion,
  validarPeso,
  validarFechaNoFutura
} from "./validaciones";
import { fechaHoy } from "./horario";

describe("validarEmail", () => {
  it("pide el correo cuando está vacío", () => {
    expect(validarEmail("")).toBe("El correo es obligatorio");
  });

  it("rechaza un correo sin formato válido", () => {
    expect(validarEmail("correo-malo")).toBe("Ingresa un correo válido");
  });

  it("acepta un correo válido", () => {
    expect(validarEmail("ana@correo.cl")).toBe("");
  });
});

describe("validarClave", () => {
  it("rechaza contraseñas de menos de 6 caracteres", () => {
    expect(validarClave("123")).toBe("La contraseña debe tener al menos 6 caracteres");
  });

  it("acepta una contraseña de 6 caracteres", () => {
    expect(validarClave("123456")).toBe("");
  });
});

describe("validarTelefono", () => {
  it("acepta celulares chilenos con y sin +56", () => {
    expect(validarTelefono("+56 9 1234 5678")).toBe("");
    expect(validarTelefono("912345678")).toBe("");
  });

  it("rechaza un número que no es celular chileno", () => {
    expect(validarTelefono("12345")).not.toBe("");
  });
});

describe("campoObligatorio y validarConfirmacion", () => {
  it("trata un texto de solo espacios como vacío e incluye el nombre del campo", () => {
    expect(campoObligatorio("   ", "El nombre")).toBe("El nombre es obligatorio");
  });

  it("detecta contraseñas que no coinciden", () => {
    expect(validarConfirmacion("123456", "654321")).toBe("Las contraseñas no coinciden");
    expect(validarConfirmacion("123456", "123456")).toBe("");
  });
});

describe("validarPeso", () => {
  it("el peso es opcional", () => {
    expect(validarPeso("")).toBe("");
    expect(validarPeso(undefined)).toBe("");
  });

  it("acepta punto o coma decimal", () => {
    expect(validarPeso("12,5")).toBe("");
    expect(validarPeso("12.5")).toBe("");
  });

  it("rechaza valores fuera de rango o que no son números", () => {
    expect(validarPeso("0")).toBe("Ingresa un peso entre 0,1 y 200 kg");
    expect(validarPeso("201")).toBe("Ingresa un peso entre 0,1 y 200 kg");
    expect(validarPeso("abc")).toBe("Ingresa un peso entre 0,1 y 200 kg");
  });
});

describe("validarFechaNoFutura", () => {
  it("la fecha es opcional", () => {
    expect(validarFechaNoFutura("")).toBe("");
  });

  it("acepta hoy y fechas pasadas, y rechaza las futuras", () => {
    expect(validarFechaNoFutura("2020-01-01", "La fecha de nacimiento")).toBe("");
    expect(validarFechaNoFutura(fechaHoy())).toBe("");
    expect(validarFechaNoFutura("2999-01-01", "La fecha de nacimiento")).toBe(
      "La fecha de nacimiento no puede ser futura"
    );
  });
});