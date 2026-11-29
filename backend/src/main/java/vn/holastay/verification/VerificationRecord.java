package vn.holastay.verification;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "verification_records")
public class VerificationRecord {
  @Id public UUID id;

  @Column(name = "room_id", nullable = false)
  public UUID roomId;

  @Column(name = "requested_by", nullable = false)
  public UUID requestedBy;

  @Column(name = "reviewed_by")
  public UUID reviewedBy;

  @Column(nullable = false)
  public String status;

  @Column(name = "internal_notes")
  public String internalNotes;

  @Column(name = "requested_at", nullable = false)
  public Instant requestedAt;

  @Column(name = "reviewed_at")
  public Instant reviewedAt;

  @Column(name = "inspection_at")
  public Instant inspectionAt;

  protected VerificationRecord() {}

  public VerificationRecord(UUID roomId, UUID requestedBy) {
    this.id = UUID.randomUUID();
    this.roomId = roomId;
    this.requestedBy = requestedBy;
    this.status = "PENDING";
    this.requestedAt = Instant.now();
  }
}
