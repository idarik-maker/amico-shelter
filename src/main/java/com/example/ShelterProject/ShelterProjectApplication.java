package com.example.ShelterProject;

import com.example.ShelterProject.model.Pet;
import com.example.ShelterProject.model.PetsType;
import com.example.ShelterProject.model.User;
import com.example.ShelterProject.repository.PetRepository;
import com.example.ShelterProject.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class ShelterProjectApplication {

    public static void main(String[] args) {
        SpringApplication.run(ShelterProjectApplication.class, args);
    }

    @Bean
    CommandLineRunner init(PetRepository pets, UserRepository users) {
        return args -> {
            
            if (pets.count() == 0) {
                pets.save(pet("Рекс", PetsType.DOG, "images/dogg.jpg", 2, "MALE",
                        "Любит играть и гулять", true, true));
                pets.save(pet("Мурка", PetsType.CAT, "images/catt.jpg", 1, "FEMALE",
                        "Ласковая и спокойная", true, true));
                pets.save(pet("Снежок", PetsType.RABBIT, "images/hear.jpg", 1, "MALE",
                        "Очень пушистый", false, false));
                pets.save(pet("Бадди", PetsType.DOG, "images/rex.webp", 3, "MALE",
                        "Добрый и верный друг", true, true));
                pets.save(pet("Барсик", PetsType.CAT, "images/caaat.webp", 4, "MALE",
                        "Любит спать на солнце", true, true));
                pets.save(pet("Лайма", PetsType.DOG, "images/bax.jpg", 1, "FEMALE",
                        "Активная и веселая", true, false));
                pets.save(pet("Кеша", PetsType.BIRDS, "images/parrot2.webp", 1, "MALE",
                        "Говорящий попугай, любит внимание", true, false));

                pets.save(pet("Ася", PetsType.CAT, "images/cattt.webp", 2, "FEMALE",
                        "Нежная и тихая", true, true));
                pets.save(pet("Бублик", PetsType.BIRDS, "images/parrot3.webp", 1, "MALE",
                        "Забавный и ручной", false, false));
                pets.save(pet("Джек", PetsType.DOG, "images/dogggg.jpg", 1, "MALE",
                        "Энергичный и весёлый", true, true));
                pets.save(pet("Мия", PetsType.CAT, "images/kitty.jpg", 1, "FEMALE",
                        "Любит ласку и игры", true, false));
                pets.save(pet("Кира", PetsType.DOG, "images/doggg.jpg", 2, "FEMALE",
                        "Умная и послушная", true, true));
                pets.save(pet("Пушок", PetsType.RABBIT, "images/rabbit2.jpg", 1, "MALE",
                        "Очень спокойный", true, true));
            }


            if (users.findByEmail("admin@amico.ru").isEmpty()) {
                User admin = new User();
                admin.setName("Администратор");
                admin.setEmail("admin@amico.ru");
                admin.setPassword("admin123");
                admin.setRole("ADMIN");
                users.save(admin);
            }
        };
    }

    private Pet pet(String name, PetsType type, String img, int age,
                    String gender, String desc, boolean vac, boolean ster) {
        Pet p = new Pet();
        p.setName(name);
        p.setType(type);
        p.setImageUrl(img);
        p.setAge(age);
        p.setGender(gender);
        p.setDescription(desc);
        p.setVaccinated(vac);
        p.setSterilized(ster);
        return p;
    }
}
