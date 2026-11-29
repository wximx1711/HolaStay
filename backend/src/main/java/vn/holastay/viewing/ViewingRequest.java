package vn.holastay.viewing;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "viewing_requests")
public class ViewingRequest {
  @Id public UUID id;

  @Column(name = "room_id", nullable = false)
  public UUID roomId;

  @Column(name = "guest_name", nullable = false)
  public String guestName;

  @Column(name = "guest_email", nullable = false)
  public String guestEmail;

  @Column(name = "desired_at", nullable = false)
  public Instant desiredAt;

  @Column(nullable = false)
  public String status;

  @Column(name = "created_at", nullable = false)
  public Instant createdAt;

  @Column(name = "handled_at")
  public Instant handledAt;

  @Column(name = "visit_reported_at")
  public Instant visitReportedAt;

  protected ViewingRequest() {}

  public ViewingRequest(UUID roomId, String guestName, String guestEmail, Instant desiredAt) {
    this.id = UUID.randomUUID();
    this.roomId = roomId;
    this.guestName = guestName;
    this.guestEmail = guestEmail;
    this.desiredAt = desiredAt;
    this.status = "PENDING";
    this.createdAt = Instant.now();
  }
}
