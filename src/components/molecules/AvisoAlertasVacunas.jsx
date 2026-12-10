import { formatearFecha } from "../../utils/formato";

function AvisoAlertasVacunas(props) {
  const lista = props.alertas?.alertas ?? [];
  if (lista.length === 0) return null;

  const vencidas = props.alertas.resumen?.vencidas ?? 0;
  const proximas = props.alertas.resumen?.por_vencer ?? 0;

  const partes = [];
  if (vencidas > 0) partes.push(`${vencidas} ${vencidas === 1 ? "vencida" : "vencidas"}`);
  if (proximas > 0) partes.push(`${proximas} ${proximas === 1 ? "próxima" : "próximas"} a vencer`);

  return (
    <div className={`alert alert-${vencidas > 0 ? "danger" : "warning"} mb-4`} role="alert">
      <strong>Tienes {partes.join(" y ")}.</strong>
      <ul className="mb-0 mt-2">
        {lista.map((a) => (
          <li key={a.vacuna.id}>
            {a.mascota.nombre}: {a.vacuna.nombre} ({a.estado === "Vencida" ? "venció" : "vence"} el{" "}
            {formatearFecha(a.vacuna.proxima_dosis)})
          </li>
        ))}
      </ul>
    </div>
  );
}

export default AvisoAlertasVacunas;