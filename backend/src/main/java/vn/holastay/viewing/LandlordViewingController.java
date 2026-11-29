package vn.holastay.viewing;

import java.security.Principal;
import java.util.List;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.holastay.viewing.ViewingService.OwnedViewing;

@RestController
@RequestMapping("/api/v1/landlord/viewing-requests")
public class LandlordViewingController {
  private final ViewingService service;

  public LandlordViewingController(ViewingService service) {
    this.service = service;
  }

  @GetMapping
  public List<OwnedViewing> list(Principal principal) {
    return service.owned(principal.getName());
  }

  @PostMapping("/{id}/confirm")
  public OwnedViewing confirm(Principal principal, @PathVariable UUID id) {
    return service.decide(principal.getName(), id, true);
  }

  @PostMapping("/{id}/decline")
  public OwnedViewing decline(Principal principal, @PathVariable UUID id) {
    return service.decide(principal.getName(), id, false);
  }

  @PostMapping("/{id}/report-visit")
  public OwnedViewing reportVisit(Principal principal, @PathVariable UUID id) {
    return service.reportVisit(principal.getName(), id);
  }
}
