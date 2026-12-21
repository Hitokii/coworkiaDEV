package dev.maxence.coworkiaapi;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class CoworkiaapiApplication {

	public static void main(String[] args) {
		SpringApplication.run(CoworkiaapiApplication.class, args);
	}


	// @Bean
    // CommandLineRunner testDatabase(ZoneRepository repository) {
    //     return args -> {
    //         Zone zone = new Zone(
    //             null,
    //             "Paris"
    //         );

    //         repository.save(zone);

    //         System.out.println("Zone enregistrée !");
    //         repository.findAll().forEach(s ->
    //             System.out.println(s.getName())
    //         );
    //     };
    // }
}
