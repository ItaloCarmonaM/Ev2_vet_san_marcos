// Props: nombre, vacunas (de la ficha) y resumen ({ vencidas, por_vencer }, que calcula la API)
function AlertaVacunas(props) {
  const vacunas = props.vacunas ?? [];
  if (vacunas.length === 0) return null;

  const vencidas = props.resumen?.vencidas ?? 0;
  const proximas = props.resumen?.por_vencer ?? 0;

  let variante = "success";
  let texto = `${props.nombre} tiene todas sus vacunas al día.`;

  if (vencidas > 0 || proximas > 0) {
    const partes = [];
    if (vencidas > 0) partes.push(`${vencidas} ${vencidas === 1 ? "vencida" : "vencidas"}`);
    if (proximas > 0) partes.push(`${proximas} ${proximas === 1 ? "próxima" : "próximas"} a vencer`);
    variante = vencidas > 0 ? "danger" : "warning";
    texto = `Atención, ${props.nombre}: ${partes.join(" y ")}.`;
  }

  return (
    <div className={`alert alert-${variante} mb-3`} role="alert">
      {texto}
    </div>
  );
}

export default AlertaVacunas;