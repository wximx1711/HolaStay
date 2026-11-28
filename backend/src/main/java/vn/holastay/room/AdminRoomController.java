package vn.holastay.room;

import java.util.UUID;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.holastay.room.RoomDtos.ManagedRoom;

@RestController
@RequestMapping("/api/v1/admin/rooms")
public class AdminRoomController {
  private final RoomService service;

  public AdminRoomController(RoomService service) {
    this.service = service;
  }

  @PostMapping("/{id}/approve")
  public ManagedRoom approve(@PathVariable UUID id) {
    return service.approve(id);
  }
}
