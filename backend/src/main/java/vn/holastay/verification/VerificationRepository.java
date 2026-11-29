package vn.holastay.verification;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VerificationRepository extends JpaRepository<VerificationRecord, UUID> {
  boolean existsByRoomIdAndStatus(UUID roomId, String status);

  List<VerificationRecord> findByStatusOrderByRequestedAtAsc(String status);
}
