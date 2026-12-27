package dev.maxence.coworkiaapi.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import dev.maxence.coworkiaapi.entity.Reservation;
import java.time.LocalDateTime;
import java.util.List;

public interface ReservationRepository extends JpaRepository<Reservation, Long> {
    List<Reservation> findByZoneId(Long zoneID);
    List<Reservation> findByDateStart(String date);
    boolean existsByZoneIdAndDateStartLessThanAndDateEndGreaterThan(
        Long zoneId, LocalDateTime dateEnd, LocalDateTime dateStart);
}