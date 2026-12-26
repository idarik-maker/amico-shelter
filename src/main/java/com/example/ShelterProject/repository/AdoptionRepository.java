package com.example.ShelterProject.repository;

import com.example.ShelterProject.model.Adoption;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AdoptionRepository extends JpaRepository<Adoption, Long> {
}