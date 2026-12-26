package com.example.ShelterProject.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity // это аннотация, которая говорит Hibernate/JPA: «этот класс — сущность, он связан с таблицей в базе данных».
@Table(name = "adoptions") //просто дает название таблице, чтобы она не называлась как название класса
@Data //генерирует геттеры/сеттеры
public class Adoption {
    @Id // сам присваивает id, Hibernate забирает его и записывает в объект. Если id != null — Hibernate делает UPDATE.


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