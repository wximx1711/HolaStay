package vn.holastay.review;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RoomReviewRepository extends JpaRepository<RoomReview, UUID> {
  List<RoomReview> findByRoomIdAndStatusOrderByCreatedAtDesc(UUID roomId, String status);

  List<RoomReview> findByStatusOrderByCreatedAtAsc(String status);

  boolean existsByViewingRequestId(UUID viewingRequestId);

  boolean existsByRoomIdAndAuthorEmail(UUID roomId, String authorEmail);
}
