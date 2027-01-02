package vn.holastay.room;

import jakarta.validation.Valid;
import java.security.Principal;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import vn.holastay.admin.AuditService;
import vn.holastay.room.RoomDtos.ManagedRoom;
import vn.holastay.room.RoomDtos.RejectRoom;

@RestController
@RequestMapping("/api/v1/admin/rooms")
public class AdminRoomController {
  private final RoomService service;
  private final AuditService audit;

  public AdminRoomController(RoomService service, AuditService audit) {
    this.service = service;
    this.audit = audit;
  }

  @GetMapping("/inventory")
  public Page<ManagedRoom> inventory(@RequestParam(defaultValue = "0") int page) {
    return service.inventory(page);
  }

  @org.springframework.web.bind.annotation.PutMapping("/{id}")
  @Transactional
  public ManagedRoom edit(
      @PathVariable UUID id, @Valid @RequestBody RoomDtos.CreateRoom request, Principal principal) {
    ManagedRoom result = service.adminEdit(id, request);
    audit.record(principal.getName(), "ROOM_EDITED", "ROOM", id);
    return result;
  }

  @GetMapping
  public Page<ManagedRoom> pending(
      @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "12") int size) {
    return service.pendingRooms(page, size);
  }

  @PostMapping("/{id}/approve")
  @Transactional
  public ManagedRoom approve(@PathVariable UUID id, Principal principal) {
    ManagedRoom room = service.approve(id);
    audit.record(principal.getName(), "ROOM_APPROVED", "ROOM", id);
    return room;
  }

  @PostMapping("/{id}/reject")
  @Transactional
  public ManagedRoom reject(
      @PathVariable UUID id, @Valid @RequestBody RejectRoom request, Principal principal) {
    ManagedRoom room = service.reject(id, request.reason());
    audit.record(principal.getName(), "ROOM_REJECTED", "ROOM", id);
    return room;
  }
}
