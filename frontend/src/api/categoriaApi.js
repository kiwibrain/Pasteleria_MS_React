import { request } from "./usuario";

export const obtenerCategorias = () => request("/categorias");
export const crearCategoria = (categoria) => request("/categorias", "POST", categoria);
export const actualizarCategoria = (id, categoria) => request(`/categorias/${id}`, "PUT", categoria);
export const eliminarCategoria = (id) => request(`/categorias/${id}`, "DELETE");