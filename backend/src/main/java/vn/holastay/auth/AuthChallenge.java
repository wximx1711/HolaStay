package vn.holastay.auth;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;
import vn.holastay.notification.email.EmailService.Purpose;

@Entity
@Table(name = "auth_challenges")
public class AuthChallenge {
  @Id public UUID id;

  @Column(name = "user_id", nullable = false)
  public UUID userId;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false)
  public Purpose purpose;

  @Column(name = "code_hmac", nullable = false)
  public String codeHmac;

  @Column(name = "expires_at", nullable = false)
  public Instant expiresAt;

  @Column(name = "last_sent_at", nullable = false)
  public Instant lastSentAt;

  @Column(name = "window_started_at", nullable = false)
  public Instant windowStartedAt;

  @Column(name = "sends_in_window", nullable = false)
  public short sendsInWindow;

  @Column(nullable = false)
  public short attempts;

  @Column(name = "consumed_at")
  public Instant consumedAt;

  protected AuthChallenge() {}

  public AuthChallenge(UUID userId, Purpose purpose, String codeHmac, Instant now) {
    this.id = UUID.randomUUID();
    this.userId = userId;
    this.purpose = purpose;
    this.codeHmac = codeHmac;
    this.expiresAt = now.plusSeconds(600);
    this.lastSentAt = now;
    this.windowStartedAt = now;
    this.sendsInWindow = 1;
    this.attempts = 0;
  }
}
