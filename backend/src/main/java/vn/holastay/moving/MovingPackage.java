package vn.holastay.moving;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "moving_packages")
public class MovingPackage {
  @Id public UUID id;

  @Column(nullable = false)
  public String name;

  @Column(nullable = false)
  public String description;

  @Column(name = "base_price_vnd", nullable = false)
  public long basePriceVnd;

  @Column(nullable = false)
  public boolean active;

  @Column(name = "created_at", nullable = false)
  public Instant createdAt;

  @Column(name = "updated_at", nullable = false)
  public Instant updatedAt;

  protected MovingPackage() {}

  public MovingPackage(String name, String description, long basePriceVnd, boolean active) {
    this.id = UUID.randomUUID();
    this.name = name;
    this.description = description;
    this.basePriceVnd = basePriceVnd;
    this.active = active;
    this.createdAt = Instant.now();
    this.updatedAt = this.createdAt;
  }
}
