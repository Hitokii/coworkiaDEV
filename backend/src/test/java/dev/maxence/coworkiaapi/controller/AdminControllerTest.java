package dev.maxence.coworkiaapi.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import dev.maxence.coworkiaapi.Config;
import dev.maxence.coworkiaapi.entity.Reservation;
import dev.maxence.coworkiaapi.entity.User;
import dev.maxence.coworkiaapi.entity.Zone;
import dev.maxence.coworkiaapi.repository.ReservationRepository;
import dev.maxence.coworkiaapi.repository.UserRepository;
import dev.maxence.coworkiaapi.repository.ZoneRepository;

@WebMvcTest(AdminController.class)
@Import(Config.class)
@TestPropertySource(properties = "JWT_SECRET=01234567890123456789012345678901")
class AdminControllerTest {
    @Autowired private MockMvc mvc;
    @MockitoBean private UserRepository users;
    @MockitoBean private ReservationRepository reservations;
    @MockitoBean private ZoneRepository zones;

    @BeforeEach
    void setUp() {
        User admin = new User("admin", "admin@example.com", true);
        admin.setId(1L);
        User ordinary = new User("user", "user@example.com", false);
        ordinary.setId(2L);
        when(users.findById(1L)).thenReturn(Optional.of(admin));
        when(users.findById(2L)).thenReturn(Optional.of(ordinary));
    }

    @Test
    void requiresAnAdminForReadingAndWriting() throws Exception {
        mvc.perform(options("/api/admin/users/2/admin")
                .header("Origin", "http://localhost:4200")
                .header("Access-Control-Request-Method", "PATCH")
                .header("Access-Control-Request-Headers", "authorization,content-type"))
            .andExpect(status().isOk())
            .andExpect(header().string("Access-Control-Allow-Methods", org.hamcrest.Matchers.containsString("PATCH")));
        mvc.perform(get("/api/admin/users")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/admin/users").with(jwt().jwt(token -> token.subject("2"))))
            .andExpect(status().isForbidden());
        mvc.perform(delete("/api/admin/zones/9").with(jwt().jwt(token -> token.subject("2"))))
            .andExpect(status().isForbidden());
        mvc.perform(post("/api/zones").with(jwt().jwt(token -> token.subject("2"))))
            .andExpect(status().isForbidden());
        mvc.perform(delete("/api/zones/9")).andExpect(status().isUnauthorized());
        when(users.findAll()).thenReturn(List.of(new User("user", "user@example.com", false)));
        mvc.perform(get("/api/admin/users").with(jwt().jwt(token -> token.subject("1"))))
            .andExpect(status().isOk()).andExpect(jsonPath("$[0].username").value("user"))
            .andExpect(jsonPath("$[0].passwordHash").doesNotExist());
    }

    @Test
    void changesRoleButProtectsOwnAccount() throws Exception {
        when(users.save(any(User.class))).thenAnswer(call -> call.getArgument(0));
        mvc.perform(patch("/api/admin/users/2/admin").with(jwt().jwt(token -> token.subject("1")))
                .contentType(MediaType.APPLICATION_JSON).content("{\"isAdmin\":true}"))
            .andExpect(status().isOk()).andExpect(jsonPath("$.isAdmin").value(true));
        mvc.perform(patch("/api/admin/users/1/admin").with(jwt().jwt(token -> token.subject("1")))
                .contentType(MediaType.APPLICATION_JSON).content("{\"isAdmin\":false}"))
            .andExpect(status().isConflict());
        mvc.perform(delete("/api/admin/users/1").with(jwt().jwt(token -> token.subject("1"))))
            .andExpect(status().isConflict());
        mvc.perform(patch("/api/admin/users/2/admin").with(jwt().jwt(token -> token.subject("1")))
                .contentType(MediaType.APPLICATION_JSON).content("{}"))
            .andExpect(status().isBadRequest());
    }

    @Test
    void updatesAndDeletesReservations() throws Exception {
        Reservation reservation = new Reservation();
        reservation.setId(3L);
        when(reservations.findById(3L)).thenReturn(Optional.of(reservation));
        when(reservations.save(any(Reservation.class))).thenAnswer(call -> call.getArgument(0));
        mvc.perform(patch("/api/admin/reservations/3/status").with(jwt().jwt(token -> token.subject("1")))
                .contentType(MediaType.APPLICATION_JSON).content("{\"statut\":true}"))
            .andExpect(status().isOk()).andExpect(jsonPath("$.statut").value(true));
        mvc.perform(delete("/api/admin/reservations/3").with(jwt().jwt(token -> token.subject("1"))))
            .andExpect(status().isNoContent());
        verify(reservations).delete(reservation);
    }

    @Test
    void validatesAndSavesZonesAndReportsLinkedData() throws Exception {
        Zone zone = new Zone();
        zone.setId(4L);
        when(zones.findById(4L)).thenReturn(Optional.of(zone));
        when(zones.save(any(Zone.class))).thenAnswer(call -> call.getArgument(0));
        String body = "{\"name\":\"Bureau\",\"prix\":5,\"prixParHeure\":true,\"state\":\"disponible\","
            + "\"thumbnailURL\":\"https://example.com/image.png\",\"capacity\":4,\"surface\":12,"
            + "\"equipment\":[\"Wifi\"],\"description\":\"Calme\"}";
        mvc.perform(post("/api/admin/zones").with(jwt().jwt(token -> token.subject("1")))
                .contentType(MediaType.APPLICATION_JSON).content(body))
            .andExpect(status().isCreated()).andExpect(jsonPath("$.equipment[0]").value("Wifi"));
        mvc.perform(put("/api/admin/zones/4").with(jwt().jwt(token -> token.subject("1")))
                .contentType(MediaType.APPLICATION_JSON).content(body))
            .andExpect(status().isOk()).andExpect(jsonPath("$.surface").value(12));
        mvc.perform(post("/api/admin/zones").with(jwt().jwt(token -> token.subject("1")))
                .contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"X\",\"prix\":-1}"))
            .andExpect(status().isBadRequest());
        doThrow(new DataIntegrityViolationException("linked")).when(zones).flush();
        mvc.perform(delete("/api/admin/zones/4").with(jwt().jwt(token -> token.subject("1"))))
            .andExpect(status().isConflict());
    }
}
