import { request } from "./usuario";

export const obtenerUsuarios = () => request("/usuarios");
export const crearUsuario = (usuario) => request("/usuarios", "POST", usuario);
export const actualizarUsuario = (id, usuario) => request(`/usuarios/${id}`, "PUT", usuario);
export const eliminarUsuario = (id) => request(`/usuarios/${id}`, "DELETE");