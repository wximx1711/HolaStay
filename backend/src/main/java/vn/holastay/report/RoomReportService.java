package vn.holastay.report;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Set;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.holastay.admin.AuditService;
import vn.holastay.room.Room;
import vn.holastay.room.RoomRepository;
import vn.holastay.room.RoomService;
import vn.holastay.user.UserAccountRepository;

@Service
public class RoomReportService {
  public record ReportView(
      UUID id,
      UUID roomId,
      String roomTitle,
      String reporterEmail,
      String reason,
      String details,
      String status,
      Instant createdAt) {}

  private final RoomReportRepository reports;
  private final RoomRepository rooms;
  private final RoomService roomService;
  private final UserAccountRepository accounts;
  private final AuditService audit;

  public RoomReportService(
      RoomReportRepository reports,
      RoomRepository rooms,
      RoomService roomService,
      UserAccountRepository accounts,
      AuditService audit) {
    this.reports = reports;
    this.rooms = rooms;
    this.roomService = roomService;
    this.accounts = accounts;
    this.audit = audit;
  }

  @Transactional
  public UUID create(UUID roomId, String email, String reason, String details) {
    roomService.publicRoom(roomId);
    if (!Set.of("FALSE_INFORMATION", "UNAVAILABLE", "FRAUD", "OTHER").contains(reason)) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid report reason");
    }
    if (details == null || details.trim().length() < 20 || details.trim().length() > 1000) {
      throw new ResponseStatusException(
          HttpStatus.BAD_REQUEST, "Report details must be 20–1000 characters");
    }
    String normalizedEmail = email.trim().toLowerCase(java.util.Locale.ROOT);
    if (reports.existsByRoomIdAndReporterEmailIgnoreCaseAndCreatedAtAfter(
        roomId, normalizedEmail, Instant.now().minus(7, ChronoUnit.DAYS))) {
      throw new ResponseStatusException(HttpStatus.CONFLICT, "Report already submitted recently");
    }
    return reports.save(new RoomReport(roomId, normalizedEmail, reason, details.trim())).id;
  }

  @Transactional(readOnly = true)
  public Page<ReportView> pending(int page, int size) {
    if (page < 0 || size < 1 || size > 30) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid pagination");
    }
    return reports
        .findByStatusOrderByCreatedAtAsc("PENDING", PageRequest.of(page, size))
        .map(this::view);
  }

  @Transactional
  public ReportView decide(UUID id, String adminEmail, String action, String notes) {
    if (!Set.of("DISMISSED", "HIDDEN").contains(action)) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid report action");
    }
    if (notes == null || notes.trim().length() < 10 || notes.trim().length() > 1000) {
      throw new ResponseStatusException(
          HttpStatus.BAD_REQUEST, "Decision notes must be 10–1000 characters");
    }
    RoomReport report =
        reports.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    if (!"PENDING".equals(report.status)) {
      throw new ResponseStatusException(HttpStatus.CONFLICT, "Report already handled");
    }
    Room room =
        rooms
            .findById(report.roomId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    if ("HIDDEN".equals(action)) {
      if (!"APPROVED".equals(room.listingStatus) || !room.visible) {
        throw new ResponseStatusException(HttpStatus.CONFLICT, "Room is no longer public");
      }
      room.visible = false;
      room.listingStatus = "REJECTED";
      room.verificationStatus = "UNVERIFIED";
      room.moderationReason = notes.trim();
      room.updatedAt = Instant.now();
    }
    report.status = action;
    report.adminNotes = notes.trim();
    report.handledBy = accounts.findByEmailIgnoreCase(adminEmail).orElseThrow().id;
    report.handledAt = Instant.now();
    audit.record(
        adminEmail,
        "HIDDEN".equals(action) ? "ROOM_REPORT_HIDDEN" : "ROOM_REPORT_DISMISSED",
        "ROOM_REPORT",
        report.id);
    return view(report);
  }

  private ReportView view(RoomReport report) {
    String roomTitle = rooms.findById(report.roomId).map(room -> room.title).orElse("Room removed");
    return new ReportView(
        report.id,
        report.roomId,
        roomTitle,
        report.reporterEmail,
        report.reason,
        report.details,
        report.status,
        report.createdAt);
  }
}
