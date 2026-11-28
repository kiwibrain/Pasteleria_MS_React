import { request } from "./usuario";

export const obtenerBoletas = () => request("/boleta");
export const crearBoleta = (items) => request("/boleta", "POST", items);
export const actualizarEstadoBoleta = (id, estado) => request(`/boleta/${id}/estado`, "PUT", { estado });