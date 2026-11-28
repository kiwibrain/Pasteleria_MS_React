package com.example.PasteleriaMilSabores.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;

import com.example.PasteleriaMilSabores.models.dto.ItemCarritoDTO;
import com.example.PasteleriaMilSabores.models.entities.Boleta;
import com.example.PasteleriaMilSabores.models.entities.DetalleBoleta;
import com.example.PasteleriaMilSabores.models.entities.Producto;
import com.example.PasteleriaMilSabores.models.entities.Usuario;
import com.example.PasteleriaMilSabores.repository.BoletaRepository;
import com.example.PasteleriaMilSabores.repository.ProductoRepository;
import com.example.PasteleriaMilSabores.repository.UsuarioRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class BoletaService {

    private final BoletaRepository boletaRepo;
    private final UsuarioRepository usuarioRepo;
    private final ProductoRepository productoRepo;

    public List<Boleta> obtenerBoletas() {
        return boletaRepo.findAll();
    }

    public Boleta obtenerBoletaPorId(Long id) {
        return boletaRepo.findById(id).orElse(null);
    }

    public Boleta crearDesdeCarrito(String emailUsuario, List<ItemCarritoDTO> items) {
        Usuario usuario = usuarioRepo.findByEmail(emailUsuario)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));

        Boleta boleta = new Boleta();
        boleta.setCodigoBoleta("BOL-" + String.format("%04d", boletaRepo.count() + 1));
        boleta.setUsuario(usuario);
        boleta.setFechaHora(LocalDateTime.now());
        boleta.setEstado("Pendiente");

        int total = 0;
        for (ItemCarritoDTO item : items) {
            Producto prod = productoRepo.findById(item.getIdProducto())
                    .orElseThrow(() -> new IllegalArgumentException("Producto no encontrado"));
            int cantidad = (item.getCantidad() != null && item.getCantidad() > 0) ? item.getCantidad() : 1;
            int subtotal = prod.getPrecioProducto() * cantidad;

            DetalleBoleta detalle = new DetalleBoleta();
            detalle.setBoleta(boleta);
            detalle.setProducto(prod);
            detalle.setCantidad(cantidad);
            detalle.setPrecioUnitario(prod.getPrecioProducto());
            detalle.setSubtotal(subtotal);

            boleta.getDetalles().add(detalle);
            total += subtotal;
        }
        boleta.setTotal(total);
        return boletaRepo.save(boleta);
    }

    public Boleta actualizarEstado(Long id, String estado) {
        return boletaRepo.findById(id).map(b -> {
            b.setEstado(estado);
            return boletaRepo.save(b);
        }).orElse(null);
    }
}