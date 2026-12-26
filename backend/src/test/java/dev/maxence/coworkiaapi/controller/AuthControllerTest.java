package dev.maxence.coworkiaapi.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;

import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import dev.maxence.coworkiaapi.Config;
import dev.maxence.coworkiaapi.entity.User;
import dev.maxence.coworkiaapi.repository.UserRepository;
import dev.maxence.coworkiaapi.service.UserService;
import tools.jackson.databind.ObjectMapper;

@WebMvcTest(controllers = {AuthController.class, UserController.class})
@Import({Config.class, UserService.class})
@TestPropertySource(properties = "JWT_SECRET=01234567890123456789012345678901")
class AuthControllerTest {
    @Autowired private MockMvc mvc;
    @Autowired private PasswordEncoder passwords;
    @Autowired private ObjectMapper json;
    @MockitoBean private UserRepository users;

    @Test
    void adminApiRequiresCurrentDatabaseAdminRole() throws Exception {
        User user = new User("Alice", "alice@example.com", false);
        user.setId(42L);
        when(users.findById(42L)).thenReturn(Optional.of(user));

        mvc.perform(get("/api/admin/example")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/admin/example").with(jwt().jwt(token -> token.subject("42"))))
            .andExpect(status().isForbidden());
        mvc.perform(get("/api/admin/example").with(jwt().jwt(token -> token.subject("invalid"))))
            .andExpect(status().isForbidden());
        user.setIsAdmin(true);
        // No endpoint exists yet; a 404 shows the security check allowed this request through.
        mvc.perform(get("/api/admin/example").with(jwt().jwt(token -> token.subject("42"))))
            .andExpect(status().isNotFound());
        user.setIsAdmin(false);
        mvc.perform(get("/api/admin/example").with(jwt().jwt(token -> token.subject("42"))))
            .andExpect(status().isForbidden());
    }

    @Test
    void registrationAndLoginProtectCurrentUser() throws Exception {
        when(users.save(any(User.class))).thenAnswer(invocation -> {
            User user = invocation.getArgument(0);
            user.setId(42L);
            return user;
        });
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                .content("{\"username\":\"Alice\",\"email\":\"alice@example.com\",\"password\":\"password123\"}"))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.isAdmin").value(false))
            .andExpect(jsonPath("$.passwordHash").doesNotExist());

        User user = new User("Alice", "alice@example.com", false);
        user.setId(42L);
        user.setPasswordHash(passwords.encode("password123"));
        when(users.findByEmail("alice@example.com")).thenReturn(Optional.of(user));
        when(users.findById(42L)).thenReturn(Optional.of(user));

        mvc.perform(get("/api/users/current")).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"alice@example.com\",\"password\":\"wrong\"}"))
            .andExpect(status().isUnauthorized());
        String response = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"alice@example.com\",\"password\":\"password123\"}"))
            .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        String token = json.readTree(response).get("token").asString();
        mvc.perform(get("/api/users/current").header("Authorization", "Bearer " + token))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.id").value(42))
            .andExpect(jsonPath("$.passwordHash").doesNotExist());
        mvc.perform(get("/api/users/current").header("Authorization", "Bearer " + token + "invalid"))
            .andExpect(status().isUnauthorized());
    }
}
