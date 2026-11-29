package vn.holastay.report;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/rooms")
public class PublicRoomReportController {
  public record CreateReport(
      @NotBlank @Email @Size(max = 320) String email,
      @NotBlank String reason,
      @NotBlank @Size(min = 20, max = 1000) String details) {}

  public record Receipt(UUID id, String status) {}

  private final RoomReportService service;

  public PublicRoomReportController(RoomReportService service) {
    this.service = service;
  }

  @PostMapping("/{id}/reports")
  @ResponseStatus(HttpStatus.CREATED)
  public Receipt create(@PathVariable UUID id, @Valid @RequestBody CreateReport request) {
    return new Receipt(
        service.create(id, request.email(), request.reason(), request.details()), "PENDING");
  }
}
