import { useEffect, useState } from 'react';
import NavbarAdmin from '../../../components/NavbarAdmin';
import { obtenerBoletas } from '../../../api/boletaApi';
import { obtenerProducto } from '../../../api/productoApi';

function Reportes() {
  const [cargando, setCargando] = useState(true);
  const [resumen, setResumen] = useState({
    ingresosTotales: 0,
    totalBoletasValidas: 0,
    boletasCompletadas: 0,
    unidadesVendidas: 0,
    masVendidos: []
  });

  useEffect(() => {
    const cargarReportes = async () => {
      setCargando(true);
      try {
        const [boletasData, productosData] = await Promise.all([
          obtenerBoletas(),
          obtenerProducto()
        ]);

        const boletas = Array.isArray(boletasData) ? boletasData : [];
        const productos = Array.isArray(productosData) ? productosData : [];

        const mapaCategorias = {};
        productos.forEach((p) => {
          const idProd = p.idProducto ?? p.id;
          const catNombre =
            p.categoria?.nombre_categoria ??
            p.categoria?.nombreCategoria ??
            'General';
          if (idProd != null) {
            mapaCategorias[idProd] = catNombre;
          }
        });

        const boletasValidas = boletas.filter((b) => b.estado !== 'Cancelado');
        const boletasCompletadas = boletas.filter((b) => b.estado === 'Completado').length;
        const ingresosTotales = boletasValidas.reduce(
          (acc, b) => acc + Number(b.total || 0),
          0
        );

        let unidadesVendidas = 0;
        const conteoProductos = {};

        boletasValidas.forEach((b) => {
          const detalles = Array.isArray(b.detalles) ? b.detalles : [];
          detalles.forEach((det) => {
            const cant = Number(det.cantidad || 0);
            unidadesVendidas += cant;

            const prod = det.producto || {};
            const idProd = prod.idProducto ?? prod.id ?? det.idProducto ?? det.nombreProducto;
            const nombreProd = prod.nombreProducto ?? det.nombreProducto ?? 'Producto';
            const categoriaProd =
              prod.categoria?.nombre_categoria ??
              prod.categoria?.nombreCategoria ??
              mapaCategorias[idProd] ??
              'Pastelería';

            if (!conteoProductos[idProd]) {
              conteoProductos[idProd] = {
                id: idProd,
                nombre: nombreProd,
                categoria: categoriaProd,
                unidades: 0
              };
            }
            conteoProductos[idProd].unidades += cant;
          });
        });

        const masVendidos = Object.values(conteoProductos)
          .sort((a, b) => b.unidades - a.unidades)
          .slice(0, 5);

        setResumen({
          ingresosTotales,
          totalBoletasValidas: boletasValidas.length,
          boletasCompletadas,
          unidadesVendidas,
          masVendidos
        });
      } catch (error) {
        console.error('Error al cargar reportes:', error);
        if (window.M) window.M.toast({ html: 'Error al calcular reportes' });
      } finally {
        setCargando(false);
      }
    };

    cargarReportes();
  }, []);

  return (
    <>
      <NavbarAdmin />
      <main className="container" style={{ marginTop: '30px', marginBottom: '50px' }}>
        <h3 className="header grey-text text-darken-3">Reportes del Mes</h3>

        {cargando ? (
          <p className="center-align">Calculando métricas...</p>
        ) : (
          <>
            <div className="row">
              <div className="col s12 m6">
                <div className="card-panel center-align">
                  <i className="material-icons large pink-text text-darken-1">trending_up</i>
                  <h5>Ingresos Totales</h5>
                  <h3 className="grey-text text-darken-3">
                    ${resumen.ingresosTotales.toLocaleString('es-CL')}
                  </h3>
                  <p className="green-text">
                    {resumen.boletasCompletadas} completados de {resumen.totalBoletasValidas} pedidos activos
                  </p>
                </div>
              </div>

              <div className="col s12 m6">
                <div className="card-panel center-align">
                  <i className="material-icons large pink-text text-darken-1">cake</i>
                  <h5>Productos Vendidos</h5>
                  <h3 className="grey-text text-darken-3">{resumen.unidadesVendidas}</h3>
                  <p className="green-text">Unidades totales registradas en boletas</p>
                </div>
              </div>
            </div>

            <div className="card" style={{ padding: '20px' }}>
              <h5>Productos Más Vendidos</h5>
              {resumen.masVendidos.length === 0 ? (
                <p className="grey-text">Aún no hay productos vendidos registrados.</p>
              ) : (
                <ul className="collection">
                  {resumen.masVendidos.map((item) => (
                    <li key={item.id} className="collection-item avatar">
                      <i className="material-icons circle pink darken-1">star</i>
                      <span className="title">
                        <strong>{item.nombre}</strong>
                      </span>
                      <p>
                        Categoría: {item.categoria} <br />
                        {item.unidades} {item.unidades === 1 ? 'unidad vendida' : 'unidades vendidas'}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
      </main>
    </>
  );
}

export default Reportes;