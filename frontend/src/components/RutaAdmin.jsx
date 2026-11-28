import { Navigate } from "react-router-dom";
import { estaLogueado } from "../auth/auth";

function RutaAdmin({ children }) {
    const usuario = JSON.parse(localStorage.getItem("UsuarioActivo") || "null");
    if (!estaLogueado() || usuario?.rol !== "ADMIN") {
        return <Navigate to="/inicio-sesion" replace />;
    }
    return children;
}

export default RutaAdmin;