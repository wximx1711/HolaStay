package vn.holastay.viewing;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import vn.holastay.viewing.ViewingService.CreatedViewing;

@RestController
@RequestMapping("/api/v1/rooms")
public class PublicViewingController {
  public record CreateViewing(
      @NotBlank @Size(max = 120) String guestName,
      @NotBlank @Email @Size(max = 320) String guestEmail,
      @NotNull Instant desiredAt) {}

  private final ViewingService service;

  public record Lookup(@NotNull UUID id, @NotBlank @Email @Size(max = 320) String email) {}

  @PostMapping("/viewing-status")
  public ViewingService.GuestStatus lookup(@Valid @RequestBody Lookup request) {
    return service.lookup(request.id(), request.email());
  }

  public PublicViewingController(ViewingService service) {
    this.service = service;
  }

  @PostMapping("/{id}/viewing-requests")
  @ResponseStatus(HttpStatus.CREATED)
  public CreatedViewing create(@PathVariable UUID id, @Valid @RequestBody CreateViewing request) {
    return service.create(id, request.guestName(), request.guestEmail(), request.desiredAt());
  }
}
