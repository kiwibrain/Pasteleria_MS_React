import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import Alerta from '../../components/Alerta';
import { login } from '../../api/authApi';
import { guardarToken } from '../../auth/auth';

const decodificarPayloadJwt = (token) => {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(base64));
  } catch {
    return {};
  }
};

function InicioSesion() {
  const navigate = useNavigate();

  const [userAuthData, setUserAuthData] = useState({ inputEmail: '', inputPass: '' });
  const [alertas, setAlertas] = useState([]);
  const [tipoAlerta, setTipoAlerta] = useState('');
  const [cargando, setCargando] = useState(false);

  function handleUserEvent(e) {
    const { name, value } = e.target;
    setUserAuthData((prev) => ({ ...prev, [name]: value }));
  }

  async function inicioSesion(e) {
    e.preventDefault();

    const email = userAuthData.inputEmail.trim();
    const password = userAuthData.inputPass.trim();
    const errores = [];

    if (!email) errores.push('Email vacío');
    if (!password) errores.push('Contraseña vacía');

    if (errores.length > 0) {
      setAlertas(errores);
      setTipoAlerta('error');
      return;
    }

    setCargando(true);
    try {
      const respuestaHTTP = await login(email, password);
      const token = respuestaHTTP?.token;

      if (!token) {
        throw new Error('Token no recibido del servidor');
      }

      guardarToken(token);

      const payload = decodificarPayloadJwt(token);
      const rolDetectado = (
        respuestaHTTP?.rol ||
        payload?.rol ||
        payload?.role ||
        (email.toLowerCase() === 'admin@duoc.cl' ? 'ADMIN' : 'CLIENTE')
      ).toUpperCase();

      const usuarioActivo = {
        email: respuestaHTTP?.email || payload?.sub || email,
        nombre: respuestaHTTP?.nombre || (rolDetectado === 'ADMIN' ? 'Administrador' : email.split('@')[0]),
        rol: rolDetectado,
      };

      localStorage.setItem('UsuarioActivo', JSON.stringify(usuarioActivo));

      setAlertas([`Inicio de sesión correcto: ${usuarioActivo.nombre}`]);
      setTipoAlerta('success');

      if (window.M && window.M.toast) {
        window.M.toast({ html: `Saludos ${usuarioActivo.nombre}` });
      }

      if (rolDetectado === 'ADMIN') {
        navigate('/admin');
      } else {
        navigate('/');
      }
    } catch (error) {
      console.error('Error al iniciar sesión:', error);
      setAlertas(['Credenciales incorrectas o error de conexión con el servidor']);
      setTipoAlerta('error');
      if (window.M && window.M.toast) {
        window.M.toast({ html: 'Acceso negado' });
      }
    } finally {
      setCargando(false);
    }
  }

  return (
    <>
      <Navbar />
      <main>
        <section id="formulario">
          <div className="container">
            <h3>Iniciar sesión</h3>

            <Alerta mensajes={alertas} tipo={tipoAlerta} />

            <form id="formularioInicio" onSubmit={inicioSesion}>
              <div className="row">
                <div className="col s12 m6">
                  <div className="contenedor-input">
                    <label htmlFor="txtEmail">Email:</label>
                    <input
                      id="txtEmail"
                      name="inputEmail"
                      className="form-control"
                      type="text"
                      placeholder="Ingrese su email"
                      value={userAuthData.inputEmail}
                      onChange={handleUserEvent}
                    />
                  </div>
                </div>

                <div className="col s12 m6">
                  <div className="contenedor-input">
                    <label htmlFor="txtPassword">Contraseña:</label>
                    <input
                      id="txtPassword"
                      name="inputPass"
                      className="form-control"
                      type="password"
                      placeholder="Ingrese su contraseña"
                      value={userAuthData.inputPass}
                      onChange={handleUserEvent}
                    />
                  </div>
                </div>

                <div className="col s12 m6 contenedor-btn">
                  <button type="submit" className="btn btn-success" disabled={cargando}>
                    {cargando ? 'Ingresando...' : 'Ingresar'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

export default InicioSesion;