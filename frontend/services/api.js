import axios from 'axios';

// IP local de la computadora donde corre el backend
const BASE_URL = 'http://192.168.1.14:8080/api/productos';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

export const listarProductos = ()           => api.get('');
export const buscarProducto  = (id)         => api.get(`/${id}`);
export const buscarPorNombre = (nombre)     => api.get(`/buscar?nombre=${nombre}`);
export const crearProducto   = (producto)   => api.post('', producto);
export const actualizarProducto = (id, p)  => api.put(`/${id}`, p);
export const eliminarProducto   = (id)     => api.delete(`/${id}`);
