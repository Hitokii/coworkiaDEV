package dev.maxence.coworkiaapi.repository;

import dev.maxence.coworkiaapi.entity.Zone;
import jakarta.persistence.LockModeType;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
public interface ZoneRepository extends JpaRepository<Zone, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select z from Zone z where z.id = :id")
    Optional<Zone> findLockedById(@Param("id") Long id);

}
