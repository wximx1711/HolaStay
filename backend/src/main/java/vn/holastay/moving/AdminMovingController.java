package vn.holastay.moving;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.security.Principal;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import vn.holastay.admin.AuditService;
import vn.holastay.moving.MovingService.AdminOrder;
import vn.holastay.moving.MovingService.PackageView;

@RestController
@RequestMapping("/api/v1/admin/moving")
public class AdminMovingController {
  public record PackageRequest(
      @NotBlank @Size(max = 120) String name,
      @NotBlank @Size(max = 600) String description,
      @Min(0) long basePriceVnd,
      boolean active) {}

  public record StatusRequest(@NotBlank String status, @Size(max = 1000) String notes) {}

  private final MovingService service;
  private final AuditService audit;

  public AdminMovingController(MovingService service, AuditService audit) {
    this.service = service;
    this.audit = audit;
  }

  @GetMapping("/packages")
  public List<PackageView> packages() {
    return service.allPackages();
  }

  @PostMapping("/packages")
  @ResponseStatus(HttpStatus.CREATED)
  @Transactional
  public PackageView createPackage(
      @Valid @RequestBody PackageRequest request, Principal principal) {
    PackageView result =
        service.createPackage(
            request.name(), request.description(), request.basePriceVnd(), request.active());
    audit.record(principal.getName(), "MOVING_PACKAGE_CREATED", "MOVING_PACKAGE", result.id());
    return result;
  }

  @PutMapping("/packages/{id}")
  @Transactional
  public PackageView updatePackage(
      @PathVariable UUID id, @Valid @RequestBody PackageRequest request, Principal principal) {
    PackageView result =
        service.updatePackage(
            id, request.name(), request.description(), request.basePriceVnd(), request.active());
    audit.record(principal.getName(), "MOVING_PACKAGE_UPDATED", "MOVING_PACKAGE", id);
    return result;
  }

  @GetMapping("/orders")
  public List<AdminOrder> orders() {
    return service.allOrders();
  }

  @PostMapping("/orders/{id}/status")
  @Transactional
  public AdminOrder transition(
      Principal principal, @PathVariable UUID id, @Valid @RequestBody StatusRequest request) {
    AdminOrder order =
        service.transition(principal.getName(), id, request.status(), request.notes());
    audit.record(principal.getName(), "MOVING_ORDER_UPDATED", "MOVING_ORDER", id);
    return order;
  }
}
