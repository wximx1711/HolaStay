package vn.holastay.auth;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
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
import org.springframework.web.bind.annotation.PutMapping;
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
  private final AuthFlowService authFlow;

  public AuthController(
      UserAccountRepository accounts,
      PasswordEncoder encoder,
      AuthenticationConfiguration configuration,
      AuthFlowService authFlow)
      throws Exception {
    this.accounts = accounts;
    this.encoder = encoder;
    this.authenticationManager = configuration.getAuthenticationManager();
    this.authFlow = authFlow;
  }

  public record RegisterRequest(
      @NotBlank @Size(max = 320) @Pattern(
              regexp = "(?:[A-Za-z0-9_.-]{3,40}|[A-Za-z0-9_.+%-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,})")
          String email,
      @NotBlank @Size(min = 12, max = 128) String password,
      @NotBlank @Size(max = 120) String displayName) {}

  public record LoginRequest(@NotBlank String email, @NotBlank String password) {}

  public record AccountResponse(String email, String displayName, String role) {}

  public record Accepted(String message) {}

  public record EmailRequest(@NotBlank @Email @Size(max = 320) String email) {}

  public record CodeRequest(
      @NotBlank @Email @Size(max = 320) String email,
      @NotBlank @Pattern(regexp = "[0-9]{6}") String code) {}

  public record ResetRequest(
      @NotBlank @Email @Size(max = 320) String email,
      @NotBlank @Pattern(regexp = "[0-9]{6}") String code,
      @NotBlank @Size(min = 12, max = 128) String newPassword) {}

  public record ChangePasswordRequest(
      @NotBlank String currentPassword, @NotBlank @Size(min = 12, max = 128) String newPassword) {}

  public record UpdateProfileRequest(@NotBlank @Size(max = 120) String displayName) {}

  @PostMapping("/register")
  @ResponseStatus(HttpStatus.ACCEPTED)
  public Accepted register(@Valid @RequestBody RegisterRequest request) {
    authFlow.register(request.email(), request.password(), request.displayName());
    return new Accepted("Registration request received");
  }

  @PostMapping("/verify-email/resend")
  @ResponseStatus(HttpStatus.ACCEPTED)
  public Accepted resendVerification(@Valid @RequestBody EmailRequest request) {
    authFlow.resendVerification(request.email());
    return new Accepted("If eligible, a new code has been sent");
  }

  @PostMapping("/verify-email")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void verifyEmail(@Valid @RequestBody CodeRequest request) {
    authFlow.verify(request.email(), request.code());
  }

  @PostMapping("/password-reset/request")
  @ResponseStatus(HttpStatus.ACCEPTED)
  public Accepted requestReset(@Valid @RequestBody EmailRequest request) {
    authFlow.requestReset(request.email());
    return new Accepted("If eligible, a reset code has been sent");
  }

  @PostMapping("/password-reset/complete")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void reset(@Valid @RequestBody ResetRequest request) {
    authFlow.reset(request.email(), request.code(), request.newPassword());
  }

  @GetMapping("/features")
  public Map<String, Boolean> features() {
    return Map.of("emailAvailable", authFlow.emailAvailable());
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

  @PutMapping("/profile")
  @Transactional
  public AccountResponse updateProfile(
      Authentication authentication,
      HttpServletRequest request,
      @Valid @RequestBody UpdateProfileRequest update) {
    if (authentication == null || !authentication.isAuthenticated()) {
      throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
    }
    UserAccount account = accounts.findByEmailIgnoreCase(authentication.getName()).orElseThrow();
    account.displayName = update.displayName().trim();
    account.updatedAt = java.time.Instant.now();
    request.getSession(true).setAttribute("HOLASTAY_AUTH_STAMP", account.updatedAt);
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
