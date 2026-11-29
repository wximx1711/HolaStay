package vn.holastay.report;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "room_reports")
public class RoomReport {
  @Id public UUID id = UUID.randomUUID();

  @Column(name = "room_id", nullable = false)
  public UUID roomId;

  @Column(name = "reporter_email", nullable = false)
  public String reporterEmail;

  @Column(nullable = false)
  public String reason;

  @Column(nullable = false)
  public String details;

  @Column(nullable = false)
  public String status = "PENDING";

  @Column(name = "admin_notes")
  public String adminNotes;

  @Column(name = "handled_by")
  public UUID handledBy;

  @Column(name = "handled_at")
  public Instant handledAt;

  @Column(name = "created_at", nullable = false)
  public Instant createdAt = Instant.now();

  protected RoomReport() {}

  public RoomReport(UUID roomId, String reporterEmail, String reason, String details) {
    this.roomId = roomId;
    this.reporterEmail = reporterEmail;
    this.reason = reason;
    this.details = details;
  }
}
