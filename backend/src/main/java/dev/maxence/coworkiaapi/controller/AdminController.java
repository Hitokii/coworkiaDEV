package dev.maxence.coworkiaapi.controller;

import java.util.List;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import dev.maxence.coworkiaapi.entity.Reservation;
import dev.maxence.coworkiaapi.entity.User;
import dev.maxence.coworkiaapi.entity.Zone;
import dev.maxence.coworkiaapi.repository.ReservationRepository;
import dev.maxence.coworkiaapi.repository.UserRepository;
import dev.maxence.coworkiaapi.repository.ZoneRepository;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    private final UserRepository users;
    private final ReservationRepository reservations;
    private final ZoneRepository zones;

    public AdminController(UserRepository users, ReservationRepository reservations, ZoneRepository zones) {
        this.users = users;
        this.reservations = reservations;
        this.zones = zones;
    }

    @GetMapping("/users")
    public List<User> users() {
        return users.findAll();
    }

    @PatchMapping("/users/{id}/admin")
    public User setAdmin(@PathVariable Long id, @RequestBody AdminRequest request, @AuthenticationPrincipal Jwt jwt) {
        if (request.isAdmin() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Rôle requis");
        }
        if (!request.isAdmin() && id.toString().equals(jwt.getSubject())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Vous ne pouvez pas retirer votre propre rôle admin");
        }
        User user = users.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        user.setIsAdmin(request.isAdmin());
        return users.save(user);
    }

    @DeleteMapping("/users/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteUser(@PathVariable Long id, @AuthenticationPrincipal Jwt jwt) {
        if (id.toString().equals(jwt.getSubject())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Vous ne pouvez pas supprimer votre propre compte");
        }
        User user = users.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        try {
            users.delete(user);
            users.flush();
        } catch (DataIntegrityViolationException ex) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cet utilisateur possède des données liées", ex);
        }
    }

    @GetMapping("/reservations")
    public List<Reservation> reservations() {
        return reservations.findAll();
    }

    @PatchMapping("/reservations/{id}/status")
    public Reservation setStatus(@PathVariable Long id, @RequestBody StatusRequest request) {
        if (request.statut() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Statut requis");
        }
        Reservation reservation = reservations.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        reservation.setStatut(request.statut());
        return reservations.save(reservation);
    }

    @DeleteMapping("/reservations/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteReservation(@PathVariable Long id) {
        Reservation reservation = reservations.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        reservations.delete(reservation);
    }

    @GetMapping("/zones")
    public List<Zone> zones() {
        return zones.findAll();
    }

    @PostMapping("/zones")
    @ResponseStatus(HttpStatus.CREATED)
    public Zone createZone(@RequestBody ZoneRequest request) {
        return zones.save(applyZone(new Zone(), request));
    }

    @PutMapping("/zones/{id}")
    public Zone updateZone(@PathVariable Long id, @RequestBody ZoneRequest request) {
        Zone zone = zones.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        return zones.save(applyZone(zone, request));
    }

    @DeleteMapping("/zones/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteZone(@PathVariable Long id) {
        Zone zone = zones.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        try {
            zones.delete(zone);
            zones.flush();
        } catch (DataIntegrityViolationException ex) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cette zone possède des données liées", ex);
        }
    }

    private Zone applyZone(Zone zone, ZoneRequest request) {
        if (request.name() == null || request.name().isBlank() || request.name().length() > 255
                || request.prix() == null || !Double.isFinite(request.prix()) || request.prix() < 0
                || request.prixParHeure() == null
                || request.state() == null || !List.of("disponible", "complet").contains(request.state())
                || request.site() == null || request.site().isBlank() || request.site().length() > 255
                || (request.description() != null && request.description().length() > 255)
                || (request.thumbnailURL() != null && request.thumbnailURL().length() > 255)
                || (request.capacity() != null && (!Double.isFinite(request.capacity()) || request.capacity() < 0))
                || (request.surface() != null && (!Float.isFinite(request.surface()) || request.surface() < 0))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Zone invalide");
        }
        zone.setName(request.name().trim());
        zone.setDescription(request.description());
        zone.setPrix(request.prix());
        zone.setPrixParHeure(request.prixParHeure());
        zone.setState(request.state());
        zone.setSite(request.site().trim());
        zone.setThumbnailURL(request.thumbnailURL());
        zone.setCapacity(request.capacity());
        zone.setSurface(request.surface());
        zone.setEquipment(request.equipment());
        return zone;
    }

    public record AdminRequest(Boolean isAdmin) {}
    public record StatusRequest(Boolean statut) {}
    public record ZoneRequest(String name, String description, Double prix, Boolean prixParHeure,
        String state, String site, String thumbnailURL, Double capacity, Float surface, String[] equipment) {}
}
