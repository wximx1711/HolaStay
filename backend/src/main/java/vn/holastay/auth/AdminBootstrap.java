package vn.holastay.auth;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import vn.holastay.user.UserAccount;
import vn.holastay.user.UserAccountRepository;

@Component
@Order(0)
public class AdminBootstrap implements ApplicationRunner {
  private final UserAccountRepository accounts;
  private final PasswordEncoder encoder;
  private final String email;
  private final String password;

  public AdminBootstrap(
      UserAccountRepository accounts,
      PasswordEncoder encoder,
      @Value("${ADMIN_BOOTSTRAP_EMAIL:}") String email,
      @Value("${ADMIN_BOOTSTRAP_PASSWORD:}") String password) {
    this.accounts = accounts;
    this.encoder = encoder;
    this.email = email;
    this.password = password;
  }

  @Override
  public void run(ApplicationArguments args) {
    if (accounts.existsByRole(UserAccount.Role.ADMIN)) return;
    if (email.isBlank() && password.isBlank()) return;
    if (email.isBlank() || password.length() < 16 || !email.contains("@")) {
      throw new IllegalStateException(
          "Admin bootstrap requires an email and a password of at least 16 characters");
    }
    if (accounts.findByEmailIgnoreCase(email).isPresent()) {
      throw new IllegalStateException("Admin bootstrap email already belongs to an account");
    }
    accounts.save(
        new UserAccount(
            email.trim().toLowerCase(),
            encoder.encode(password),
            "Administrator",
            UserAccount.Role.ADMIN));
  }
}
