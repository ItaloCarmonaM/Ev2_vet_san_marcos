import React from 'react';
import Badge from 'react-bootstrap/Badge';

function EtiquetaEstadoCita(props) {
  const estado = props.estado ?? "Pendiente";

  const obtenerVariante = (est) => {
    switch (est.toLowerCase()) {
      case 'confirmada':
        return 'success';
      case 'pendiente':
        return 'warning';
      case 'cancelada':
        return 'danger';
      case 'completada':
        return 'info';
      case 'propuesta':
        return 'primary';
      default:
        return 'secondary';
    }
  };

  return (
    <Badge bg={obtenerVariante(estado)}>
      {estado}
    </Badge>
  );
}

export default EtiquetaEstadoCita;