import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { buscarProducto } from '../../api/productoApi';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';

const normalizarProducto = (data) => {
  if (!data) return null;
  const rawImg = data.imagen || '';
  const imagen = rawImg
    ? rawImg.startsWith('/') || rawImg.startsWith('http')
      ? rawImg
      : `/${rawImg}`
    : '/images/placeholder.webp';

  return {
    id: data.idProducto ?? data.id,
    codigo: data.codigoProducto ?? data.codigo ?? '',
    titulo: data.nombreProducto ?? data.titulo ?? '',
    precio: Number(data.precioProducto ?? data.precio ?? 0),
    precio_formateado: data.precio_formateado ?? null,
    descripcion: data.descripcionProducto ?? data.descripcion ?? 'Sin descripción disponible.',
    ingredientes: data.ingredientesProductos ?? data.ingredientes ?? [],
    imagen,
  };
};

const Producto = () => {
  const [searchParams] = useSearchParams();
  const id = searchParams.get('id');

  const [producto, setProducto] = useState(null);
  const [cantidad, setCantidad] = useState(1);
  const [cargando, setCargando] = useState(Boolean(id));
  const [error, setError] = useState(null);

  // Cargar datos desde el backend usando el id de la URL
  useEffect(() => {
    if (!id) return;

    buscarProducto(id)
      .then((data) => {
        setProducto(normalizarProducto(data));
        setError(null);
      })
      .catch((err) => {
        console.error("Error al cargar el producto:", err.message);
        setError("Producto no encontrado.");
      })
      .finally(() => {
        setCargando(false);
      });
  }, [id]);

  // Inicializar componentes interactivos de Materialize una vez que el producto esté cargado
  useEffect(() => {
    if (producto && typeof window !== 'undefined' && window.M) {
      const elemsColl = document.querySelectorAll('.collapsible');
      window.M.Collapsible.init(elemsColl, {});

      const elemsBox = document.querySelectorAll('.materialboxed');
      window.M.Materialbox.init(elemsBox, {});
    }
  }, [producto]);

  const guardarCarrito = () => {
    const cant = parseInt(cantidad, 10);

    if (!cant || cant <= 0) {
      if (window.M && window.M.toast) {
        window.M.toast({ html: "Por favor ingresa una cantidad válida" });
      } else {
        alert("Por favor ingresa una cantidad válida");
      }
      return;
    }

    if (!producto || producto.id == null) return;

    const LLAVE = "carrito-pasteleria";
    const carritoGuardado = JSON.parse(localStorage.getItem(LLAVE)) || [];
    const carrito = carritoGuardado.filter((item) => item && item.id != null && item.titulo);

    const existe = carrito.find((item) => String(item.id) === String(producto.id));
    if (existe) {
      existe.cantidad = (Number(existe.cantidad) || 1) + cant;
    } else {
      carrito.push({
        id: producto.id,
        codigo: producto.codigo,
        titulo: producto.titulo,
        precio: producto.precio,
        imagen: producto.imagen,
        cantidad: cant,
      });
    }

    localStorage.setItem(LLAVE, JSON.stringify(carrito));

    if (window.M && window.M.toast) {
      window.M.toast({ html: `¡Se agregaron ${cant} ${producto.titulo} al carrito!` });
    } else {
      alert(`¡Se agregaron ${cant} ${producto.titulo} al carrito!`);
    }
  };

  const formatearPrecio = (prod) => {
    if (prod.precio_formateado) return prod.precio_formateado;
    return `$${Number(prod.precio || 0).toLocaleString('es-CL')} CLP`;
  };

  if (!id) {
    return (
      <>
        <Navbar />
        <main>
          <div className="container" style={{ padding: '60px 0', textAlign: 'center' }}>
            <h4>No se especificó un producto.</h4>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (cargando) {
    return (
      <>
        <Navbar />
        <main>
          <div className="container" style={{ padding: '60px 0', textAlign: 'center' }}>
            <h5>Cargando detalle del producto...</h5>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (error || !producto) {
    return (
      <>
        <Navbar />
        <main>
          <div className="container" style={{ padding: '60px 0', textAlign: 'center' }}>
            <h4>{error || "Producto no encontrado"}</h4>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const ingredientesTexto = Array.isArray(producto.ingredientes)
    ? producto.ingredientes.join(', ')
    : producto.ingredientes || 'Sin información de ingredientes.';

  return (
    <>
      <Navbar />

      <main>
        <div className="container" style={{ paddingTop: '40px', paddingBottom: '60px' }}>
          <div className="row">
            {/* Imagen del producto */}
            <div className="col s12 m6">
              <img
                className="materialboxed responsive-img"
                width="650"
                src={producto.imagen}
                alt={producto.titulo}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = '/images/placeholder.webp';
                }}
              />
            </div>

            {/* Información del producto */}
            <div className="col s12 m6">
              <h3>{producto.titulo}</h3>
              <h5 className="precio" style={{ color: 'darkred', fontWeight: 'bold' }}>
                {formatearPrecio(producto)}
              </h5>

              {/* Input y Botón */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px', margin: '20px 0' }}>
                <div style={{ width: '70px' }}>
                  <input
                    id="txtCant"
                    className="form-control"
                    type="number"
                    value={cantidad}
                    min="1"
                    onChange={(e) => setCantidad(e.target.value)}
                    style={{ textAlign: 'center', marginBottom: 0 }}
                  />
                </div>
                <div>
                  <button
                    type="button"
                    className="waves-effect waves-light btn"
                    style={{ backgroundColor: '#8B4513', textTransform: 'uppercase' }}
                    onClick={guardarCarrito}
                  >
                    Añadir al carrito
                  </button>
                </div>
              </div>

              {/* Acordeón Collapsible con pestaña activa por defecto */}
              <ul className="collapsible" style={{ marginTop: '25px' }}>
                <li className="active">
                  <div className="collapsible-header">
                    <i className="material-icons">filter_drama</i>Descripción
                  </div>
                  <div className="collapsible-body" style={{ display: 'block', backgroundColor: '#FFF5E1' }}>
                    <span>{producto.descripcion}</span>
                  </div>
                </li>
                <li>
                  <div className="collapsible-header">
                    <i className="material-icons">place</i>Ingredientes
                  </div>
                  <div className="collapsible-body" style={{ backgroundColor: '#FFF5E1' }}>
                    <span>{ingredientesTexto}</span>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
};

export default Producto;