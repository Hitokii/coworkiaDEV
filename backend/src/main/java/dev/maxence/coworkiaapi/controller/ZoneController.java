package dev.maxence.coworkiaapi.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import dev.maxence.coworkiaapi.entity.Zone;
import dev.maxence.coworkiaapi.repository.ZoneRepository;

@RestController
@RequestMapping("/api/zones")
public class ZoneController {
 
 private final ZoneRepository zoneRepository;

 public ZoneController(ZoneRepository zoneRepository) {
     this.zoneRepository = zoneRepository;
 }

 @GetMapping
 public List<Zone> getAllZones() {
     return zoneRepository.findAll();
 }

 @GetMapping("/{id}")
 public Zone getZoneById(@PathVariable Long id) {
     return zoneRepository.findById(id).orElse(null);
 }

 @PostMapping
 public Zone createZone(@RequestBody Zone zone) {
     return zoneRepository.save(zone);
 }

}
