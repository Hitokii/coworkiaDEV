package dev.maxence.coworkiaapi.repository;

import dev.maxence.coworkiaapi.entity.Zone;
import org.springframework.data.jpa.repository.JpaRepository;
public interface ZoneRepository extends JpaRepository<Zone, Long> {


    // List<Zone> findByDate(String date);


}
