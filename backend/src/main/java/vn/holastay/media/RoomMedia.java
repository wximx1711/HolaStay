package vn.holastay.media;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "room_media")
public class RoomMedia {
  @Id public UUID id;

  @Column(name = "room_id", nullable = false)
  public UUID roomId;

  @Column(name = "storage_key", nullable = false, unique = true)
  public String storageKey;

  @Column(name = "mime_type", nullable = false)
  public String mimeType;

  @Column(nullable = false)
  public short position;

  @Column(name = "access_level", nullable = false)
  public String accessLevel;

  @Column(name = "byte_size", nullable = false)
  public long byteSize;

  @Column(name = "created_at", nullable = false)
  public Instant createdAt;

  protected RoomMedia() {}

  public RoomMedia(UUID roomId, String storageKey, String mimeType, short position, long byteSize) {
    this.id = UUID.randomUUID();
    this.roomId = roomId;
    this.storageKey = storageKey;
    this.mimeType = mimeType;
    this.position = position;
    this.accessLevel = "PUBLIC";
    this.byteSize = byteSize;
    this.createdAt = Instant.now();
  }
}
