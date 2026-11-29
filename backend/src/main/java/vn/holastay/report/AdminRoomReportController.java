package vn.holastay.report;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.security.Principal;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import vn.holastay.report.RoomReportService.ReportView;

@RestController
@RequestMapping("/api/v1/admin/reports")
public class AdminRoomReportController {
  public record Decision(
      @NotBlank String action, @NotBlank @Size(min = 10, max = 1000) String notes) {}

  private final RoomReportService service;

  public AdminRoomReportController(RoomReportService service) {
    this.service = service;
  }

  @GetMapping
  public Page<ReportView> pending(
      @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "12") int size) {
    return service.pending(page, size);
  }

  @PostMapping("/{id}/decision")
  public ReportView decide(
      @PathVariable UUID id, @Valid @RequestBody Decision request, Principal principal) {
    return service.decide(id, principal.getName(), request.action(), request.notes());
  }
}
