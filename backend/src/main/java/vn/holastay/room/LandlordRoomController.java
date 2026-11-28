package vn.holastay.room;

import jakarta.validation.Valid;
import java.security.Principal;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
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

    public LandlordRoomController(RoomService service) { this.service = service; }

    @GetMapping
    public Page<ManagedRoom> list(Principal principal, @RequestParam(defaultValue = "0") int page,
                                  @RequestParam(defaultValue = "12") int size) {
        return service.ownedRooms(principal.getName(), page, size);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ManagedRoom create(Principal principal, @Valid @RequestBody CreateRoom request) {
        return service.create(principal.getName(), request);
    }

    @PostMapping("/{id}/submit")
    public ManagedRoom submit(Principal principal, @PathVariable UUID id) {
        return service.submit(principal.getName(), id);
    }
}
