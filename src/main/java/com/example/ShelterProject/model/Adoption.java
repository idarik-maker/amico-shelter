package com.example.ShelterProject.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "adoptions") 
@Data 
public class Adoption {
    @Id 


    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long petId;

    @Column(nullable = false)
    private String userName;

    @Column(nullable = false)
    private String phone;

    @Column(length = 1000)
    private String comment;

    private String status = "NEW";

    @Column(nullable = false)
    private String type = "ADOPT"; // ADOPT или WALK

    private LocalDateTime createdAt = LocalDateTime.now();

}
