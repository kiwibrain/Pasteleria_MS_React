// ProductoService.java
package com.example.PasteleriaMilSabores.service;

import java.util.List;
import org.springframework.stereotype.Service;
import com.example.PasteleriaMilSabores.models.entities.Producto;
import com.example.PasteleriaMilSabores.repository.CategoriaRepository;
import com.example.PasteleriaMilSabores.repository.ProductoRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ProductoService {

    private final ProductoRepository productoRepo;
    private final CategoriaRepository categoriaRepo;

    public List<Producto> obtenerProductos() {
        return productoRepo.findAll();
    }

    public Producto obtenerProductoPorId(int id) {
        return productoRepo.findById(id).orElse(null);
    }

    public Producto guardar(Producto producto) {
        if (producto.getCategoria() != null) {
            producto.setCategoria(categoriaRepo.findById(producto.getCategoria().getId_categoria()).orElse(null));
        }
        return productoRepo.save(producto);
    }

    public Producto actualizar(int id, Producto detalles) {
        return productoRepo.findById(id).map(p -> {
            p.setCodigoProducto(detalles.getCodigoProducto());
            p.setNombreProducto(detalles.getNombreProducto());
            p.setImagen(detalles.getImagen());
            p.setPrecioProducto(detalles.getPrecioProducto());
            p.setDescripcionProducto(detalles.getDescripcionProducto());
            p.setIngredientesProductos(detalles.getIngredientesProductos());
            p.setTiempoPreparacion(detalles.getTiempoPreparacion());
            p.setDificultad(detalles.getDificultad());
            p.setDestacado(detalles.getDestacado());
            if (detalles.getCategoria() != null) {
                p.setCategoria(categoriaRepo.findById(detalles.getCategoria().getId_categoria()).orElse(null));
            }
            return productoRepo.save(p);
        }).orElse(null);
    }

    public boolean eliminar(int id) {
        if (!productoRepo.existsById(id)) return false;
        productoRepo.deleteById(id);
        return true;
    }
}