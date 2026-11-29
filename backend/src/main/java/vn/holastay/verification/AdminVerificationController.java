package vn.holastay.verification;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.security.Principal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import vn.holastay.admin.AuditService;
import vn.holastay.verification.VerificationService.PendingVerification;

@RestController
@RequestMapping("/api/v1/admin/verification-requests")
public class AdminVerificationController {
  public record DecisionRequest(
      boolean approved, Instant inspectionAt, @NotBlank @Size(max = 2000) String notes) {}

  private final VerificationService service;
  private final AuditService audit;

  public AdminVerificationController(VerificationService service, AuditService audit) {
    this.service = service;
    this.audit = audit;
  }

  @GetMapping
  public List<PendingVerification> pending() {
    return service.pending();
  }

  @PostMapping("/{id}/decision")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  @Transactional
  public void decide(
      Principal principal, @PathVariable UUID id, @Valid @RequestBody DecisionRequest request) {
    service.decide(
        principal.getName(), id, request.approved(), request.inspectionAt(), request.notes());
    audit.record(
        principal.getName(),
        request.approved() ? "VERIFICATION_APPROVED" : "VERIFICATION_REJECTED",
        "VERIFICATION",
        id);
  }
}
