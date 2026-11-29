package vn.holastay.moving;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "moving_orders")
public class MovingOrder {
  @Id public UUID id;

  @Column(name = "package_id", nullable = false)
  public UUID packageId;

  @Column(name = "package_name_snapshot", nullable = false)
  public String packageNameSnapshot;

  @Column(name = "price_vnd_snapshot", nullable = false)
  public long priceVndSnapshot;

  @Column(name = "guest_name", nullable = false)
  public String guestName;

  @Column(name = "guest_email", nullable = false)
  public String guestEmail;

  @Column(name = "pickup_address", nullable = false)
  public String pickupAddress;

  @Column(name = "dropoff_address", nullable = false)
  public String dropoffAddress;

  @Column(name = "desired_at", nullable = false)
  public Instant desiredAt;

  @Column(nullable = false)
  public String status;

  @Column(name = "admin_notes")
  public String adminNotes;

  @Column(name = "handled_by")
  public UUID handledBy;

  @Column(name = "created_at", nullable = false)
  public Instant createdAt;

  @Column(name = "updated_at", nullable = false)
  public Instant updatedAt;

  protected MovingOrder() {}

  public MovingOrder(
      MovingPackage movingPackage,
      String guestName,
      String guestEmail,
      String pickupAddress,
      String dropoffAddress,
      Instant desiredAt) {
    this.id = UUID.randomUUID();
    this.packageId = movingPackage.id;
    this.packageNameSnapshot = movingPackage.name;
    this.priceVndSnapshot = movingPackage.basePriceVnd;
    this.guestName = guestName;
    this.guestEmail = guestEmail;
    this.pickupAddress = pickupAddress;
    this.dropoffAddress = dropoffAddress;
    this.desiredAt = desiredAt;
    this.status = "REQUESTED";
    this.createdAt = Instant.now();
    this.updatedAt = this.createdAt;
  }
}
