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
            // 1. USUARIOS
            crearUsuarioSiNoExiste("Administrador", "Sistema", 30, "admin@duoc.cl", "admin1234", "ACTIVO", "ADMIN");
            Usuario maria = crearUsuarioSiNoExiste("María Fernanda", "González Pérez", 28, "maria@correo.com", "123456", "Activo", "CLIENTE");
            Usuario pedro = crearUsuarioSiNoExiste("Pedro Pablo", "Silva Rojas", 35, "pedro@correo.com", "123456", "Activo", "CLIENTE");
            Usuario camila = crearUsuarioSiNoExiste("Camila Andrea", "Rojas Soto", 22, "camila@correo.com", "123456", "Inactivo", "CLIENTE");
            Usuario luis = crearUsuarioSiNoExiste("Luis", "Méndez", 41, "luis.m@correo.com", "123456", "Activo", "CLIENTE");

            // 2. CATEGORÍAS Y LOS 16 PRODUCTOS EXACTOS DEL CATÁLOGO
            if (categoriaRepository.count() == 0 && productoRepository.count() == 0) {
                Categoria catTortasCuadradas = crearCategoria("Tortas Cuadradas");
                Categoria catTortasCirculares = crearCategoria("Tortas Circulares");
                Categoria catPostresIndiv = crearCategoria("Postres Individuales");
                Categoria catSinAzucar = crearCategoria("Productos Sin Azúcar");
                Categoria catTradicional = crearCategoria("Pastelería Tradicional");
                Categoria catSinGluten = crearCategoria("Productos Sin Gluten");
                Categoria catVeganos = crearCategoria("Productos Veganos");
                Categoria catEspeciales = crearCategoria("Tortas Especiales");

                Producto tc001 = crearProducto(
                    "TC001", catTortasCuadradas, "Torta Cuadrada de Chocolate", 45000,
                    "Deliciosa torta cuadrada de chocolate",
                    List.of("Harina", "Chocolate", "Huevos", "Azúcar", "Manteca", "Esencia de vainilla", "Crema"),
                    "60 min", "Media", true, "/images/torta_chocolate_cuadrada.webp"
                );

                Producto tc002 = crearProducto(
                    "TC002", catTortasCuadradas, "Torta Cuadrada de Frutas", 50000,
                    "Torta cuadrada con frutas frescas de temporada",
                    List.of("Harina", "Frutillas", "Arándanos", "Huevos", "Azúcar", "Manteca", "Crema"),
                    "50 min", "Media", true, "/images/torta_cuadrada_frutas.jpg"
                );

                Producto tt001 = crearProducto(
                    "TT001", catTortasCirculares, "Torta Circular de Vainilla", 40000,
                    "Clásica torta circular de vainilla con frosting de mantequilla",
                    List.of("Harina", "Vainilla", "Huevos", "Azúcar", "Manteca", "Leche"),
                    "45 min", "Fácil", false, "/images/torta_circular_vainilla.png"
                );

                Producto tt002 = crearProducto(
                    "TT002", catTortasCirculares, "Torta Circular de Manjar", 42000,
                    "Torta circular rellena de manjar y cubierta con merengue",
                    List.of("Harina", "Manjar", "Huevos", "Azúcar", "Manteca", "Merengue"),
                    "55 min", "Media", false, "/images/torta_circular_manjar.jpg"
                );

                Producto pi001 = crearProducto(
                    "PI001", catPostresIndiv, "Mousse de Chocolate", 5000,
                    "Mousse de chocolate belga en porción individual",
                    List.of("Chocolate", "Crema", "Huevos", "Azúcar", "Mantequilla"),
                    "30 min", "Fácil", false, "/images/Mousse_de_Chocolate.webp"
                );

                Producto pi002 = crearProducto(
                    "PI002", catPostresIndiv, "Tiramisú Clásico", 5500,
                    "Tiramisú italiano con café y mascarpone",
                    List.of("Mascarpone", "Café", "Huevos", "Azúcar", "Bizcochos", "Cacao"),
                    "40 min", "Media", false, "/images/tiramisu_clasico.webp"
                );

                Producto psa001 = crearProducto(
                    "PSA001", catSinAzucar, "Torta Sin Azúcar de Naranja", 48000,
                    "Torta de naranja endulzada naturalmente, sin azúcar añadida",
                    List.of("Harina integral", "Naranja", "Huevos", "Stevia", "Aceite de coco"),
                    "50 min", "Media", false, "/images/torta_de_naranja.png"
                );

                Producto psa002 = crearProducto(
                    "PSA002", catSinAzucar, "Cheesecake Sin Azúcar", 47000,
                    "Cheesecake cremoso sin azúcar con base de frutos secos",
                    List.of("Queso crema", "Frutos secos", "Huevos", "Stevia", "Esencia de vainilla"),
                    "60 min", "Media", false, "/images/cheese_cake.webp"
                );

                Producto pt001 = crearProducto(
                    "PT001", catTradicional, "Empanada de Manzana", 3000,
                    "Empanada tradicional rellena de manzana y canela",
                    List.of("Harina", "Manzana", "Canela", "Azúcar", "Manteca"),
                    "35 min", "Fácil", false, "/images/empanada_manzana.jpg"
                );

                Producto pt002 = crearProducto(
                    "PT002", catTradicional, "Tarta de Santiago", 6000,
                    "Tarta de Santiago, clásica de la repostería chilena",
                    List.of("Harina", "Almendras", "Huevos", "Azúcar", "Mermelada"),
                    "45 min", "Fácil", false, "/images/tarta_de_Santiago.jpg"
                );

                Producto pg001 = crearProducto(
                    "PG001", catSinGluten, "Brownie Sin Gluten", 4000,
                    "Brownie de chocolate sin gluten, húmedo y esponjoso",
                    List.of("Harina de arroz", "Chocolate", "Huevos", "Azúcar", "Manteca"),
                    "30 min", "Fácil", false, "/images/Brownie_Sin_Gluten.jpg"
                );

                Producto pg002 = crearProducto(
                    "PG002", catSinGluten, "Pan Sin Gluten", 3500,
                    "Pan artesanal sin gluten, suave y esponjoso",
                    List.of("Harina de arroz", "Maicena", "Huevos", "Levadura", "Aceite de oliva"),
                    "50 min", "Media", false, "/images/Pan_Sin_Gluten.jpg"
                );

                Producto pv001 = crearProducto(
                    "PV001", catVeganos, "Torta Vegana de Chocolate", 50000,
                    "Torta de chocolate 100% vegana, sin ingredientes de origen animal",
                    List.of("Harina", "Chocolate vegano", "Aceite de coco", "Leche de almendras", "Azúcar"),
                    "55 min", "Media", true, "/images/torta_vegana_de_chocolate.jpg"
                );

                Producto pv002 = crearProducto(
                    "PV002", catVeganos, "Galletas Veganas de Avena", 4500,
                    "Galletas de avena veganas, crujientes y saludables",
                    List.of("Avena", "Plátano", "Aceite de coco", "Pasas", "Canela"),
                    "25 min", "Fácil", false, "/images/Galletas_Veganas_de_Avena.jpg"
                );

                Producto te001 = crearProducto(
                    "TE001", catEspeciales, "Torta Especial de Cumpleaños", 55000,
                    "Torta personalizada para cumpleaños, decorada a elección",
                    List.of("Harina", "Huevos", "Azúcar", "Manteca", "Crema", "Decoraciones"),
                    "90 min", "Alta", true, "/images/Torta_Especial_de_Cumpleaños.jpg"
                );

                Producto te002 = crearProducto(
                    "TE002", catEspeciales, "Torta Especial de Boda", 60000,
                    "Torta de boda de tres pisos, elegante y sofisticada",
                    List.of("Harina", "Huevos", "Azúcar", "Manteca", "Crema", "Flores comestibles"),
                    "120 min", "Alta", true, "/images/Torta_Especial_de_Boda.png"
                );

                productoRepository.saveAll(List.of(
                    tc001, tc002,
                    tt001, tt002,
                    pi001, pi002,
                    psa001, psa002,
                    pt001, pt002,
                    pg001, pg002,
                    pv001, pv002,
                    te001, te002
                ));

                // 3. BOLETAS Y DETALLES DE BOLETA
                if (boletaRepository.count() == 0) {
                    Boleta bol1 = crearBoleta("BOL-01", maria, LocalDateTime.of(2026, 3, 25, 14, 33), "Completado");
                    agregarDetalle(bol1, tc001, 1);

                    Boleta bol2 = crearBoleta("BOL-02", pedro, LocalDateTime.of(2026, 3, 26, 11, 12), "Pendiente");
                    agregarDetalle(bol2, tc002, 1);
                    agregarDetalle(bol2, tt001, 1);

                    Boleta bol3 = crearBoleta("BOL-03", camila, LocalDateTime.of(2026, 3, 26, 16, 55), "Pendiente");
                    agregarDetalle(bol3, pv002, 1);
                    agregarDetalle(bol3, pg002, 2);

                    Boleta bol4 = crearBoleta("BOL-04", luis, LocalDateTime.of(2026, 3, 27, 10, 0), "Completado");
                    agregarDetalle(bol4, tt002, 1);
                    agregarDetalle(bol4, pi002, 2);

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