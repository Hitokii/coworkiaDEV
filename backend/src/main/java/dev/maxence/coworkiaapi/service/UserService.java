package dev.maxence.coworkiaapi.service;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Locale;
import java.util.regex.Pattern;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import dev.maxence.coworkiaapi.entity.User;
import dev.maxence.coworkiaapi.repository.UserRepository;

@Service
public class UserService {
    private static final Pattern EMAIL = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");
    private final UserRepository users;
    private final PasswordEncoder passwords;
    private final JwtEncoder tokens;

    public UserService(UserRepository users, PasswordEncoder passwords, JwtEncoder tokens) {
        this.users = users;
        this.passwords = passwords;
        this.tokens = tokens;
    }

    public User register(String username, String email, String password) {
        String normalizedEmail = normalizeEmail(email);
        String normalizedUsername = username == null ? "" : username.trim();
        int passwordBytes = password == null ? 0 : password.getBytes(StandardCharsets.UTF_8).length;
        if (normalizedUsername.isEmpty() || normalizedUsername.length() > 255
                || !validEmail(normalizedEmail) || passwordBytes < 8 || passwordBytes > 72
                || password.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Details invalides");
        }
        if (users.findByEmail(normalizedEmail).isPresent() || users.findByUsername(normalizedUsername).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email ou nom d'utilisateur déjà utilisé");
        }
        User user = new User(normalizedUsername, normalizedEmail, false);
        user.setPasswordHash(passwords.encode(password));
        try {
            return users.save(user);
        } catch (DataIntegrityViolationException ex) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email ou nom d'utilisateur déjà utilisé", ex);
        }
    }

    public String login(String email, String password) {
        String normalizedEmail = normalizeEmail(email);
        if (!validEmail(normalizedEmail) || password == null || password.isEmpty()
                || password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Identifiants invalides");
        }
        User user = users.findByEmail(normalizedEmail)
            .filter(found -> found.getPasswordHash() != null && passwords.matches(password, found.getPasswordHash()))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Identifiants invalides"));
        Instant now = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
            .subject(user.getId().toString())
            .issuedAt(now)
            .expiresAt(now.plus(1, ChronoUnit.HOURS))
            .build();
        return tokens.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims))
            .getTokenValue();
    }

    private String normalizeEmail(String email) {
        return email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
    }

    private boolean validEmail(String email) {
        return email.length() <= 255 && EMAIL.matcher(email).matches();
    }
}
