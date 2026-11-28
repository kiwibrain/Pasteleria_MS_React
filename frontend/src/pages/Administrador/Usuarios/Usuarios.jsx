import { useEffect, useState } from 'react';
import NavbarAdmin from '../../../components/NavbarAdmin';
import {
  obtenerUsuarios,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario
} from '../../../api/usuarioAdminApi';

const formInicial = {
  nombre: '',
  apellido: '',
  edad: '',
  email: '',
  password: '',
  rol: 'CLIENTE',
  estado: 'Activo'
};

function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [usuarioEditandoId, setUsuarioEditandoId] = useState(null);
  const [formData, setFormData] = useState(formInicial);

  const cargarUsuarios = async () => {
    setCargando(true);
    try {
      const data = await obtenerUsuarios();
      setUsuarios(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error al cargar usuarios:', error);
      if (window.M) window.M.toast({ html: 'Error al obtener usuarios' });
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const abrirModalCrear = () => {
    setUsuarioEditandoId(null);
    setFormData(formInicial);
    setModalAbierto(true);
  };

  const abrirModalEditar = (user) => {
    const id = user.idUsuario ?? user.id;
    setUsuarioEditandoId(id);
    setFormData({
      nombre: user.nombre ?? user.nombres ?? '',
      apellido: user.apellido ?? user.apellidos ?? '',
      edad: user.edad ?? '',
      email: user.email ?? '',
      password: '',
      rol: (user.rol || 'CLIENTE').toUpperCase(),
      estado: user.estado || 'Activo'
    });
    setModalAbierto(true);
  };

  const handleGuardar = async (e) => {
    e.preventDefault();

    if (!formData.nombre.trim() || !formData.apellido.trim() || !formData.email.trim()) {
      if (window.M) window.M.toast({ html: 'Complete nombre, apellido y email' });
      return;
    }

    if (!usuarioEditandoId && !formData.password.trim()) {
      if (window.M) window.M.toast({ html: 'Ingrese una contraseña para el nuevo usuario' });
      return;
    }

    const payload = {
      nombre: formData.nombre.trim(),
      apellido: formData.apellido.trim(),
      edad: Number(formData.edad) || 18,
      email: formData.email.trim(),
      rol: formData.rol,
      estado: formData.estado
    };

    if (formData.password.trim()) {
      payload.password = formData.password.trim();
    }

    try {
      if (usuarioEditandoId) {
        await actualizarUsuario(usuarioEditandoId, payload);
        if (window.M) window.M.toast({ html: 'Usuario actualizado' });
      } else {
        await crearUsuario(payload);
        if (window.M) window.M.toast({ html: 'Usuario creado' });
      }
      setModalAbierto(false);
      await cargarUsuarios();
    } catch (error) {
      console.error('Error al guardar usuario:', error);
      if (window.M) window.M.toast({ html: 'Error al guardar usuario' });
    }
  };

  const handleEliminar = async (user) => {
    const id = user.idUsuario ?? user.id;
    const nombre = user.nombre ?? user.nombres ?? user.email;
    if (!window.confirm(`¿Eliminar al usuario "${nombre}"?`)) return;

    try {
      await eliminarUsuario(id);
      if (window.M) window.M.toast({ html: 'Usuario eliminado' });
      await cargarUsuarios();
    } catch (error) {
      console.error('Error al eliminar usuario:', error);
      if (window.M) window.M.toast({ html: 'No se pudo eliminar el usuario' });
    }
  };

  return (
    <>
      <NavbarAdmin />
      <main className="container" style={{ marginTop: '30px', marginBottom: '50px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <h3 className="header grey-text text-darken-3" style={{ margin: 0 }}>Gestión de Usuarios</h3>
          <button
            type="button"
            className="btn pink darken-1 waves-effect waves-light"
            onClick={abrirModalCrear}
          >
            <i className="material-icons left">person_add</i>Nuevo Usuario
          </button>
        </div>

        <div className="card" style={{ padding: '20px', marginTop: '20px' }}>
          {cargando ? (
            <p className="center-align">Cargando usuarios...</p>
          ) : (
            <table className="striped highlight responsive-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre(s)</th>
                  <th>Apellido(s)</th>
                  <th>Edad</th>
                  <th>Email</th>
                  <th>Rol</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.map((user) => {
                  const id = user.idUsuario ?? user.id;
                  const activo = (user.estado || '').toLowerCase() === 'activo';
                  const rol = (user.rol || 'CLIENTE').toUpperCase();
                  return (
                    <tr key={id}>
                      <td>#{id}</td>
                      <td><strong>{user.nombre ?? user.nombres}</strong></td>
                      <td>{user.apellido ?? user.apellidos}</td>
                      <td>{user.edad}</td>
                      <td>{user.email}</td>
                      <td>
                        <span className={`new badge ${rol === 'ADMIN' ? 'indigo' : 'blue-grey'}`} data-badge-caption="">
                          {rol}
                        </span>
                      </td>
                      <td>
                        <span className={`new badge ${activo ? 'green' : 'grey'}`} data-badge-caption="">
                          {user.estado || 'Activo'}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn-small blue-grey darken-1 waves-effect waves-light"
                          style={{ marginRight: '6px' }}
                          title="Editar"
                          onClick={() => abrirModalEditar(user)}
                        >
                          <i className="material-icons">edit</i>
                        </button>
                        <button
                          type="button"
                          className="btn-small red darken-1 waves-effect waves-light"
                          title="Eliminar"
                          onClick={() => handleEliminar(user)}
                        >
                          <i className="material-icons">delete</i>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {modalAbierto && (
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
            <div className="card" style={{ width: '100%', maxWidth: '520px', padding: '24px', margin: 0 }}>
              <h5 style={{ marginTop: 0 }}>
                {usuarioEditandoId ? 'Editar Usuario' : 'Registrar Nuevo Usuario'}
              </h5>
              <form onSubmit={handleGuardar}>
                <div className="row" style={{ marginBottom: 0 }}>
                  <div className="col s12 m6">
                    <label>Nombre(s)</label>
                    <input
                      type="text"
                      value={formData.nombre}
                      onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col s12 m6">
                    <label>Apellido(s)</label>
                    <input
                      type="text"
                      value={formData.apellido}
                      onChange={(e) => setFormData({ ...formData, apellido: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col s12 m4">
                    <label>Edad</label>
                    <input
                      type="number"
                      min="1"
                      max="110"
                      value={formData.edad}
                      onChange={(e) => setFormData({ ...formData, edad: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col s12 m8">
                    <label>Email</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col s12">
                    <label>
                      Contraseña {usuarioEditandoId ? '(dejar vacío para mantener la actual)' : ''}
                    </label>
                    <input
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      required={!usuarioEditandoId}
                    />
                  </div>
                  <div className="col s12 m6" style={{ marginTop: '10px' }}>
                    <label>Rol</label>
                    <select
                      className="browser-default"
                      value={formData.rol}
                      onChange={(e) => setFormData({ ...formData, rol: e.target.value })}
                    >
                      <option value="CLIENTE">CLIENTE</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  </div>
                  <div className="col s12 m6" style={{ marginTop: '10px' }}>
                    <label>Estado</label>
                    <select
                      className="browser-default"
                      value={formData.estado}
                      onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
                    >
                      <option value="Activo">Activo</option>
                      <option value="Inactivo">Inactivo</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
                  <button
                    type="button"
                    className="btn-flat"
                    onClick={() => setModalAbierto(false)}
                  >
                    Cancelar
                  </button>
                  <button type="submit" className="btn pink darken-1">
                    Guardar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </>
  );
}

export default Usuarios;