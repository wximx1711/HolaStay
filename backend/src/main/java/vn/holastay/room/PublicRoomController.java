package vn.holastay.room;

import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import vn.holastay.room.RoomDtos.CostQuote;
import vn.holastay.room.RoomDtos.PublicRoom;

@RestController
@RequestMapping("/api/v1/rooms")
public class PublicRoomController {
  private final RoomService service;

  public PublicRoomController(RoomService service) {
    this.service = service;
  }

  @GetMapping
  public Page<PublicRoom> list(
      @RequestParam(defaultValue = "0") int page,
      @RequestParam(defaultValue = "12") int size,
      @RequestParam(required = false) String keyword,
      @RequestParam(required = false) String area,
      @RequestParam(required = false) Long minRent,
      @RequestParam(required = false) Long maxRent,
      @RequestParam(defaultValue = "false") boolean availableOnly,
      @RequestParam(defaultValue = "newest") String sort) {
    return service.publicRooms(page, size, keyword, area, minRent, maxRent, availableOnly, sort);
  }

  @GetMapping("/{id}")
  public PublicRoom detail(@PathVariable UUID id) {
    return service.publicRoom(id);
  }

  @GetMapping("/{id}/cost-quote")
  public CostQuote costQuote(
      @PathVariable UUID id,
      @RequestParam(defaultValue = "100") int electricityKwh,
      @RequestParam(defaultValue = "4") int waterM3) {
    return service.costQuote(id, electricityKwh, waterM3);
  }
}
