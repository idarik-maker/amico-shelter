package com.example.ShelterProject.controller;

import com.example.ShelterProject.model.User;
import com.example.ShelterProject.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    private final UserRepository repo;

    public AuthController(UserRepository repo) {
        this.repo = repo;
    }

    // РЕГИСТРАЦИЯ
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User user) {
        if (repo.existsByEmail(user.getEmail())) {
            return ResponseEntity.badRequest().body("Пользователь уже существует");
        }

        user.setRole("USER");
        repo.save(user);

        return ResponseEntity.ok(Map.of(
                "message", "Успешно",
                "name", user.getName(),
                "email", user.getEmail(),
                "role", user.getRole()
        ));
    }

    // ВХОД
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        String password = body.get("password");

        return repo.findByEmail(email)
                .filter(u -> u.getPassword().equals(password))
                .<ResponseEntity<?>>map(u -> ResponseEntity.ok(
                        Map.of(
                                "name", u.getName(),
                                "email", u.getEmail(),
                                "role", u.getRole()
                        )
                ))
                .orElse(ResponseEntity.badRequest().body("Неверный email или пароль"));
    }
}