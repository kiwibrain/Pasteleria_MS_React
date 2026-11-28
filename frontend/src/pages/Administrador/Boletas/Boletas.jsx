import { useEffect, useState } from 'react';
import NavbarAdmin from '../../../components/NavbarAdmin';
import { obtenerBoletas, actualizarEstadoBoleta } from '../../../api/boletaApi';

const formatearFecha = (fechaHora) => {
  if (!fechaHora) return '-';
  if (Array.isArray(fechaHora)) {
    const [y, m, d, h = 0, min = 0] = fechaHora;
    const pad = (n) => String(n).padStart(2, '0');
    return `${y}-${pad(m)}-${pad(d)} ${pad(h)}:${pad(min)}`;
  }
  return String(fechaHora).replace('T', ' ').slice(0, 16);
};

function Boletas() {
  const [boletas, setBoletas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [boletaDetalle, setBoletaDetalle] = useState(null);

  const cargarBoletas = async () => {
    setCargando(true);
    try {
      const data = await obtenerBoletas();
      setBoletas(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error al cargar boletas:', error);
      if (window.M) window.M.toast({ html: 'Error al obtener boletas' });
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarBoletas();
  }, []);

  const handleCambioEstado = async (boleta, nuevoEstado) => {
    const id = boleta.idBoleta ?? boleta.id;
    try {
      await actualizarEstadoBoleta(id, nuevoEstado);
      setBoletas((prev) =>
        prev.map((b) => ((b.idBoleta ?? b.id) === id ? { ...b, estado: nuevoEstado } : b))
      );
      if (boletaDetalle && (boletaDetalle.idBoleta ?? boletaDetalle.id) === id) {
        setBoletaDetalle((prev) => ({ ...prev, estado: nuevoEstado }));
      }
      if (window.M) window.M.toast({ html: `Estado actualizado a ${nuevoEstado}` });
    } catch (error) {
      console.error('Error al actualizar estado de boleta:', error);
      if (window.M) window.M.toast({ html: 'No se pudo actualizar el estado' });
    }
  };

  return (
    <>
      <NavbarAdmin />
      <main className="container" style={{ marginTop: '30px', marginBottom: '50px' }}>
        <h3 className="header grey-text text-darken-3">Pedidos / Boletas</h3>

        <div className="card" style={{ padding: '20px', marginTop: '20px' }}>
          {cargando ? (
            <p className="center-align">Cargando boletas...</p>
          ) : boletas.length === 0 ? (
            <p className="center-align">No hay boletas registradas.</p>
          ) : (
            <table className="striped highlight responsive-table">
              <thead>
                <tr>
                  <th>N° Boleta</th>
                  <th>Cliente</th>
                  <th>Fecha y hora</th>
                  <th>Total</th>
                  <th>Estado</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody>
                {boletas.map((receipt) => {
                  const id = receipt.idBoleta ?? receipt.id;
                  const codigo = receipt.codigoBoleta || `#${id}`;
                  const cliente = receipt.usuario
                    ? `${receipt.usuario.nombre || ''} ${receipt.usuario.apellido || ''}`.trim() || receipt.usuario.email
                    : 'Cliente';

                  return (
                    <tr key={id}>
                      <td><strong>{codigo}</strong></td>
                      <td>{cliente}</td>
                      <td>{formatearFecha(receipt.fechaHora)}</td>
                      <td>${Number(receipt.total || 0).toLocaleString('es-CL')}</td>
                      <td>
                        <span
                          className={`new badge ${
                            receipt.estado === 'Completado'
                              ? 'green'
                              : receipt.estado === 'Pendiente'
                                ? 'orange'
                                : 'red'
                          }`}
                          data-badge-caption=""
                        >
                          {receipt.estado}
                        </span>
                      </td>
                      <td style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <select
                          className="browser-default"
                          style={{ width: '130px', height: '32px', padding: '2px 6px' }}
                          value={receipt.estado}
                          onChange={(e) => handleCambioEstado(receipt, e.target.value)}
                        >
                          <option value="Pendiente">Pendiente</option>
                          <option value="Completado">Completado</option>
                          <option value="Cancelado">Cancelado</option>
                        </select>
                        <button
                          type="button"
                          className="btn-small blue-grey darken-1 waves-effect waves-light"
                          title="Ver detalle"
                          onClick={() => setBoletaDetalle(receipt)}
                        >
                          <i className="material-icons">visibility</i>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {boletaDetalle && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(0,0,0,0.5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1000,
              padding: '15px'
            }}
          >
            <div className="card" style={{ width: '100%', maxWidth: '620px', padding: '24px', margin: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h5 style={{ margin: 0 }}>
                  Detalle Boleta {boletaDetalle.codigoBoleta || `#${boletaDetalle.idBoleta ?? boletaDetalle.id}`}
                </h5>
                <span
                  className={`new badge ${
                    boletaDetalle.estado === 'Completado'
                      ? 'green'
                      : boletaDetalle.estado === 'Pendiente'
                        ? 'orange'
                        : 'red'
                  }`}
                  data-badge-caption=""
                >
                  {boletaDetalle.estado}
                </span>
              </div>

              <p style={{ marginTop: '12px', marginBottom: '4px' }}>
                <strong>Cliente:</strong>{' '}
                {boletaDetalle.usuario
                  ? `${boletaDetalle.usuario.nombre || ''} ${boletaDetalle.usuario.apellido || ''} (${boletaDetalle.usuario.email || ''})`
                  : 'Cliente'}
              </p>
              <p style={{ marginTop: 0, marginBottom: '16px' }}>
                <strong>Fecha:</strong> {formatearFecha(boletaDetalle.fechaHora)}
              </p>

              <table className="striped">
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Cant.</th>
                    <th>Precio Unit.</th>
                    <th>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {(boletaDetalle.detalles || []).length === 0 ? (
                    <tr>
                      <td colSpan="4" className="center-align">Sin detalles registrados</td>
                    </tr>
                  ) : (
                    boletaDetalle.detalles.map((det, idx) => (
                      <tr key={det.idDetalle ?? det.id ?? idx}>
                        <td>{det.producto?.nombreProducto ?? det.nombreProducto ?? 'Producto'}</td>
                        <td>{det.cantidad}</td>
                        <td>${Number(det.precioUnitario || 0).toLocaleString('es-CL')}</td>
                        <td>${Number(det.subtotal || 0).toLocaleString('es-CL')}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>

              <h5 className="right-align" style={{ marginTop: '18px' }}>
                Total: <strong>${Number(boletaDetalle.total || 0).toLocaleString('es-CL')}</strong>
              </h5>

              <div className="right-align" style={{ marginTop: '15px' }}>
                <button
                  type="button"
                  className="btn blue-grey darken-1"
                  onClick={() => setBoletaDetalle(null)}
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </>
  );
}

export default Boletas;