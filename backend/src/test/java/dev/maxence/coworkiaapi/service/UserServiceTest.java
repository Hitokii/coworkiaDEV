package dev.maxence.coworkiaapi.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import java.nio.charset.StandardCharsets;
import java.util.Optional;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.web.server.ResponseStatusException;

import com.nimbusds.jose.jwk.source.ImmutableSecret;

import dev.maxence.coworkiaapi.entity.User;
import dev.maxence.coworkiaapi.repository.UserRepository;
import tools.jackson.databind.ObjectMapper;

class UserServiceTest {
    private UserRepository repository;
    private UserService service;
    private BCryptPasswordEncoder passwords;
    private SecretKey key;

    @BeforeEach
    void setUp() {
        repository = mock(UserRepository.class);
        passwords = new BCryptPasswordEncoder();
        key = new SecretKeySpec("01234567890123456789012345678901".getBytes(StandardCharsets.UTF_8), "HmacSHA256");
        service = new UserService(repository, passwords, new NimbusJwtEncoder(new ImmutableSecret<>(key)));
    }

    @Test
    void registrationHashesPasswordAndNeverSerializesIt() {
        when(repository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));
        User user = service.register(" Alice ", " ALICE@example.com ", "password123");

        assertEquals("Alice", user.getUsername());
        assertEquals("alice@example.com", user.getEmail());
        assertFalse(user.getIsAdmin());
        assertNotEquals("password123", user.getPasswordHash());
        assertTrue(passwords.matches("password123", user.getPasswordHash()));
        String json = new ObjectMapper().writeValueAsString(user);
        assertFalse(json.contains("password"));
        assertFalse(json.contains(user.getPasswordHash()));
    }

    @Test
    void loginIssuesSignedExpiringTokenForTheUser() {
        User user = new User("Alice", "alice@example.com", false);
        user.setId(42L);
        user.setPasswordHash(passwords.encode("password123"));
        when(repository.findByEmail("alice@example.com")).thenReturn(Optional.of(user));

        String token = service.login(" ALICE@example.com ", "password123");
        var jwt = NimbusJwtDecoder.withSecretKey(key).macAlgorithm(MacAlgorithm.HS256).build().decode(token);
        assertEquals("42", jwt.getSubject());
        assertNotNull(jwt.getExpiresAt());
        assertEquals(3600, jwt.getExpiresAt().getEpochSecond() - jwt.getIssuedAt().getEpochSecond());
    }

    @Test
    void rejectsWrongPasswordAndLegacyUsersWithoutHashes() {
        User user = new User("Alice", "alice@example.com", false);
        when(repository.findByEmail("alice@example.com")).thenReturn(Optional.of(user));
        assertEquals(HttpStatus.UNAUTHORIZED,
            assertThrows(ResponseStatusException.class, () -> service.login(user.getEmail(), "password123")).getStatusCode());
        user.setPasswordHash(passwords.encode("password123"));
        assertEquals(HttpStatus.UNAUTHORIZED,
            assertThrows(ResponseStatusException.class, () -> service.login(user.getEmail(), "incorrect")).getStatusCode());
    }

    @Test
    void rejectsInvalidAndDuplicateRegistrations() {
        assertEquals(HttpStatus.BAD_REQUEST,
            assertThrows(ResponseStatusException.class, () -> service.register("Alice", "alice@example.com", "short")).getStatusCode());
        assertEquals(HttpStatus.BAD_REQUEST,
            assertThrows(ResponseStatusException.class, () -> service.register("Alice", "alice@example.com", "é".repeat(37))).getStatusCode());
        when(repository.findByEmail("alice@example.com")).thenReturn(Optional.of(new User()));
        assertEquals(HttpStatus.CONFLICT,
            assertThrows(ResponseStatusException.class, () -> service.register("Alice", "alice@example.com", "password123")).getStatusCode());
        verify(repository, never()).save(any());
    }
}
