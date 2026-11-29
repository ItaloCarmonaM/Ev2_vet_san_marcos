import { useState } from "react";
import PlantillaAdmin from "../components/templates/PlantillaAdmin";
import FormularioEditarUsuario from "../components/organisms/FormularioEditarUsuario";
import Alerta from "../components/atoms/Alerta";
import { useAuth } from "../hooks/useAuth";
import { actualizarMiPerfil } from "../services/authService";
import { editarUsuarioRequestDto } from "../dto/UsuarioDto";
import { obtenerMensajeError } from "../services/errores";

export default function MiPerfil() {
  const { usuario, actualizarSesion } = useAuth();
  const [guardando, setGuardando] = useState(false);
  const [exito, setExito] = useState("");
  const [error, setError] = useState("");

  async function guardar(formulario) {
    setGuardando(true);
    setExito("");
    setError("");
    try {
      const actualizado = await actualizarMiPerfil(editarUsuarioRequestDto(formulario));
      actualizarSesion(actualizado); // el Navbar muestra el nombre nuevo al tiro
      setExito("Tus datos se actualizaron correctamente.");
    } catch (e) {
      setError(obtenerMensajeError(e));
    } finally {
      setGuardando(false);
    }
  }

  return (
    <PlantillaAdmin titulo="Mi perfil">
      {exito && <Alerta variante="success" texto={exito} />}
      {error && <Alerta texto={error} />}
      {/* El formulario se monta solo cuando ya hay usuario, así parte con sus datos */}
      {usuario && (
        <FormularioEditarUsuario key={usuario.id} usuario={usuario} onGuardar={guardar} guardando={guardando} />
      )}
    </PlantillaAdmin>
  );
}
