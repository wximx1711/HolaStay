package vn.holastay.user;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "users")
public class UserAccount {
  @Id public UUID id;

  @Column(nullable = false, unique = true)
  public String email;

  @Column(name = "email_verified", nullable = false)
  public boolean emailVerified;

  @Column(name = "password_hash", nullable = false)
  public String passwordHash;

  @Column(name = "display_name", nullable = false)
  public String displayName;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false)
  public Role role;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false)
  public Status status;

  @Column(name = "created_at", nullable = false)
  public Instant createdAt;

  @Column(name = "updated_at", nullable = false)
  public Instant updatedAt;

  public enum Role {
    LANDLORD,
    ADMIN
  }

  public enum Status {
    PENDING,
    ACTIVE,
    SUSPENDED
  }

  protected UserAccount() {}

  public UserAccount(String email, String passwordHash, String displayName, Role role) {
    this.id = UUID.randomUUID();
    this.email = email;
    this.passwordHash = passwordHash;
    this.displayName = displayName;
    this.role = role;
    this.status = Status.ACTIVE;
    this.createdAt = Instant.now();
    this.updatedAt = this.createdAt;
  }
}
