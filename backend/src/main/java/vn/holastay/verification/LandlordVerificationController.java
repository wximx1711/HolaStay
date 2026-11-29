package vn.holastay.verification;

import java.security.Principal;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/landlord/rooms")
public class LandlordVerificationController {
  private final VerificationService service;

  public LandlordVerificationController(VerificationService service) {
    this.service = service;
  }

  @PostMapping("/{id}/verification-requests")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void request(Principal principal, @PathVariable UUID id) {
    service.request(principal.getName(), id);
  }
}
