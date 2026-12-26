package dev.maxence.coworkiaapi.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import dev.maxence.coworkiaapi.entity.User;
import dev.maxence.coworkiaapi.service.UserService;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final UserService users;

    public AuthController(UserService users) {
        this.users = users;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public User register(@RequestBody RegistrationRequest request) {
        return users.register(request.username(), request.email(), request.password());
    }

    @PostMapping("/login")
    public LoginResponse login(@RequestBody LoginRequest request) {
        return new LoginResponse(users.login(request.email(), request.password()));
    }

    public record RegistrationRequest(String username, String email, String password) {}
    public record LoginRequest(String email, String password) {}
    public record LoginResponse(String token) {}
}
