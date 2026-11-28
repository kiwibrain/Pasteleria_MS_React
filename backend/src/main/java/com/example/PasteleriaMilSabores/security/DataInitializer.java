package com.example.PasteleriaMilSabores.security;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.example.PasteleriaMilSabores.models.entities.Boleta;
import com.example.PasteleriaMilSabores.models.entities.Categoria;
import com.example.PasteleriaMilSabores.models.entities.DetalleBoleta;
import com.example.PasteleriaMilSabores.models.entities.Producto;
import com.example.PasteleriaMilSabores.models.entities.Usuario;
import com.example.PasteleriaMilSabores.repository.BoletaRepository;
import com.example.PasteleriaMilSabores.repository.CategoriaRepository;
import com.example.PasteleriaMilSabores.repository.ProductoRepository;
import com.example.PasteleriaMilSabores.repository.UsuarioRepository;

import lombok.RequiredArgsConstructor;

@Configuration
@RequiredArgsConstructor
public class DataInitializer {

    private final UsuarioRepository usuarioRepository;
    private final CategoriaRepository categoriaRepository;
    private final ProductoRepository productoRepository;
    private final BoletaRepository boletaRepository;
    private final PasswordEncoder passwordEncoder;

    @Bean
    CommandLineRunner initData() {
        return args -> {
            // 1. USUARIOS (Admin + clientes de Usuarios.jsx)
            crearUsuarioSiNoExiste("Administrador", "Sistema", 30, "admin@duoc.cl", "admin1234", "ACTIVO", "ADMIN");
            Usuario maria = crearUsuarioSiNoExiste("María Fernanda", "González Pérez", 28, "maria@correo.com", "123456", "Activo", "CLIENTE");
            Usuario pedro = crearUsuarioSiNoExiste("Pedro Pablo", "Silva Rojas", 35, "pedro@correo.com", "123456", "Activo", "CLIENTE");
            Usuario camila = crearUsuarioSiNoExiste("Camila Andrea", "Rojas Soto", 22, "camila@correo.com", "123456", "Inactivo", "CLIENTE");
            Usuario luis = crearUsuarioSiNoExiste("Luis", "Méndez", 41, "luis.m@correo.com", "123456", "Activo", "CLIENTE");

            // 2. CATEGORÍAS, PRODUCTOS E INGREDIENTES (Categorias.jsx, Slider.jsx, Reportes.jsx)
            if (categoriaRepository.count() == 0 && productoRepository.count() == 0) {
                Categoria catTortas = crearCategoria("Tortas");
                Categoria catSinGluten = crearCategoria("Sin Gluten");
                Categoria catVegano = crearCategoria("Vegano");
                Categoria catKuchenes = crearCategoria("Kuchenes");
                Categoria catPostres = crearCategoria("Postres");

                Producto tortaVainilla = crearProducto(
                    "TC001", catTortas, "Torta Circular de Vainilla", 40000,
                    "Bizcocho esponjoso de vainilla natural relleno con crema pastelera artesanal y mermelada de damasco.",
                    List.of("Harina", "Azúcar", "Huevos", "Esencia de vainilla", "Crema pastelera"),
                    "90 min", "Media", true, "/images/torta_circular_vainilla.png"
                );

                Producto tortaTresLeches = crearProducto(
                    "TC002", catTortas, "Torta Tres Leches", 45000,
                    "Clásico bizcocho húmedo bañado en mezcla de tres leches y coronado con merengue suizo dorado.",
                    List.of("Harina", "Huevos", "Leche evaporada", "Leche condensada", "Crema de leche"),
                    "120 min", "Media", true, "/images/torta_tres_leches.jpg"
                );

                Producto tortaMocca = crearProducto(
                    "TC003", catTortas, "Torta Mocca", 42000,
                    "Bizcocho de chocolate intenso con crema de café espresso y cobertura de ganache semi-amargo.",
                    List.of("Cacao en polvo", "Café espresso", "Harina", "Mantequilla", "Chocolate bitter"),
                    "90 min", "Media", true, "/images/torta_mocca.webp"
                );

                Producto tortaAniversario = crearProducto(
                    "TC004", catTortas, "Torta Especial 50 Aniversario", 55000,
                    "Receta conmemorativa de la casa con capas de nuez, manjar de campo y crema chantilly.",
                    List.of("Nueces", "Manjar", "Harina", "Huevos", "Crema chantilly"),
                    "150 min", "Alta", true, "/images/torta_1.webp"
                );

                Producto panSinGluten = crearProducto(
                    "SG001", catSinGluten, "Pan Sin Gluten", 7000,
                    "Pan rústico libre de gluten elaborado con harina de arroz, almendras y semillas de maravilla.",
                    List.of("Harina de arroz", "Harina de almendras", "Levadura", "Aceite de oliva", "Semillas"),
                    "60 min", "Fácil", false, "/images/Pan_Sin_Gluten.jpg"
                );

                Producto galletasVeganas = crearProducto(
                    "VG001", catVegano, "Galletas Veganas de Avena", 6550,
                    "Pack de galletas crujientes de avena integral, plátano maduro, canela y chips de chocolate vegano.",
                    List.of("Avena integral", "Plátano", "Aceite de coco", "Canela", "Chips de cacao"),
                    "35 min", "Fácil", true, "/images/Galletas_Veganas_de_Avena.jpg"
                );

                Producto kuchenNuez = crearProducto(
                    "KU001", catKuchenes, "Kuchen de Nuez", 19990,
                    "Base crocante de masa murbe rellena con nueces caramelizadas y un toque de miel sureña.",
                    List.of("Nueces", "Harina", "Mantequilla", "Azúcar rubia", "Miel"),
                    "75 min", "Media", false, "/images/kuchen_nuez.jpg"
                );

                Producto cheesecakeFrambuesa = crearProducto(
                    "PO001", catPostres, "Cheesecake de Frambuesa", 24990,
                    "Suave crema de queso sobre base de galleta con salsa natural de frambuesas frescas.",
                    List.of("Queso crema", "Frambuesas", "Galletas", "Mantequilla", "Azúcar"),
                    "80 min", "Media", false, "/images/cheesecake_frambuesa.jpg"
                );

                productoRepository.saveAll(List.of(
                    tortaVainilla, tortaTresLeches, tortaMocca, tortaAniversario,
                    panSinGluten, galletasVeganas, kuchenNuez, cheesecakeFrambuesa
                ));

                // 3. BOLETAS Y DETALLES DE BOLETA (Boletas.jsx - guardados en cascada)
                if (boletaRepository.count() == 0) {
                    // BOL-01: María González - $45.000 - Completado
                    Boleta bol1 = crearBoleta("BOL-01", maria, LocalDateTime.of(2026, 3, 25, 14, 33), "Completado");
                    agregarDetalle(bol1, tortaTresLeches, 1);

                    // BOL-02: Pedro Silva - $104.990 - Pendiente (45.000 + 40.000 + 19.990)
                    Boleta bol2 = crearBoleta("BOL-02", pedro, LocalDateTime.of(2026, 3, 26, 11, 12), "Pendiente");
                    agregarDetalle(bol2, tortaTresLeches, 1);
                    agregarDetalle(bol2, tortaVainilla, 1);
                    agregarDetalle(bol2, kuchenNuez, 1);

                    // BOL-03: Camila Rojas - $20.550 - Pendiente (6.550 + 2 * 7.000)
                    Boleta bol3 = crearBoleta("BOL-03", camila, LocalDateTime.of(2026, 3, 26, 16, 55), "Pendiente");
                    agregarDetalle(bol3, galletasVeganas, 1);
                    agregarDetalle(bol3, panSinGluten, 2);

                    // BOL-04: Luis Méndez - $66.990 - Completado (42.000 + 24.990)
                    Boleta bol4 = crearBoleta("BOL-04", luis, LocalDateTime.of(2026, 3, 27, 10, 0), "Completado");
                    agregarDetalle(bol4, tortaMocca, 1);
                    agregarDetalle(bol4, cheesecakeFrambuesa, 1);

                    boletaRepository.saveAll(List.of(bol1, bol2, bol3, bol4));
                }
            }
        };
    }

    private Usuario crearUsuarioSiNoExiste(String nombre, String apellido, int edad, String email, String rawPassword, String estado, String rol) {
        return usuarioRepository.findByEmail(email).orElseGet(() -> {
            Usuario u = new Usuario();
            u.setNombre(nombre);
            u.setApellido(apellido);
            u.setEdad(edad);
            u.setEmail(email);
            u.setPassword(passwordEncoder.encode(rawPassword));
            u.setEstado(estado);
            u.setRol(rol);
            return usuarioRepository.save(u);
        });
    }

    private Categoria crearCategoria(String nombre) {
        Categoria c = new Categoria();
        c.setNombre_categoria(nombre);
        return categoriaRepository.save(c);
    }

    private Producto crearProducto(String codigo, Categoria categoria, String nombre, int precio, String descripcion,
                                   List<String> ingredientes, String tiempoPreparacion, String dificultad, boolean destacado, String imagen) {
        Producto p = new Producto();
        p.setCodigoProducto(codigo);
        p.setCategoria(categoria);
        p.setNombreProducto(nombre);
        p.setPrecioProducto(precio);
        p.setDescripcionProducto(descripcion);
        p.setIngredientesProductos(new ArrayList<>(ingredientes));
        p.setTiempoPreparacion(tiempoPreparacion);
        p.setDificultad(dificultad);
        p.setDestacado(destacado);
        p.setImagen(imagen);
        return p;
    }

    private Boleta crearBoleta(String codigo, Usuario usuario, LocalDateTime fechaHora, String estado) {
        Boleta b = new Boleta();
        b.setCodigoBoleta(codigo);
        b.setUsuario(usuario);
        b.setFechaHora(fechaHora);
        b.setEstado(estado);
        b.setTotal(0);
        return b;
    }

    private void agregarDetalle(Boleta boleta, Producto producto, int cantidad) {
        DetalleBoleta detalle = new DetalleBoleta();
        detalle.setBoleta(boleta);
        detalle.setProducto(producto);
        detalle.setCantidad(cantidad);
        detalle.setPrecioUnitario(producto.getPrecioProducto());
        detalle.setSubtotal(producto.getPrecioProducto() * cantidad);

        boleta.getDetalles().add(detalle);
        boleta.setTotal(boleta.getTotal() + detalle.getSubtotal());
    }
}