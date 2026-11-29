package vn.holastay.media;

import java.security.Principal;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1/landlord")
public class LandlordMediaController {
  public record UploadedMedia(UUID id) {}

  private final MediaService service;

  public LandlordMediaController(MediaService service) {
    this.service = service;
  }

  @PostMapping(value = "/rooms/{roomId}/media", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
  @ResponseStatus(HttpStatus.CREATED)
  public UploadedMedia upload(
      Principal principal, @PathVariable UUID roomId, @RequestPart MultipartFile file) {
    return new UploadedMedia(service.upload(principal.getName(), roomId, file));
  }

  @GetMapping("/media/{id}")
  public ResponseEntity<byte[]> image(Principal principal, @PathVariable UUID id) {
    var image = service.landlordImage(principal.getName(), id);
    return ResponseEntity.ok()
        .contentType(MediaType.parseMediaType(image.mimeType()))
        .header("Cache-Control", "private, no-store")
        .header("X-Content-Type-Options", "nosniff")
        .body(image.bytes());
  }

  @DeleteMapping("/media/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void delete(Principal principal, @PathVariable UUID id) {
    service.delete(principal.getName(), id);
  }
}
