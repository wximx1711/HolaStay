package vn.holastay.moving;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import vn.holastay.moving.MovingService.OrderReceipt;
import vn.holastay.moving.MovingService.PackageView;

@RestController
@RequestMapping("/api/v1/moving")
public class PublicMovingController {
  public record CreateOrder(
      @NotNull UUID packageId,
      @NotBlank @Size(max = 120) String guestName,
      @NotBlank @Email @Size(max = 320) String guestEmail,
      @NotBlank @Size(max = 300) String pickupAddress,
      @NotBlank @Size(max = 300) String dropoffAddress,
      @NotNull Instant desiredAt) {}

  public record StatusLookup(@NotBlank @Email String email) {}

  private final MovingService service;

  public PublicMovingController(MovingService service) {
    this.service = service;
  }

  @GetMapping("/packages")
  public List<PackageView> packages() {
    return service.publicPackages();
  }

  @PostMapping("/orders")
  @ResponseStatus(HttpStatus.CREATED)
  public OrderReceipt create(@Valid @RequestBody CreateOrder request) {
    return service.createOrder(
        request.packageId(),
        request.guestName(),
        request.guestEmail(),
        request.pickupAddress(),
        request.dropoffAddress(),
        request.desiredAt());
  }

  @PostMapping("/orders/{id}/status")
  public OrderReceipt status(@PathVariable UUID id, @Valid @RequestBody StatusLookup request) {
    return service.guestStatus(id, request.email());
  }
}
