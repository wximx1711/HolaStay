package vn.holastay.media;

import java.util.UUID;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/media")
public class AdminMediaController {
  private final MediaService service;

  public AdminMediaController(MediaService service) {
    this.service = service;
  }

  @GetMapping("/{id}")
  public ResponseEntity<byte[]> image(@PathVariable UUID id) {
    var image = service.adminImage(id);
    return ResponseEntity.ok()
        .contentType(MediaType.parseMediaType(image.mimeType()))
        .header("Cache-Control", "private, no-store")
        .header("X-Content-Type-Options", "nosniff")
        .body(image.bytes());
  }
}
