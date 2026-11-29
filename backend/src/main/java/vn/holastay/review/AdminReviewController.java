package vn.holastay.review;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Size;
import java.security.Principal;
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
import vn.holastay.review.ReviewService.PendingReview;

@RestController
@RequestMapping("/api/v1/admin/reviews")
public class AdminReviewController {
  public record ReviewDecision(boolean approved, @Size(max = 500) String reason) {}

  private final ReviewService service;

  public AdminReviewController(ReviewService service) {
    this.service = service;
  }

  @GetMapping
  public List<PendingReview> pending() {
    return service.pending();
  }

  @PostMapping("/{id}/decision")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void decide(
      Principal principal, @PathVariable UUID id, @Valid @RequestBody ReviewDecision request) {
    service.decide(principal.getName(), id, request.approved(), request.reason());
  }
}
