package dev.maxence.coworkiaapi.controller;
import dev.maxence.coworkiaapi.repository.UserRepository;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import dev.maxence.coworkiaapi.entity.User;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

@RestController
@RequestMapping("/api/users")
public class UserController {
	private final UserRepository userRepository;

	public UserController(UserRepository userRepository) {
		this.userRepository = userRepository;
	}

	@GetMapping("/{id}")
	public User getUserById(@PathVariable("id") Long id) {
		return userRepository.findById(id).orElse(null);
	}

	@GetMapping("/")
	public Iterable<User> getAllUsers() {
		return userRepository.findAll();
	}

	@GetMapping("/current")
	public User getCurrentUser(@AuthenticationPrincipal Jwt jwt) {
		try {
			return userRepository.findById(Long.parseLong(jwt.getSubject()))
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
		} catch (NumberFormatException | NullPointerException ex) {
			throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
		}
	}

	@GetMapping("/email/{email}")
	public User getUserByEmail(@PathVariable("email") String email) {
		return userRepository.findByEmail(email).orElse(null);
	}
 
	@GetMapping("/username/{username}")
	public User getUserByUsername(@PathVariable("username") String username) {
		return userRepository.findByUsername(username).orElse(null);
	}
 
}
