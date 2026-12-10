import { describe, it, expect } from "vitest";
import { filtrarPacientes, edadDe } from "./pacientes";

const PACIENTES = [
  { id: 1, nombre: "Rocky", especie: "Perro", duenio: { id: 5, nombre: "María Pérez" } },
  { id: 2, nombre: "Misu", especie: "Gato", duenio: { id: 6, nombre: "Jorge Díaz" } },
  { id: 3, nombre: "Kiwi", especie: "Ave", duenio: null },
];

describe("filtrarPacientes", () => {
  it("sin texto devuelve todos los pacientes", () => {
    expect(filtrarPacientes(PACIENTES, "")).toHaveLength(3);
  });

  it("busca por nombre de la mascota sin distinguir mayúsculas", () => {
    expect(filtrarPacientes(PACIENTES, "ROCKY").map((p) => p.id)).toEqual([1]);
  });

  it("busca por nombre del dueño sin distinguir tildes", () => {
    expect(filtrarPacientes(PACIENTES, "maria").map((p) => p.id)).toEqual([1]);
  });

  it("no falla con una mascota sin dueño", () => {
    expect(filtrarPacientes(PACIENTES, "kiwi").map((p) => p.id)).toEqual([3]);
  });
});

describe("edadDe", () => {
  const hoy = new Date(2026, 11, 10); // 10-12-2026

  it("sin fecha de nacimiento indica que no está registrada", () => {
    expect(edadDe(null, hoy)).toBe("No registrada");
    expect(edadDe("", hoy)).toBe("No registrada");
  });

  it("calcula años completos", () => {
    expect(edadDe("2022-03-15", hoy)).toBe("4 años");
    expect(edadDe("2025-12-10", hoy)).toBe("1 año");
  });

  it("calcula meses cuando tiene menos de un año", () => {
    expect(edadDe("2026-06-10", hoy)).toBe("6 meses");
    expect(edadDe("2026-10-15", hoy)).toBe("1 mes");
  });

  it("indica menos de 1 mes para cachorros recién nacidos", () => {
    expect(edadDe("2026-12-05", hoy)).toBe("Menos de 1 mes");
  });
});