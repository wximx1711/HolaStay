package vn.holastay.room;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;
import org.springframework.http.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import vn.holastay.media.MediaService;

@RestController
public class ReferenceController {
  private final JdbcTemplate jdbc;

  public ReferenceController(JdbcTemplate jdbc) {
    this.jdbc = jdbc;
  }

  @PostMapping("/api/v1/admin/references/{id}/photos")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  @org.springframework.transaction.annotation.Transactional
  public void upload(@PathVariable long id, @RequestParam MultipartFile file)
      throws java.io.IOException {
    if (file.isEmpty() || file.getSize() > 5242880)
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
    byte[] bytes = file.getBytes();
    String mime = MediaService.detectType(bytes);
    if (mime == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
    jdbc.update("UPDATE external_listings SET data_verified=false WHERE id=?", id);
    if (jdbc.update(
            "INSERT INTO external_photos(listing_id,original_url,position,mime,content) SELECT id,?,1000,?,? FROM external_listings WHERE id=?",
            "local:" + java.util.UUID.randomUUID(),
            mime,
            bytes,
            id)
        == 0) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
  }

  public record Reference(
      long id,
      String name,
      double lat,
      double lng,
      Long price,
      Long maxPrice,
      String category,
      String amenities,
      Integer capacity,
      Integer bedrooms,
      Integer bathrooms,
      Boolean available,
      String description,
      java.math.BigDecimal sizeM2,
      Long depositVnd,
      boolean dataVerified,
      Long[] photos) {}

  @GetMapping("/api/v1/rooms/references")
  public List<Reference> references() {
    return findReferences(null);
  }

  @GetMapping("/api/v1/rooms/references/{id}")
  public Reference detail(@PathVariable long id) {
    return findReferences(id).stream()
        .findFirst()
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
  }

  private List<Reference> findReferences(Long id) {
    return jdbc.query(
        """
      SELECT l.*, ARRAY(SELECT p.id FROM external_photos p WHERE p.listing_id=l.id ORDER BY position,id) AS photos
      FROM external_listings l WHERE name IS NOT NULL AND latitude BETWEEN 20.975 AND 21.06
      AND longitude BETWEEN 105.47 AND 105.565 AND (CAST(? AS bigint) IS NULL OR l.id=?) ORDER BY imported_at DESC,id
      """,
        (rs, n) ->
            new Reference(
                rs.getLong("id"),
                rs.getString("name"),
                rs.getDouble("latitude"),
                rs.getDouble("longitude"),
                rs.getObject("min_price", Long.class),
                rs.getObject("max_price", Long.class),
                rs.getString("category"),
                rs.getString("amenities"),
                rs.getObject("capacity", Integer.class),
                rs.getObject("bedrooms", Integer.class),
                rs.getObject("bathrooms", Integer.class),
                rs.getObject("listed_available", Boolean.class),
                rs.getString("description"),
                rs.getBigDecimal("size_m2"),
                rs.getObject("deposit_vnd", Long.class),
                rs.getBoolean("data_verified"),
                (Long[]) rs.getArray("photos").getArray()),
        id,
        id);
  }

  @GetMapping("/api/v1/rooms/references/photos/{id}")
  public ResponseEntity<byte[]> image(@PathVariable long id) {
    return jdbc
        .query(
            "SELECT mime,content,encode(sha256(content),'hex') FROM external_photos WHERE id=?",
            (rs, n) ->
                ResponseEntity.ok()
                    .cacheControl(CacheControl.noCache().mustRevalidate())
                    .eTag(rs.getString(3))
                    .contentType(MediaType.parseMediaType(rs.getString(1)))
                    .body(rs.getBytes(2)),
            id)
        .stream()
        .findFirst()
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
  }

  public record Edit(
      Long id,
      @NotBlank @Size(max = 180) String name,
      @Size(max = 100) String category,
      @Size(max = 3000) String amenities,
      @NotNull @DecimalMin("20.975") @DecimalMax("21.06") Double lat,
      @NotNull @DecimalMin("105.47") @DecimalMax("105.565") Double lng,
      @PositiveOrZero @Max(1000000000) Long price,
      @PositiveOrZero @Max(1000000000) Long maxPrice,
      @Size(max = 2000) String description,
      @DecimalMin("0.01") @DecimalMax("99999") @Digits(integer = 5, fraction = 2) java.math.BigDecimal sizeM2,
      @PositiveOrZero @Max(1000000000) Long depositVnd,
      @Min(1) @Max(100) Integer capacity,
      @Min(0) @Max(100) Integer bedrooms,
      @Min(0) @Max(100) Integer bathrooms,
      Boolean available) {}

  @PostMapping("/api/v1/admin/references")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void save(@Valid @RequestBody Edit e) {
    if (e.price() != null && e.maxPrice() != null && e.price() > e.maxPrice())
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
    if (e.id() == null) {
      jdbc.update(
          "INSERT INTO external_listings(name,category,amenities,latitude,longitude,min_price,max_price,description,size_m2,deposit_vnd,capacity,bedrooms,bathrooms,listed_available,edited) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,true)",
          e.name().trim(),
          e.category(),
          e.amenities(),
          e.lat(),
          e.lng(),
          e.price(),
          e.maxPrice(),
          e.description(),
          e.sizeM2(),
          e.depositVnd(),
          e.capacity(),
          e.bedrooms(),
          e.bathrooms(),
          e.available());
    } else if (jdbc.update(
            "UPDATE external_listings SET name=?,category=?,amenities=?,latitude=?,longitude=?,min_price=?,max_price=?,description=?,size_m2=?,deposit_vnd=?,capacity=?,bedrooms=?,bathrooms=?,listed_available=?,data_verified=false,edited=true WHERE id=?",
            e.name().trim(),
            e.category(),
            e.amenities(),
            e.lat(),
            e.lng(),
            e.price(),
            e.maxPrice(),
            e.description(),
            e.sizeM2(),
            e.depositVnd(),
            e.capacity(),
            e.bedrooms(),
            e.bathrooms(),
            e.available(),
            e.id())
        == 0) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
  }
}
