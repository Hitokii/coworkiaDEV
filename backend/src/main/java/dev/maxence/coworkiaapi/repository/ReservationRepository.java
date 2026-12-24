package dev.maxence.coworkiaapi.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import dev.maxence.coworkiaapi.entity.Reservation;
import java.util.List;

public interface ReservationRepository extends JpaRepository<Reservation, Long> {
    List<Reservation> findByZoneId(Long zoneID);
    List<Reservation> findByDateStart(String date);
}