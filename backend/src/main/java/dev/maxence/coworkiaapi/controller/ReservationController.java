package dev.maxence.coworkiaapi.controller;


import java.time.LocalDateTime;
import java.util.List;
import dev.maxence.coworkiaapi.repository.ReservationRepository;
import dev.maxence.coworkiaapi.repository.UserRepository;
import dev.maxence.coworkiaapi.repository.ZoneRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import dev.maxence.coworkiaapi.entity.Reservation;
import dev.maxence.coworkiaapi.entity.User;
import dev.maxence.coworkiaapi.entity.Zone;

@RestController
@RequestMapping("/api/reservations")
public class ReservationController {

	private final ReservationRepository reservationRepository;
	private final UserRepository userRepository;
	private final ZoneRepository zoneRepository;

	public ReservationController(ReservationRepository reservationRepository, UserRepository userRepository,
			ZoneRepository zoneRepository) {
		this.reservationRepository = reservationRepository;
		this.userRepository = userRepository;
		this.zoneRepository = zoneRepository;
	}
 
 
	@GetMapping({"", "/"})
	public List<Reservation> getAllReservations() {
		return reservationRepository.findAll();
	}

	public record CreateReservationRequest(Long zoneId, LocalDateTime dateStart, LocalDateTime dateEnd) {}

	@PostMapping({"", "/"})
	@ResponseStatus(HttpStatus.CREATED)
	@Transactional
	public Reservation createReservation(@RequestBody CreateReservationRequest request, @AuthenticationPrincipal Jwt jwt) {
		if (request.zoneId() == null || request.dateStart() == null || request.dateEnd() == null
				|| !request.dateEnd().isAfter(request.dateStart())) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Zone et dates de réservation valides requises");
		}

		Long userId;
		try {
			userId = Long.valueOf(jwt.getSubject());
		} catch (NumberFormatException ex) {
			throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Utilisateur invalide", ex);
		}
		User user = userRepository.findById(userId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Utilisateur introuvable"));
		Zone zone = zoneRepository.findLockedById(request.zoneId())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Zone introuvable"));
		if (reservationRepository.existsByZoneIdAndDateStartLessThanAndDateEndGreaterThan(
				zone.getId(), request.dateEnd(), request.dateStart())) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Ce créneau est déjà réservé");
		}
		return reservationRepository.save(new Reservation(zone, request.dateStart(), request.dateEnd(), user, true));
	}

 @GetMapping("/zone/{zoneID}")
	public List<Reservation> getReservationsByZone(@PathVariable("zoneID") Long zoneID) {
		return reservationRepository.findByZoneId(zoneID);
	}
 
 

}
