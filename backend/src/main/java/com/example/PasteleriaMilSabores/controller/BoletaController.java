package com.example.PasteleriaMilSabores.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.PasteleriaMilSabores.models.dto.ItemCarritoDTO;
import com.example.PasteleriaMilSabores.models.entities.Boleta;
import com.example.PasteleriaMilSabores.service.BoletaService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/boleta")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class BoletaController {

    private final BoletaService boletaService;

    @GetMapping("")
    public List<Boleta> obtenerTodasLasBoletas() {
        return boletaService.obtenerBoletas();
    }

    @GetMapping("/{id}")
    public Boleta obtenerBoletaPorId(@PathVariable Long id) {
        return boletaService.obtenerBoletaPorId(id);
    }

    @PostMapping("")
    public ResponseEntity<Boleta> crearBoleta(@RequestBody List<ItemCarritoDTO> items, Authentication auth) {
        Boleta nueva = boletaService.crearDesdeCarrito(auth.getName(), items);
        return ResponseEntity.status(HttpStatus.CREATED).body(nueva);
    }

    @PutMapping("/{id}/estado")
    public ResponseEntity<Boleta> cambiarEstado(@PathVariable Long id, @RequestBody Map<String, String> body) {
        Boleta actualizada = boletaService.actualizarEstado(id, body.get("estado"));
        return actualizada != null ? ResponseEntity.ok(actualizada) : ResponseEntity.notFound().build();
    }
}