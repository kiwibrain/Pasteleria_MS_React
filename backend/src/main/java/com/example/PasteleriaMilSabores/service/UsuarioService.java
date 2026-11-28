package com.example.PasteleriaMilSabores.service;

import com.example.PasteleriaMilSabores.models.entities.Usuario;
import com.example.PasteleriaMilSabores.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public List<Usuario> obtenerTodos() {
        return usuarioRepository.findAll();
    }

    public Optional<Usuario> obtenerPorId(Long id) {
        return usuarioRepository.findById(id);
    }

    public Usuario registrar(Usuario usuario) {
        if (usuarioRepository.existsByEmail(usuario.getEmail())) {
            throw new IllegalArgumentException("El correo ya está registrado");
        }
        usuario.setPassword(passwordEncoder.encode(usuario.getPassword()));
        if (usuario.getEstado() == null || usuario.getEstado().isBlank()) usuario.setEstado("Activo");
        if (usuario.getRol() == null || usuario.getRol().isBlank()) usuario.setRol("CLIENTE");
        return usuarioRepository.save(usuario);
    }

    public Usuario actualizar(Long id, Usuario detalles) {
        return usuarioRepository.findById(id).map(usuario -> {
            usuario.setNombre(detalles.getNombre());
            usuario.setApellido(detalles.getApellido());
            usuario.setEdad(detalles.getEdad());
            usuario.setEmail(detalles.getEmail());
            usuario.setEstado(detalles.getEstado());
            usuario.setRol(detalles.getRol());
            if (detalles.getPassword() != null && !detalles.getPassword().isBlank()) {
                usuario.setPassword(passwordEncoder.encode(detalles.getPassword()));
            }
            return usuarioRepository.save(usuario);
        }).orElse(null);
    }

    public boolean eliminar(Long id) {
        if (usuarioRepository.existsById(id)) {
            usuarioRepository.deleteById(id);
            return true;
        }
        return false;
    }
}