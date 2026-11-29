package vn.holastay.review;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import vn.holastay.review.ReviewService.PublicReviews;

@RestController
@RequestMapping("/api/v1/rooms")
public class PublicReviewController {
  public record CreateReview(
      @NotNull UUID viewingRequestId,
      @NotBlank @Email @Size(max = 320) String email,
      @NotBlank @Size(max = 120) String authorName,
      @Min(1) @Max(5) short rating,
      @NotBlank @Size(min = 20, max = 2000) String body) {}

  public record CreatedReview(UUID id, String status) {}

  private final ReviewService service;

  public PublicReviewController(ReviewService service) {
    this.service = service;
  }

  @GetMapping("/{id}/reviews")
  public PublicReviews list(@PathVariable UUID id) {
    return service.publicReviews(id);
  }

  @PostMapping("/{id}/reviews")
  @ResponseStatus(HttpStatus.CREATED)
  public CreatedReview create(@PathVariable UUID id, @Valid @RequestBody CreateReview request) {
    UUID reviewId =
        service.create(
            id,
            request.viewingRequestId(),
            request.email(),
            request.authorName(),
            request.rating(),
            request.body());
    return new CreatedReview(reviewId, "PENDING");
  }
}
