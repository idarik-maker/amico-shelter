package com.example.ShelterProject.repository;

import com.example.ShelterProject.model.Pet;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface PetRepository extends JpaRepository<Pet, Long>,
        JpaSpecificationExecutor<Pet> {
}