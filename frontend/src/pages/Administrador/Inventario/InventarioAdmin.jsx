import { useEffect, useState } from "react";
import NavbarAdmin from "../../../components/NavbarAdmin";
import {
    obtenerProducto,
    agregarProducto,
    actualizarProducto,
    eliminarProducto
} from "../../../api/productoApi";
import { obtenerCategorias } from "../../../api/categoriaApi";

function InventarioAdmin() {
    const [productos, setProductos] = useState([]);
    const [categorias, setCategorias] = useState([]);
    const [cargando, setCargando] = useState(true);

    const [modalOpen, setModalOpen] = useState(false);
    const [editarId, setEditarId] = useState(null);

    const [formData, setFormData] = useState({
        codigoProducto: '',
        id_categoria: '',
        nombreProducto: '',
        imagen: '',
        precioProducto: '',
        descripcionProducto: '',
        ingredientesProductos: '',
        tiempoPreparacion: '',
        dificultad: 'Fácil',
        destacado: false
    });

    const cargarDatos = async () => {
        try {
            const [listaProductos, listaCategorias] = await Promise.all([
                obtenerProducto(),
                obtenerCategorias()
            ]);
            setProductos(listaProductos || []);
            setCategorias(listaCategorias || []);
        } catch (error) {
            console.error("Error al cargar inventario:", error);
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        cargarDatos();
    }, []);

    const handleCrear = () => {
        setEditarId(null);
        setFormData({
            codigoProducto: '',
            id_categoria: categorias.length > 0 ? String(categorias[0].id_categoria) : '',
            nombreProducto: '',
            imagen: '/images/',
            precioProducto: '',
            descripcionProducto: '',
            ingredientesProductos: '',
            tiempoPreparacion: '',
            dificultad: 'Fácil',
            destacado: false
        });
        setModalOpen(true);
    };

    const handleEditar = (prod) => {
        setEditarId(prod.idProducto);
        setFormData({
            codigoProducto: prod.codigoProducto || '',
            id_categoria: prod.categoria ? String(prod.categoria.id_categoria) : '',
            nombreProducto: prod.nombreProducto || '',
            imagen: prod.imagen || '',
            precioProducto: prod.precioProducto || '',
            descripcionProducto: prod.descripcionProducto || '',
            ingredientesProductos: Array.isArray(prod.ingredientesProductos)
                ? prod.ingredientesProductos.join(', ')
                : (prod.ingredientesProductos || ''),
            tiempoPreparacion: prod.tiempoPreparacion || '',
            dificultad: prod.dificultad || 'Fácil',
            destacado: Boolean(prod.destacado)
        });
        setModalOpen(true);
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({
            ...formData,
            [name]: type === 'checkbox' ? checked : value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const ingredientesArray = typeof formData.ingredientesProductos === 'string'
            ? formData.ingredientesProductos.split(',').map(i => i.trim()).filter(Boolean)
            : [];

        const payload = {
            codigoProducto: formData.codigoProducto.trim(),
            categoria: { id_categoria: Number(formData.id_categoria) },
            nombreProducto: formData.nombreProducto.trim(),
            imagen: formData.imagen.trim(),
            precioProducto: Number(formData.precioProducto),
            descripcionProducto: formData.descripcionProducto.trim(),
            ingredientesProductos: ingredientesArray,
            tiempoPreparacion: formData.tiempoPreparacion.trim() || '60 min',
            dificultad: formData.dificultad,
            destacado: formData.destacado
        };

        try {
            if (editarId !== null) {
                await actualizarProducto(editarId, payload);
            } else {
                await agregarProducto(payload);
            }
            setModalOpen(false);
            await cargarDatos();
        } catch (error) {
            console.error("Error al guardar producto:", error);
            alert("No se pudo guardar el producto. Verifica que hayas iniciado sesión como administrador y que exista una categoría seleccionada.");
        }
    };

    const handleEliminar = async (id) => {
        if (!window.confirm("¿Estás seguro de eliminar este producto del inventario?")) return;
        try {
            await eliminarProducto(id);
            await cargarDatos();
        } catch (error) {
            console.error("Error al eliminar producto:", error);
            alert("No se pudo eliminar el producto.");
        }
    };

    return (
        <>
            <NavbarAdmin />
            <main className="container" style={{ marginTop: '30px', marginBottom: '50px' }}>
                <div className="row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
                    <div>
                        <h3 className="header grey-text text-darken-3">Panel de Inventario</h3>
                    </div>
                    <div>
                        <button
                            onClick={handleCrear}
                            className="waves-effect waves-light btn pink darken-1"
                        >
                            <i className="material-icons left">add</i> Agregar Producto
                        </button>
                    </div>
                </div>

                <div className="card" style={{ padding: '20px', overflowX: 'auto' }}>
                    {cargando ? (
                        <p className="center-align">Cargando inventario...</p>
                    ) : (
                        <table className="striped highlight" style={{ width: '100%' }}>
                            <thead>
                                <tr>
                                    <th>Código</th>
                                    <th>Imagen</th>
                                    <th>Título</th>
                                    <th>Categoría</th>
                                    <th>Precio</th>
                                    <th>Destacado</th>
                                    <th className="center-align">Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {productos.map((prod) => (
                                    <tr key={prod.idProducto}>
                                        <td>{prod.codigoProducto}</td>
                                        <td>
                                            <img
                                                src={prod.imagen || '/images/placeholder.webp'}
                                                alt=""
                                                style={{
                                                    width: '45px', height: '45px',
                                                    objectFit: 'cover', borderRadius: '4px',
                                                    backgroundColor: '#e0e0e0', display: 'block'
                                                }}
                                                onError={(e) => {
                                                    e.target.onerror = null;
                                                    e.target.src = '/images/placeholder.webp';
                                                }}
                                            />
                                        </td>
                                        <td><strong>{prod.nombreProducto}</strong></td>
                                        <td>{prod.categoria?.nombre_categoria || 'Sin categoría'}</td>
                                        <td>${Number(prod.precioProducto || 0).toLocaleString('es-CL')} CLP</td>
                                        <td>
                                            {prod.destacado ? (
                                                <span className="new badge green" data-badge-caption="Sí" style={{ float: 'none', marginLeft: 0 }}></span>
                                            ) : (
                                                <span className="grey-text">No</span>
                                            )}
                                        </td>
                                        <td className="center-align">
                                            <button
                                                onClick={() => handleEditar(prod)}
                                                className="waves-effect waves-light btn-small indigo darken-1"
                                                style={{ marginRight: '8px' }}
                                            >
                                                Editar
                                            </button>
                                            <button
                                                onClick={() => handleEliminar(prod.idProducto)}
                                                className="waves-effect waves-light btn-small red darken-1"
                                            >
                                                Eliminar
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {productos.length === 0 && (
                                    <tr>
                                        <td colSpan="7" className="center-align grey-text">No hay productos registrados en el inventario.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    )}
                </div>

                {modalOpen && (
                    <div style={{
                        position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                        backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex',
                        justifyContent: 'center', alignItems: 'center', zIndex: 9999,
                        overflowY: 'auto', padding: '20px'
                    }}>
                        <div className="card" style={{ width: '100%', maxWidth: '700px', padding: '30px', maxHeight: '90vh', overflowY: 'auto' }}>
                            <h4 className="pink-text text-darken-1" style={{ marginTop: 0 }}>
                                {editarId !== null ? 'Editar Producto' : 'Agregar Nuevo Producto'}
                            </h4>

                            <form onSubmit={handleSubmit}>
                                <div className="row">
                                    <div className="input-field col s12 m6">
                                        <input
                                            id="codigoProducto"
                                            type="text"
                                            name="codigoProducto"
                                            value={formData.codigoProducto}
                                            onChange={handleChange}
                                            required
                                        />
                                        <label htmlFor="codigoProducto" className="active">Código</label>
                                    </div>
                                    <div className="col s12 m6" style={{ marginTop: '10px' }}>
                                        <label className="active" style={{ fontSize: '0.9rem' }}>Categoría</label>
                                        <select
                                            name="id_categoria"
                                            value={formData.id_categoria}
                                            onChange={handleChange}
                                            className="browser-default"
                                            required
                                            style={{ width: '100%', padding: '8px', marginTop: '5px', borderRadius: '4px', border: '1px solid #9e9e9e' }}
                                        >
                                            <option value="" disabled>Seleccione categoría</option>
                                            {categorias.map((cat) => (
                                                <option key={cat.id_categoria} value={cat.id_categoria}>
                                                    {cat.nombre_categoria}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="row">
                                    <div className="input-field col s12">
                                        <input
                                            id="nombreProducto"
                                            type="text"
                                            name="nombreProducto"
                                            value={formData.nombreProducto}
                                            onChange={handleChange}
                                            required
                                        />
                                        <label htmlFor="nombreProducto" className="active">Título del Producto</label>
                                    </div>
                                </div>

                                <div className="row">
                                    <div className="input-field col s12 m6">
                                        <input
                                            id="precioProducto"
                                            type="number"
                                            name="precioProducto"
                                            value={formData.precioProducto}
                                            onChange={handleChange}
                                            required
                                        />
                                        <label htmlFor="precioProducto" className="active">Precio (Ej: 45000)</label>
                                    </div>
                                    <div className="input-field col s12 m6">
                                        <input
                                            id="imagen"
                                            type="text"
                                            name="imagen"
                                            value={formData.imagen}
                                            onChange={handleChange}
                                        />
                                        <label htmlFor="imagen" className="active">Ruta de Imagen (Ej: /images/torta.jpg)</label>
                                    </div>
                                </div>

                                <div className="row">
                                    <div className="input-field col s12">
                                        <textarea
                                            id="descripcionProducto"
                                            name="descripcionProducto"
                                            value={formData.descripcionProducto}
                                            onChange={handleChange}
                                            className="materialize-textarea"
                                            rows="2"
                                            required
                                        ></textarea>
                                        <label htmlFor="descripcionProducto" className="active">Descripción</label>
                                    </div>
                                </div>

                                <div className="row">
                                    <div className="input-field col s12">
                                        <input
                                            id="ingredientesProductos"
                                            type="text"
                                            name="ingredientesProductos"
                                            value={formData.ingredientesProductos}
                                            onChange={handleChange}
                                            placeholder="Harina, Azúcar, Huevos..."
                                        />
                                        <label htmlFor="ingredientesProductos" className="active">Ingredientes (separados por comas)</label>
                                    </div>
                                </div>

                                <div className="row">
                                    <div className="input-field col s12 m6">
                                        <input
                                            id="tiempoPreparacion"
                                            type="text"
                                            name="tiempoPreparacion"
                                            value={formData.tiempoPreparacion}
                                            onChange={handleChange}
                                            placeholder="60 min"
                                            required
                                        />
                                        <label htmlFor="tiempoPreparacion" className="active">Tiempo de Preparación</label>
                                    </div>
                                    <div className="col s12 m6" style={{ marginTop: '15px' }}>
                                        <label className="active" style={{ fontSize: '1rem' }}>Dificultad</label>
                                        <select
                                            name="dificultad"
                                            value={formData.dificultad}
                                            onChange={handleChange}
                                            className="browser-default"
                                            style={{ width: '100%', padding: '8px', marginTop: '5px', borderRadius: '4px', border: '1px solid #9e9e9e' }}
                                        >
                                            <option value="Fácil">Fácil</option>
                                            <option value="Media">Media</option>
                                            <option value="Alta">Alta</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="row" style={{ marginTop: '15px' }}>
                                    <div className="col s12">
                                        <label>
                                            <input
                                                type="checkbox"
                                                name="destacado"
                                                checked={formData.destacado}
                                                onChange={handleChange}
                                            />
                                            <span style={{ fontSize: '1rem', color: '#333' }}>Producto Destacado</span>
                                        </label>
                                    </div>
                                </div>

                                <div className="row right-align" style={{ marginTop: '20px', marginBottom: 0 }}>
                                    <button
                                        type="button"
                                        onClick={() => setModalOpen(false)}
                                        className="waves-effect waves-light btn grey lighten-1 black-text"
                                        style={{ marginRight: '10px' }}
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        type="submit"
                                        className="waves-effect waves-light btn pink darken-1"
                                    >
                                        {editarId !== null ? 'Guardar Cambios' : 'Crear Producto'}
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

export default InventarioAdmin;