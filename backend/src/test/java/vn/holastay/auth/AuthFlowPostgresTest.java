package vn.holastay.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Instant;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.holastay.notification.email.EmailService;
import vn.holastay.notification.email.EmailService.Purpose;
import vn.holastay.user.UserAccount;
import vn.holastay.user.UserAccountRepository;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.NONE)
@EnabledIfEnvironmentVariable(named = "TEST_DATABASE_URL", matches = ".+")
class AuthFlowPostgresTest {
  @DynamicPropertySource
  static void database(DynamicPropertyRegistry registry) {
    registry.add("spring.datasource.url", () -> System.getenv("TEST_DATABASE_URL"));
    registry.add("spring.datasource.username", () -> System.getenv("DATABASE_USERNAME"));
    registry.add("spring.datasource.password", () -> System.getenv("DATABASE_PASSWORD"));
    registry.add("AUTH_OTP_HMAC_KEY", () -> "test-only-key-with-at-least-32-characters-long");
    registry.add("ADMIN_BOOTSTRAP_EMAIL", () -> "");
    registry.add("ADMIN_BOOTSTRAP_PASSWORD", () -> "");
    registry.add("holastay.dev-seed.enabled", () -> false);
  }

  @Autowired private AuthFlowService flow;
  @Autowired private AuthChallengeRepository challenges;
  @Autowired private UserAccountRepository accounts;
  @Autowired private PasswordEncoder encoder;
  @MockitoBean private EmailService email;

  @Test
  @Transactional
  void registrationVerificationAndResetRequireOneTimeCodes() {
    when(email.available()).thenReturn(true);
    String address = "auth-" + UUID.randomUUID() + "@gmail.com";
    String oldPassword = "valid-password-123";
    flow.register(address, oldPassword, "Test landlord");
    UserAccount account = accounts.findByEmailIgnoreCase(address).orElseThrow();
    assertThat(account.status).isEqualTo(UserAccount.Status.PENDING);
    assertThat(encoder.matches(oldPassword, account.passwordHash)).isTrue();
    ArgumentCaptor<String> codes = ArgumentCaptor.forClass(String.class);
    verify(email)
        .sendCode(
            org.mockito.ArgumentMatchers.eq(address),
            codes.capture(),
            org.mockito.ArgumentMatchers.eq(Purpose.VERIFY_EMAIL));
    String verificationCode = codes.getValue();
    assertThat(verificationCode).matches("[0-9]{6}");
    assertThat(
            challenges
                .findByUserIdAndPurpose(account.id, Purpose.VERIFY_EMAIL)
                .orElseThrow()
                .codeHmac)
        .doesNotContain(verificationCode);
    assertThrows(
        ResponseStatusException.class,
        () -> flow.verify(address, "999999".equals(verificationCode) ? "888888" : "999999"));
    flow.verify(address, verificationCode);
    assertThat(account.status).isEqualTo(UserAccount.Status.ACTIVE);
    assertThrows(ResponseStatusException.class, () -> flow.verify(address, verificationCode));

    flow.requestReset(address);
    verify(email)
        .sendCode(
            org.mockito.ArgumentMatchers.eq(address),
            codes.capture(),
            org.mockito.ArgumentMatchers.eq(Purpose.RESET_PASSWORD));
    String resetCode = codes.getValue();
    flow.reset(address, resetCode, "new-valid-password-123");
    assertThat(encoder.matches("new-valid-password-123", account.passwordHash)).isTrue();
    assertThrows(
        ResponseStatusException.class,
        () -> flow.reset(address, resetCode, "another-valid-password-123"));
  }

  @Test
  @Transactional
  void ordinaryUsernameDoesNotSendMailOrPermitRecovery() {
    for (String address :
        java.util.List.of(
            "tester" + UUID.randomUUID().toString().substring(0, 8),
            "qa" + UUID.randomUUID() + "@example.invalid")) {
      flow.register(address, "ordinary-password-123", "Owner");
      var account = accounts.findByEmailIgnoreCase(address).orElseThrow();
      assertThat(account.status).isEqualTo(UserAccount.Status.ACTIVE);
      assertThat(account.emailVerified).isFalse();
      flow.requestReset(address);
      flow.resendVerification(address);
      assertThrows(
          ResponseStatusException.class, () -> flow.reset(address, "123456", "different-password"));
    }
    org.mockito.Mockito.verifyNoInteractions(email);
  }

  @Test
  @Transactional
  void expiredAndLockedCodesAreRejected() {
    when(email.available()).thenReturn(true);
    String address = "auth-" + UUID.randomUUID() + "@gmail.com";
    flow.register(address, "valid-password-123", "Test landlord");
    UserAccount account = accounts.findByEmailIgnoreCase(address).orElseThrow();
    AuthChallenge challenge =
        challenges.findByUserIdAndPurpose(account.id, Purpose.VERIFY_EMAIL).orElseThrow();
    challenge.expiresAt = Instant.now().minusSeconds(1);
    assertThrows(ResponseStatusException.class, () -> flow.verify(address, "123456"));
    challenge.expiresAt = Instant.now().plusSeconds(600);
    challenge.attempts = 5;
    assertThrows(ResponseStatusException.class, () -> flow.verify(address, "123456"));
  }
}
