package dev.maxence.coworkiaapi.controller;


import java.util.List;
import dev.maxence.coworkiaapi.repository.ReservationRepository;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import dev.maxence.coworkiaapi.entity.Reservation;

@RestController
@RequestMapping("/api/reservations")
public class ReservationController {

	private final ReservationRepository reservationRepository;

	public ReservationController(ReservationRepository reservationRepository) {
		this.reservationRepository = reservationRepository;
	}
 
 
	@GetMapping("/")
	public List<Reservation> getAllReservations() {
		return reservationRepository.findAll();
	}

 @GetMapping("/zone/{zoneID}")
	public List<Reservation> getReservationsByZone(@PathVariable("zoneID") Long zoneID) {
		return reservationRepository.findByZoneId(zoneID);
	}
 
 

}
