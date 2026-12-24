package dev.maxence.coworkiaapi.controller;
import dev.maxence.coworkiaapi.repository.UserRepository;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import dev.maxence.coworkiaapi.entity.User;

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
	public User getCurrentUser() {
  // TODO: Login with JWT
		return userRepository.findById(1L).orElse(null);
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
