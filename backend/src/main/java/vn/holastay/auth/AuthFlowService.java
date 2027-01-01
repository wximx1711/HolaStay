package vn.holastay.auth;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.HexFormat;
import java.util.Locale;
import java.util.UUID;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.holastay.notification.email.EmailService;
import vn.holastay.notification.email.EmailService.Purpose;
import vn.holastay.user.UserAccount;
import vn.holastay.user.UserAccountRepository;

@Service
public class AuthFlowService {
  private static final SecureRandom RANDOM = new SecureRandom();
  private final UserAccountRepository accounts;
  private final AuthChallengeRepository challenges;
  private final PasswordEncoder encoder;
  private final EmailService email;
  private final byte[] hmacKey;

  public AuthFlowService(
      UserAccountRepository accounts,
      AuthChallengeRepository challenges,
      PasswordEncoder encoder,
      EmailService email,
      @Value("${AUTH_OTP_HMAC_KEY:}") String hmacKey) {
    this.accounts = accounts;
    this.challenges = challenges;
    this.encoder = encoder;
    this.email = email;
    this.hmacKey = hmacKey.getBytes(StandardCharsets.UTF_8);
  }

  public boolean emailAvailable() {
    return email.available() && hmacKey.length >= 32;
  }

  @Transactional
  public void register(String emailAddress, String password, String displayName) {
    String address = normalize(emailAddress);
    boolean gmail = address.endsWith("@gmail.com");
    if (gmail) requireEmail();
    String hash = encoder.encode(password);
    if (accounts.findByEmailIgnoreCase(address).isPresent()) return;
    UserAccount account =
        new UserAccount(address, hash, displayName.trim(), UserAccount.Role.LANDLORD);
    if (gmail) account.status = UserAccount.Status.PENDING;
    accounts.save(account);
    if (gmail) issue(account, Purpose.VERIFY_EMAIL);
  }

  @Transactional
  public void resendVerification(String emailAddress) {
    if (!normalize(emailAddress).endsWith("@gmail.com")) return;
    requireEmail();
    accounts
        .findByEmailIgnoreCase(normalize(emailAddress))
        .filter(account -> account.status == UserAccount.Status.PENDING)
        .ifPresent(account -> issue(account, Purpose.VERIFY_EMAIL));
  }

  @Transactional(noRollbackFor = ResponseStatusException.class)
  public void verify(String emailAddress, String code) {
    UserAccount account =
        accounts
            .findByEmailIgnoreCase(normalize(emailAddress))
            .filter(user -> user.status == UserAccount.Status.PENDING)
            .orElseThrow(this::invalidCode);
    consume(account.id, Purpose.VERIFY_EMAIL, code);
    account.emailVerified = true;
    account.status = UserAccount.Status.ACTIVE;
    account.updatedAt = Instant.now();
  }

  @Transactional
  public void requestReset(String emailAddress) {
    if (!normalize(emailAddress).endsWith("@gmail.com")) return;
    requireEmail();
    accounts
        .findByEmailIgnoreCase(normalize(emailAddress))
        .filter(account -> account.emailVerified && account.status == UserAccount.Status.ACTIVE)
        .ifPresent(account -> issue(account, Purpose.RESET_PASSWORD));
  }

  @Transactional(noRollbackFor = ResponseStatusException.class)
  public void reset(String emailAddress, String code, String newPassword) {
    UserAccount account =
        accounts
            .findByEmailIgnoreCase(normalize(emailAddress))
            .filter(
                user ->
                    user.emailVerified
                        && user.email.endsWith("@gmail.com")
                        && user.status == UserAccount.Status.ACTIVE)
            .orElseThrow(this::invalidCode);
    consume(account.id, Purpose.RESET_PASSWORD, code);
    account.passwordHash = encoder.encode(newPassword);
    account.updatedAt = Instant.now();
  }

  private void requireEmail() {
    if (!emailAvailable()) {
      throw new ResponseStatusException(
          HttpStatus.SERVICE_UNAVAILABLE, "Email verification is not configured");
    }
  }

  private void issue(UserAccount account, Purpose purpose) {
    Instant now = Instant.now();
    AuthChallenge challenge = challenges.findByUserIdAndPurpose(account.id, purpose).orElse(null);
    if (challenge != null) {
      if (challenge.lastSentAt.plusSeconds(60).isAfter(now)) return;
      if (challenge.windowStartedAt.plusSeconds(86_400).isBefore(now)) {
        challenge.windowStartedAt = now;
        challenge.sendsInWindow = 0;
      }
      if (challenge.sendsInWindow >= 5) return;
    }
    String code = String.format(Locale.ROOT, "%06d", RANDOM.nextInt(1_000_000));
    if (challenge == null) {
      challenge = new AuthChallenge(account.id, purpose, digest(account.id, purpose, code), now);
      challenges.save(challenge);
    } else {
      challenge.codeHmac = digest(account.id, purpose, code);
      challenge.expiresAt = now.plusSeconds(600);
      challenge.lastSentAt = now;
      challenge.sendsInWindow++;
      challenge.attempts = 0;
      challenge.consumedAt = null;
    }
    email.sendCode(account.email, code, purpose);
  }

  private void consume(UUID userId, Purpose purpose, String code) {
    AuthChallenge challenge =
        challenges.findByUserIdAndPurpose(userId, purpose).orElseThrow(this::invalidCode);
    Instant now = Instant.now();
    if (challenge.consumedAt != null
        || !challenge.expiresAt.isAfter(now)
        || challenge.attempts >= 5) {
      throw invalidCode();
    }
    challenge.attempts++;
    byte[] expected = challenge.codeHmac.getBytes(StandardCharsets.US_ASCII);
    byte[] actual = digest(userId, purpose, code).getBytes(StandardCharsets.US_ASCII);
    if (!MessageDigest.isEqual(expected, actual)) throw invalidCode();
    challenge.consumedAt = now;
  }

  private String digest(UUID userId, Purpose purpose, String code) {
    try {
      Mac mac = Mac.getInstance("HmacSHA256");
      mac.init(new SecretKeySpec(hmacKey, "HmacSHA256"));
      return HexFormat.of()
          .formatHex(
              mac.doFinal((userId + ":" + purpose + ":" + code).getBytes(StandardCharsets.UTF_8)));
    } catch (Exception exception) {
      throw new IllegalStateException("OTP hashing is unavailable", exception);
    }
  }

  private ResponseStatusException invalidCode() {
    return new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid or expired code");
  }

  private String normalize(String email) {
    return email.trim().toLowerCase(Locale.ROOT);
  }
}
