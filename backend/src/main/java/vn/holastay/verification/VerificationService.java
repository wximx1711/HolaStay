package vn.holastay.verification;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.holastay.property.Property;
import vn.holastay.property.PropertyRepository;
import vn.holastay.room.Room;
import vn.holastay.room.RoomRepository;
import vn.holastay.user.UserAccountRepository;

@Service
public class VerificationService {
  public record PendingVerification(UUID id, UUID roomId, String roomTitle, Instant requestedAt) {}

  private final VerificationRepository verifications;
  private final RoomRepository rooms;
  private final PropertyRepository properties;
  private final UserAccountRepository accounts;

  public VerificationService(
      VerificationRepository verifications,
      RoomRepository rooms,
      PropertyRepository properties,
      UserAccountRepository accounts) {
    this.verifications = verifications;
    this.rooms = rooms;
    this.properties = properties;
    this.accounts = accounts;
  }

  @Transactional
  public void request(String email, UUID roomId) {
    UUID ownerId = accounts.findByEmailIgnoreCase(email).orElseThrow().id;
    Room room =
        rooms.findById(roomId).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    Property property = properties.findById(room.propertyId).orElseThrow();
    if (!property.ownerId.equals(ownerId)) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
    if (!"APPROVED".equals(room.listingStatus) || !room.visible) {
      throw new ResponseStatusException(
          HttpStatus.CONFLICT, "Only published rooms can request verification");
    }
    if (!"UNVERIFIED".equals(room.verificationStatus)
        && !"REJECTED".equals(room.verificationStatus)
        && !"EXPIRED".equals(room.verificationStatus)) {
      throw new ResponseStatusException(
          HttpStatus.CONFLICT, "Verification already pending or active");
    }
    room.verificationStatus = "PENDING";
    room.updatedAt = Instant.now();
    verifications.save(new VerificationRecord(roomId, ownerId));
  }

  @Transactional(readOnly = true)
  public List<PendingVerification> pending() {
    return verifications.findByStatusOrderByRequestedAtAsc("PENDING").stream()
        .map(
            record -> {
              Room room = rooms.findById(record.roomId).orElseThrow();
              return new PendingVerification(record.id, room.id, room.title, record.requestedAt);
            })
        .toList();
  }

  @Transactional
  public void decide(
      String adminEmail, UUID requestId, boolean approved, Instant inspectionAt, String notes) {
    VerificationRecord record =
        verifications
            .findById(requestId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    if (!"PENDING".equals(record.status)) {
      throw new ResponseStatusException(HttpStatus.CONFLICT, "Verification already reviewed");
    }
    Room room = rooms.findById(record.roomId).orElseThrow();
    UUID adminId = accounts.findByEmailIgnoreCase(adminEmail).orElseThrow().id;
    Property property = properties.findById(room.propertyId).orElseThrow();
    if (property.ownerId.equals(adminId)) {
      throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cannot verify own listing");
    }
    if (approved && (!"APPROVED".equals(room.listingStatus) || !room.visible)) {
      throw new ResponseStatusException(HttpStatus.CONFLICT, "Room must be publicly listed");
    }
    if (approved
        && (inspectionAt == null
            || inspectionAt.isAfter(Instant.now())
            || inspectionAt.isBefore(record.requestedAt)
            || notes == null
            || notes.trim().length() < 20)) {
      throw new ResponseStatusException(
          HttpStatus.BAD_REQUEST, "Approval requires completed inspection time and detailed notes");
    }
    if (!approved && (notes == null || notes.isBlank())) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Rejection reason is required");
    }
    record.status = approved ? "VERIFIED" : "REJECTED";
    record.reviewedBy = adminId;
    record.reviewedAt = Instant.now();
    record.inspectionAt = approved ? inspectionAt : null;
    record.internalNotes = notes.trim();
    room.verificationStatus = record.status;
    room.updatedAt = Instant.now();
  }
}
