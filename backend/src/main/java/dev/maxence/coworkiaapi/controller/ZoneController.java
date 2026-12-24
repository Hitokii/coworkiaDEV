package dev.maxence.coworkiaapi.controller;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import dev.maxence.coworkiaapi.entity.Reservation;
import dev.maxence.coworkiaapi.entity.Zone;
import dev.maxence.coworkiaapi.repository.ReservationRepository;
import dev.maxence.coworkiaapi.repository.ZoneRepository;

@RestController
@RequestMapping("/api/zones")
public class ZoneController {
 
 private final ZoneRepository zoneRepository;
 private final ReservationRepository reservationRepository;

 public ZoneController(ZoneRepository zoneRepository, ReservationRepository reservationRepository) {
     this.zoneRepository = zoneRepository;
     this.reservationRepository = reservationRepository;
 }

 @GetMapping
 public List<Zone> getAllZones() {
     return zoneRepository.findAll();
 }

 @GetMapping("/{id}")
 public Zone getZoneById(@PathVariable Long id) {
     return zoneRepository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
 }

 @GetMapping("/state/{statut}")
 public List<Zone> getZonesByState(@PathVariable("statut") String statut) {
     List<Zone> allZones = zoneRepository.findAll();
     List<Zone> filteredZones = allZones.stream()
                                       .filter(zone -> zone.getState().equals(statut))
                                       .toList();
     return filteredZones;
 }


 @GetMapping("/date/{date}")
 public List<Zone> getZonesByDate(@PathVariable("date") String date) {
    // find zone not reserved on the given date
    List<Reservation> reservations = reservationRepository.findByDateStart(date);
    List<Zone> reservedZones = reservations.stream()
                                           .map(Reservation::getZone)
                                           .distinct()
                                           .toList();

    List<Zone> allZones = zoneRepository.findAll();
    List<Zone> availableZones = allZones.stream()
                                        .filter(zone -> !reservedZones.contains(zone))
                                        .toList();

    return availableZones;
 }


 @PostMapping
 public Zone createZone(@RequestBody Zone zone) {
     return zoneRepository.save(zone);
 }
 
 @DeleteMapping("/{id}")
 public void deleteZone(@PathVariable Long id) {
     if (!zoneRepository.existsById(id)) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
     zoneRepository.deleteById(id);
 }
}
