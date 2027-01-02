package vn.holastay.room;

import jakarta.validation.Valid;
import java.security.Principal;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import vn.holastay.room.RoomDtos.CreateRoom;
import vn.holastay.room.RoomDtos.ManagedRoom;

@RestController
@RequestMapping("/api/v1/landlord/rooms")
public class LandlordRoomController {
  private final RoomService service;

  public LandlordRoomController(RoomService service) {
    this.service = service;
  }

  @GetMapping("/{id}/ownership")
  public boolean owns(@PathVariable UUID id, Principal principal) {
    return service.owns(principal.getName(), id);
  }

  @GetMapping
  public Page<ManagedRoom> list(
      Principal principal,
      @RequestParam(defaultValue = "0") int page,
      @RequestParam(defaultValue = "12") int size) {
    return service.ownedRooms(principal.getName(), page, size);
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public ManagedRoom create(Principal principal, @Valid @RequestBody CreateRoom request) {
    return service.create(principal.getName(), request);
  }

  @PutMapping("/{id}")
  public ManagedRoom update(
      Principal principal, @PathVariable UUID id, @Valid @RequestBody CreateRoom request) {
    return service.update(principal.getName(), id, request);
  }

  public record OccupancyRequest(
      @jakarta.validation.constraints.NotBlank @jakarta.validation.constraints.Pattern(
              regexp = "AVAILABLE|RESERVED|OCCUPIED|UNAVAILABLE")
          String status) {}

  @PutMapping("/{id}/occupancy")
  public ManagedRoom occupancy(
      Principal principal, @PathVariable UUID id, @Valid @RequestBody OccupancyRequest request) {
    return service.setOccupancy(principal.getName(), id, request.status());
  }

  @PostMapping("/{id}/submit")
  public ManagedRoom submit(Principal principal, @PathVariable UUID id) {
    return service.submit(principal.getName(), id);
  }
}
