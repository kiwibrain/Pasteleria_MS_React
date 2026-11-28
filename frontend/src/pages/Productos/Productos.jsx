import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { obtenerProducto } from '../../api/productoApi';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import estilo from './Productos.module.css';

const Productos = () => {
  const navigate = useNavigate();
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    obtenerProducto()
      .then((data) => {
        setProductos(data || []);
      })
      .catch((err) => {
        console.error(err.message);
        setError("No se pudieron cargar los productos desde el servidor.");
      })
      .finally(() => {
        setCargando(false);
      });
  }, []);

  const verDetalles = (producto) => {
    navigate(`/producto?id=${producto.idProducto}`);
  };

  const guardar = (producto) => {
    const LLAVE = "carrito-pasteleria";
    let carrito = JSON.parse(localStorage.getItem(LLAVE)) || [];

    const existe = carrito.find((item) => item.id === producto.idProducto);
    if (existe) {
      existe.cantidad = (existe.cantidad || 1) + 1;
    } else {
      carrito.push({
        id: producto.idProducto,
        titulo: producto.nombreProducto,
        precio: producto.precioProducto,
        imagen: producto.imagen,
        cantidad: 1
      });
    }

    localStorage.setItem(LLAVE, JSON.stringify(carrito));

    if (window.M && window.M.toast) {
      window.M.toast({ html: `¡${producto.nombreProducto} agregado al carrito!` });
    }
  };

  return (
    <>
      <Navbar />
      <main>
        <div className="container">
          <h2 className="center-align">Nuestros Productos</h2>

          {cargando && <p className="center-align">Cargando productos...</p>}
          {error && <p className="center-align red-text">{error}</p>}

          {!cargando && !error && (
            <section id="productos" className={estilo.seccionProductos}>
              <div className="row">
                {productos.length === 0 ? (
                  <p className="center-align">No hay productos registrados.</p>
                ) : (
                  productos.map((producto) => (
                    <div key={producto.idProducto} className="col s12 m6 l4">
                      <div className="card hoverable">
                        <div className="card-image">
                          <img
                            src={producto.imagen}
                            alt={producto.nombreProducto}
                            loading="lazy"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = '/images/placeholder.webp';
                            }}
                          />
                          <span className={estilo.badgeCategoria}>
                            {producto.categoria?.nombre_categoria || 'General'}
                          </span>
                          <span className="card-title">{producto.nombreProducto}</span>
                        </div>

                        <div className="card-content">
                          <p className={estilo.codigoProducto}>Código: {producto.codigoProducto}</p>
                          <p className={estilo.descripcionProducto}>{producto.descripcionProducto}</p>
                          <p className={estilo.precioProducto}>
                            ${Number(producto.precioProducto).toLocaleString('es-CL')} CLP
                          </p>
                        </div>

                        <div className="card-action">
                          <a
                            href="#!"
                            className="waves-effect waves-light btn pink darken-1"
                            onClick={(e) => {
                              e.preventDefault();
                              verDetalles(producto);
                            }}
                          >
                            Detalles
                          </a>
                          <a
                            href="#!"
                            className="right waves-effect waves-light light-blue lighten-5 black-text btn btn-agregar"
                            onClick={(e) => {
                              e.preventDefault();
                              guardar(producto);
                            }}
                          >
                            Agregar
                          </a>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
};

export default Productos;