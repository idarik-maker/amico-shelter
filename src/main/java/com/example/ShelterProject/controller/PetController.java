package com.example.ShelterProject.controller;

import com.example.ShelterProject.model.Pet;
import com.example.ShelterProject.model.PetsType;
import com.example.ShelterProject.repository.PetRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/pets")
@CrossOrigin(origins = "*")

public class PetController {

    private final PetRepository repo;

    public PetController(PetRepository repo) { this.repo = repo; }

    // READ с пагинацией, сортировкой, фильтрацией
    @GetMapping
    public Page<Pet> list(
            @RequestParam(required = false) PetsType type,
            @RequestParam(required = false) Boolean vaccinated,
            @RequestParam(required = false) Boolean sterilized,
            @RequestParam(required = false) String gender,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "6") int size,
            @RequestParam(defaultValue = "name") String sortBy,
            @RequestParam(defaultValue = "asc") String direction) {

        Specification<Pet> spec = (root, query, cb) -> {
            List<Predicate> preds = new ArrayList<>();
            if (type != null) preds.add(cb.equal(root.get("type"), type));
            if (vaccinated != null) preds.add(cb.equal(root.get("vaccinated"), vaccinated));
            if (sterilized != null) preds.add(cb.equal(root.get("sterilized"), sterilized));
            if (gender != null && !gender.isBlank()) preds.add(cb.equal(root.get("gender"), gender));
            return cb.and(preds.toArray(new Predicate[0]));
        };

        Sort.Direction dir = "desc".equalsIgnoreCase(direction)
                ? Sort.Direction.DESC : Sort.Direction.ASC;
        Pageable pageable = PageRequest.of(page, size, Sort.by(dir, sortBy));

        return repo.findAll(spec, pageable);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Pet> get(@PathVariable Long id) {
        return repo.findById(id).map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Pet create(@RequestBody Pet pet) {
        pet.setId(null);
        return repo.save(pet);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Pet> update(@PathVariable Long id, @RequestBody Pet pet) {
        if (!repo.existsById(id)) return ResponseEntity.notFound().build();
        pet.setId(id);
        return ResponseEntity.ok(repo.save(pet));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!repo.existsById(id)) return ResponseEntity.notFound().build();
        repo.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}