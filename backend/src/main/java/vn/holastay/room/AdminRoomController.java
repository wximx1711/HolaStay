package vn.holastay.room;

import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import vn.holastay.room.RoomDtos.ManagedRoom;
import vn.holastay.room.RoomDtos.RejectRoom;

@RestController
@RequestMapping("/api/v1/admin/rooms")
public class AdminRoomController {
  private final RoomService service;

  public AdminRoomController(RoomService service) {
    this.service = service;
  }

  @GetMapping
  public Page<ManagedRoom> pending(
      @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "12") int size) {
    return service.pendingRooms(page, size);
  }

  @PostMapping("/{id}/approve")
  public ManagedRoom approve(@PathVariable UUID id) {
    return service.approve(id);
  }

  @PostMapping("/{id}/reject")
  public ManagedRoom reject(@PathVariable UUID id, @Valid @RequestBody RejectRoom request) {
    return service.reject(id, request.reason());
  }
}
