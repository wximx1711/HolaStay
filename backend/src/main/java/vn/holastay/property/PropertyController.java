package vn.holastay.property;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.security.Principal;
import java.time.Instant;
import java.util.List;
import java.util.Objects;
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
import vn.holastay.room.RoomRepository;
import vn.holastay.user.UserAccountRepository;

@RestController
@RequestMapping("/api/v1/landlord/properties")
public class PropertyController {
  private final PropertyRepository properties;
  private final UserAccountRepository accounts;
  private final RoomRepository rooms;

  public PropertyController(
      PropertyRepository properties, UserAccountRepository accounts, RoomRepository rooms) {
    this.properties = properties;
    this.accounts = accounts;
    this.rooms = rooms;
  }

  public record PropertyRequest(
      @NotBlank @Size(max = 160) String name,
      @NotBlank @Size(max = 300) String address,
      @NotBlank @Size(max = 100) String area,
      @DecimalMin("-90") @DecimalMax("90") BigDecimal latitude,
      @DecimalMin("-180") @DecimalMax("180") BigDecimal longitude) {}

  public record PropertyResponse(
      UUID id,
      String name,
      String address,
      String area,
      BigDecimal latitude,
      BigDecimal longitude) {
    public static PropertyResponse of(Property property) {
      return new PropertyResponse(
          property.id,
          property.name,
          property.address,
          property.area,
          property.latitude,
          property.longitude);
    }
  }

  @GetMapping
  @Transactional(readOnly = true)
  public List<PropertyResponse> list(Principal principal) {
    UUID ownerId = accounts.findByEmailIgnoreCase(principal.getName()).orElseThrow().id;
    return properties.findByOwnerIdOrderByCreatedAtDesc(ownerId).stream()
        .map(PropertyResponse::of)
        .toList();
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  @Transactional
  public PropertyResponse create(Principal principal, @Valid @RequestBody PropertyRequest request) {
    UUID ownerId = accounts.findByEmailIgnoreCase(principal.getName()).orElseThrow().id;
    if ((request.latitude() == null) != (request.longitude() == null)) {
      throw new org.springframework.web.server.ResponseStatusException(
          HttpStatus.BAD_REQUEST, "Both coordinates are required together");
    }
    Property property =
        new Property(
            ownerId, request.name().trim(), request.address().trim(), request.area().trim());
    property.latitude = request.latitude();
    property.longitude = request.longitude();
    properties.save(property);
    return PropertyResponse.of(property);
  }

  @PutMapping("/{id}")
  @Transactional
  public PropertyResponse update(
      Principal principal, @PathVariable UUID id, @Valid @RequestBody PropertyRequest request) {
    UUID ownerId = accounts.findByEmailIgnoreCase(principal.getName()).orElseThrow().id;
    Property property =
        properties
            .findById(id)
            .filter(item -> item.ownerId.equals(ownerId))
            .orElseThrow(
                () ->
                    new org.springframework.web.server.ResponseStatusException(
                        HttpStatus.NOT_FOUND));
    if ((request.latitude() == null) != (request.longitude() == null)) {
      throw new org.springframework.web.server.ResponseStatusException(
          HttpStatus.BAD_REQUEST, "Both coordinates are required together");
    }
    String name = request.name().trim();
    String address = request.address().trim();
    String area = request.area().trim();
    boolean changed =
        !property.name.equals(name)
            || !property.address.equals(address)
            || !property.area.equals(area)
            || !Objects.equals(property.latitude, request.latitude())
            || !Objects.equals(property.longitude, request.longitude());
    if (changed) {
      var affected = rooms.findAllByPropertyId(id);
      if (affected.stream().anyMatch(room -> "PENDING".equals(room.verificationStatus))) {
        throw new org.springframework.web.server.ResponseStatusException(
            HttpStatus.CONFLICT, "Complete verification review before editing property");
      }
      property.name = name;
      property.address = address;
      property.area = area;
      property.latitude = request.latitude();
      property.longitude = request.longitude();
      property.updatedAt = Instant.now();
      for (var room : affected) {
        room.listingStatus = "DRAFT";
        room.visible = false;
        room.verificationStatus = "UNVERIFIED";
        room.updatedAt = Instant.now();
      }
    }
    return PropertyResponse.of(property);
  }
}
