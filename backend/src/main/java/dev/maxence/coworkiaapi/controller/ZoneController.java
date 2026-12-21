package dev.maxence.coworkiaapi.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import dev.maxence.coworkiaapi.repository.ZoneRepository;
import dev.maxence.coworkiaapi.entity.Zone;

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

}
