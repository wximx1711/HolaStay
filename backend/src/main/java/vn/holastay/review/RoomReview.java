package vn.holastay.review;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "room_reviews")
public class RoomReview {
  @Id public UUID id;

  @Column(name = "room_id", nullable = false)
  public UUID roomId;

  @Column(name = "viewing_request_id", nullable = false, unique = true)
  public UUID viewingRequestId;

  @Column(name = "author_name", nullable = false)
  public String authorName;

  @Column(name = "author_email", nullable = false)
  public String authorEmail;

  @Column(nullable = false)
  public short rating;

  @Column(nullable = false)
  public String body;

  @Column(nullable = false)
  public String status;

  @Column(name = "moderation_reason")
  public String moderationReason;

  @Column(name = "moderated_by")
  public UUID moderatedBy;

  @Column(name = "moderated_at")
  public Instant moderatedAt;

  @Column(name = "created_at", nullable = false)
  public Instant createdAt;

  protected RoomReview() {}

  public RoomReview(
      UUID roomId,
      UUID viewingRequestId,
      String authorName,
      String authorEmail,
      short rating,
      String body) {
    this.id = UUID.randomUUID();
    this.roomId = roomId;
    this.viewingRequestId = viewingRequestId;
    this.authorName = authorName;
    this.authorEmail = authorEmail;
    this.rating = rating;
    this.body = body;
    this.status = "PENDING";
    this.createdAt = Instant.now();
  }
}
