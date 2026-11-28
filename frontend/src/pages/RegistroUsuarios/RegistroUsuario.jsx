import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import Alerta from '../../components/Alerta';
import { registro } from '../../api/authApi';

const RegistroUsuario = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    nombre: '',
    apellido: '',
    edad: '',
    email: '',
    password: '',
    passConfirm: ''
  });

  const [alertas, setAlertas] = useState([]);
  const [tipoAlerta, setTipoAlerta] = useState('');
  const [cargando, setCargando] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const intentarRegistrarUsuario = async (e) => {
    e.preventDefault();
    const mensajesErrores = [];
    const regexEmail = new RegExp('.*@(gmail.com|profesor.duoc.cl|duoc.cl)');

    if (!formData.nombre.trim()) {
      mensajesErrores.push('Nombre requerido');
    } else if (formData.nombre.trim().length > 100) {
      mensajesErrores.push('Nombre demasiado largo');
    }

    if (!formData.apellido.trim()) {
      mensajesErrores.push('Apellido requerido');
    } else if (formData.apellido.trim().length > 100) {
      mensajesErrores.push('Apellido demasiado largo');
    }

    const edadNum = Number(formData.edad);
    if (!formData.edad || edadNum <= 0 || edadNum > 110) {
      mensajesErrores.push('Edad no aceptada');
    }

    if (!formData.email.trim()) {
      mensajesErrores.push('Email requerido');
    } else if (!regexEmail.test(formData.email.trim())) {
      mensajesErrores.push('Email no aceptado (debe ser @gmail.com, @profesor.duoc.cl o @duoc.cl)');
    }

    if (formData.password.length < 4 || formData.password.length > 10) {
      mensajesErrores.push('La contraseña debe tener entre 4 y 10 caracteres');
    }

    if (formData.password !== formData.passConfirm) {
      mensajesErrores.push('La contraseña es diferente en ambos campos');
    }

    if (mensajesErrores.length > 0) {
      setAlertas(mensajesErrores);
      setTipoAlerta('error');
      if (window.M) window.M.toast({ html: mensajesErrores.join(' / ') });
      return;
    }

    setCargando(true);
    try {
      await registro(
        formData.nombre.trim(),
        formData.apellido.trim(),
        edadNum,
        formData.email.trim(),
        formData.password,
        formData.passConfirm
      );

      setAlertas([`Usuario ${formData.nombre.trim()} registrado correctamente`]);
      setTipoAlerta('success');
      if (window.M) window.M.toast({ html: `Registrado usuario ${formData.nombre.trim()}` });

      setFormData({
        nombre: '',
        apellido: '',
        edad: '',
        email: '',
        password: '',
        passConfirm: ''
      });

      setTimeout(() => {
        navigate('/inicio-sesion');
      }, 1500);
    } catch (error) {
      console.error('Error al registrar usuario:', error);
      setAlertas(['No se pudo registrar el usuario. Verifique si el correo ya está en uso.']);
      setTipoAlerta('error');
      if (window.M) window.M.toast({ html: 'Error al registrar usuario' });
    } finally {
      setCargando(false);
    }
  };

  return (
    <>
      <Navbar />

      <main>
        <section id="formulario">
          <div className="container" style={{ paddingTop: '40px', paddingBottom: '40px' }}>
            <h3>Registrarse</h3>

            <Alerta mensajes={alertas} tipo={tipoAlerta} />

            <form id="formularioRegistro" onSubmit={intentarRegistrarUsuario}>
              <div className="row">
                <div className="col s12 m6">
                  <div className="input-field">
                    <label htmlFor="txtNombre">Nombre(s):</label>
                    <input
                      id="txtNombre"
                      name="nombre"
                      type="text"
                      className="validate"
                      value={formData.nombre}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="col s12 m6">
                  <div className="input-field">
                    <label htmlFor="txtApellido">Apellido(s):</label>
                    <input
                      id="txtApellido"
                      name="apellido"
                      type="text"
                      className="validate"
                      value={formData.apellido}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="col s12 m6">
                  <div className="input-field">
                    <label htmlFor="numEdad">Edad:</label>
                    <input
                      id="numEdad"
                      name="edad"
                      type="number"
                      className="validate"
                      value={formData.edad}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="col s12 m6">
                  <div className="input-field">
                    <label htmlFor="txtEmail">Email:</label>
                    <input
                      id="txtEmail"
                      name="email"
                      type="email"
                      className="validate"
                      value={formData.email}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="col s12 m6">
                  <div className="input-field">
                    <label htmlFor="txtPassword">Contraseña:</label>
                    <input
                      id="txtPassword"
                      name="password"
                      type="password"
                      className="validate"
                      value={formData.password}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="col s12 m6">
                  <div className="input-field">
                    <label htmlFor="txtPassConfirm">Confirme Contraseña:</label>
                    <input
                      id="txtPassConfirm"
                      name="passConfirm"
                      type="password"
                      className="validate"
                      value={formData.passConfirm}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="col s12 m12 contenedor-btn" style={{ marginTop: '20px' }}>
                  <button type="submit" className="btn btn-success" disabled={cargando}>
                    {cargando ? 'Registrando...' : 'Registrarse'}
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
};

export default RegistroUsuario;