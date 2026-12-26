package com.example.ShelterProject.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "pets")
@Data
public class Pet {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PetsType type;

    @Column(length = 1000)
    private String description;

    private String imageUrl;
    private Integer age;
    private String gender;
    private Boolean vaccinated;
    private Boolean sterilized;
    private LocalDateTime createdAt = LocalDateTime.now();
}