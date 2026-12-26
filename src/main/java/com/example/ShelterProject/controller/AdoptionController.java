package com.example.ShelterProject.controller;

import com.example.ShelterProject.model.Adoption;
import com.example.ShelterProject.repository.AdoptionRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/adoptions")
@CrossOrigin(origins = "*")
public class AdoptionController {

    private final AdoptionRepository repo;

    public AdoptionController(AdoptionRepository repo) {
        this.repo = repo;
    }

    // Создать заявку — доступно всем (или только авторизованным, проверка на фронте)
    @PostMapping
    public Adoption create(@RequestBody Adoption adoption) {
        adoption.setStatus("NEW");
        return repo.save(adoption);
    }

    // Список заявок — только для админа
    @GetMapping
    public ResponseEntity<List<Adoption>> list(@RequestHeader(value = "X-User-Role", required = false) String role) {
        if (!"ADMIN".equals(role)) {
            return ResponseEntity.status(403).build();
        }
        return ResponseEntity.ok(repo.findAll());
    }

    // Удалить заявку — только админ
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id,
                                       @RequestHeader(value = "X-User-Role", required = false) String role) {
        if (!"ADMIN".equals(role)) {
            return ResponseEntity.status(403).build();
        }
        repo.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}