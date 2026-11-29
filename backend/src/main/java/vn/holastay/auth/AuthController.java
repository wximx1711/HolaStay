package vn.holastay.auth;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.Locale;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import vn.holastay.user.UserAccount;
import vn.holastay.user.UserAccountRepository;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {
  private final UserAccountRepository accounts;
  private final PasswordEncoder encoder;
  private final AuthenticationManager authenticationManager;

  public AuthController(
      UserAccountRepository accounts,
      PasswordEncoder encoder,
      AuthenticationConfiguration configuration)
      throws Exception {
    this.accounts = accounts;
    this.encoder = encoder;
    this.authenticationManager = configuration.getAuthenticationManager();
  }

  public record RegisterRequest(
      @NotBlank @Email String email,
      @NotBlank @Size(min = 12, max = 128) String password,
      @NotBlank @Size(max = 120) String displayName) {}

  public record LoginRequest(@NotBlank String email, @NotBlank String password) {}

  public record AccountResponse(String email, String displayName, String role) {}

  public record ChangePasswordRequest(
      @NotBlank String currentPassword, @NotBlank @Size(min = 12, max = 128) String newPassword) {}

  @PostMapping("/register")
  @Transactional
  public AccountResponse register(@Valid @RequestBody RegisterRequest request) {
    String email = request.email().trim().toLowerCase(Locale.ROOT);
    if (accounts.findByEmailIgnoreCase(email).isPresent()) {
      throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already registered");
    }
    UserAccount account =
        accounts.save(
            new UserAccount(
                email,
                encoder.encode(request.password()),
                request.displayName().trim(),
                UserAccount.Role.LANDLORD));
    return new AccountResponse(account.email, account.displayName, account.role.name());
  }

  @PostMapping("/login")
  public AccountResponse login(
      @Valid @RequestBody LoginRequest request, HttpServletRequest servletRequest) {
    Authentication authentication =
        authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(request.email(), request.password()));
    servletRequest.getSession(true);
    servletRequest.changeSessionId();
    SecurityContext context = SecurityContextHolder.createEmptyContext();
    context.setAuthentication(authentication);
    SecurityContextHolder.setContext(context);
    servletRequest
        .getSession(true)
        .setAttribute(HttpSessionSecurityContextRepository.SPRING_SECURITY_CONTEXT_KEY, context);
    UserAccount account = accounts.findByEmailIgnoreCase(authentication.getName()).orElseThrow();
    servletRequest.getSession(true).setAttribute("HOLASTAY_AUTH_STAMP", account.updatedAt);
    return new AccountResponse(account.email, account.displayName, account.role.name());
  }

  @GetMapping("/csrf")
  public Map<String, String> csrf(CsrfToken token) {
    return Map.of("headerName", token.getHeaderName(), "token", token.getToken());
  }

  @GetMapping("/me")
  public AccountResponse me(Authentication authentication) {
    if (authentication == null || !authentication.isAuthenticated()) {
      throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
    }
    UserAccount account = accounts.findByEmailIgnoreCase(authentication.getName()).orElseThrow();
    return new AccountResponse(account.email, account.displayName, account.role.name());
  }

  @PostMapping("/change-password")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  @Transactional
  public void changePassword(
      Authentication authentication,
      HttpServletRequest request,
      @Valid @RequestBody ChangePasswordRequest change) {
    if (authentication == null || !authentication.isAuthenticated()) {
      throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
    }
    UserAccount account = accounts.findByEmailIgnoreCase(authentication.getName()).orElseThrow();
    if (!encoder.matches(change.currentPassword(), account.passwordHash)) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Current password is incorrect");
    }
    if (encoder.matches(change.newPassword(), account.passwordHash)) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "New password must differ");
    }
    account.passwordHash = encoder.encode(change.newPassword());
    account.updatedAt = java.time.Instant.now();
    HttpSession session = request.getSession(false);
    if (session != null) session.invalidate();
    SecurityContextHolder.clearContext();
  }
}
