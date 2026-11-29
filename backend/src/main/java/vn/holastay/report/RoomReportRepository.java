package vn.holastay.report;

import java.time.Instant;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RoomReportRepository extends JpaRepository<RoomReport, UUID> {
  Page<RoomReport> findByStatusOrderByCreatedAtAsc(String status, Pageable pageable);

  boolean existsByRoomIdAndReporterEmailIgnoreCaseAndCreatedAtAfter(
      UUID roomId, String reporterEmail, Instant after);
}
