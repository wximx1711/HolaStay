package vn.holastay.review;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.holastay.room.Room;
import vn.holastay.room.RoomRepository;
import vn.holastay.room.RoomService;
import vn.holastay.user.UserAccountRepository;
import vn.holastay.viewing.ViewingRequest;
import vn.holastay.viewing.ViewingRequestRepository;

@Service
public class ReviewService {
  public record PublicReview(
      UUID id,
      String authorName,
      short rating,
      String body,
      Instant createdAt,
      String visitEvidence) {}

  public record PublicReviews(int count, double averageRating, List<PublicReview> reviews) {}

  public record PendingReview(
      UUID id,
      UUID roomId,
      String roomTitle,
      String authorName,
      String authorEmail,
      short rating,
      String body,
      Instant createdAt) {}

  private final RoomReviewRepository reviews;
  private final ViewingRequestRepository viewings;
  private final RoomRepository rooms;
  private final UserAccountRepository accounts;
  private final RoomService roomService;

  public ReviewService(
      RoomReviewRepository reviews,
      ViewingRequestRepository viewings,
      RoomRepository rooms,
      UserAccountRepository accounts,
      RoomService roomService) {
    this.reviews = reviews;
    this.viewings = viewings;
    this.rooms = rooms;
    this.accounts = accounts;
    this.roomService = roomService;
  }

  @Transactional(readOnly = true)
  public PublicReviews publicReviews(UUID roomId) {
    publicRoom(roomId);
    List<PublicReview> items =
        reviews.findByRoomIdAndStatusOrderByCreatedAtDesc(roomId, "APPROVED").stream()
            .map(
                review ->
                    new PublicReview(
                        review.id,
                        review.authorName,
                        review.rating,
                        review.body,
                        review.createdAt,
                        viewings
                                .findById(review.viewingRequestId)
                                .filter(viewing -> "VISITED".equals(viewing.status))
                                .isPresent()
                            ? "LANDLORD_REPORTED"
                            : "UNCONFIRMED"))
            .toList();
    double average = items.stream().mapToInt(PublicReview::rating).average().orElse(0);
    return new PublicReviews(items.size(), average, items);
  }

  @Transactional
  public UUID create(
      UUID roomId,
      UUID viewingRequestId,
      String email,
      String authorName,
      short rating,
      String body) {
    publicRoom(roomId);
    ViewingRequest viewing =
        viewings
            .findById(viewingRequestId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    if (!viewing.roomId.equals(roomId)
        || !viewing.guestEmail.equalsIgnoreCase(email.trim())
        || !"VISITED".equals(viewing.status)
        || viewing.visitReportedAt == null) {
      throw new ResponseStatusException(
          HttpStatus.FORBIDDEN, "A landlord-reported visit is required");
    }
    if (reviews.existsByViewingRequestId(viewingRequestId)) {
      throw new ResponseStatusException(HttpStatus.CONFLICT, "Viewing already reviewed");
    }
    return reviews.save(
            new RoomReview(
                roomId,
                viewingRequestId,
                authorName.trim(),
                email.trim().toLowerCase(),
                rating,
                body.trim()))
        .id;
  }

  @Transactional(readOnly = true)
  public List<PendingReview> pending() {
    return reviews.findByStatusOrderByCreatedAtAsc("PENDING").stream()
        .map(
            review -> {
              Room room = rooms.findById(review.roomId).orElseThrow();
              return new PendingReview(
                  review.id,
                  review.roomId,
                  room.title,
                  review.authorName,
                  review.authorEmail,
                  review.rating,
                  review.body,
                  review.createdAt);
            })
        .toList();
  }

  @Transactional
  public void decide(String adminEmail, UUID id, boolean approve, String reason) {
    RoomReview review =
        reviews.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    if (!"PENDING".equals(review.status)) {
      throw new ResponseStatusException(HttpStatus.CONFLICT, "Review already moderated");
    }
    if (!approve && (reason == null || reason.isBlank())) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Rejection reason is required");
    }
    review.status = approve ? "APPROVED" : "REJECTED";
    review.moderationReason = approve ? null : reason.trim();
    review.moderatedBy = accounts.findByEmailIgnoreCase(adminEmail).orElseThrow().id;
    review.moderatedAt = Instant.now();
  }

  private Room publicRoom(UUID id) {
    roomService.publicRoom(id);
    Room room =
        rooms.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    if (!room.visible || !"APPROVED".equals(room.listingStatus)) {
      throw new ResponseStatusException(HttpStatus.NOT_FOUND);
    }
    return room;
  }
}
