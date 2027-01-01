package vn.holastay.viewing;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.holastay.property.Property;
import vn.holastay.property.PropertyRepository;
import vn.holastay.room.Room;
import vn.holastay.room.RoomRepository;
import vn.holastay.room.RoomService;
import vn.holastay.user.UserAccountRepository;

@Service
public class ViewingService {
  public record CreatedViewing(UUID id, String status) {}

  public record GuestStatus(UUID roomId, Instant desiredAt, String status) {}

  @Transactional(readOnly = true)
  public GuestStatus lookup(UUID id, String email) {
    ViewingRequest request =
        requests
            .findById(id)
            .filter(r -> r.guestEmail.equalsIgnoreCase(email.trim()))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    return new GuestStatus(request.roomId, request.desiredAt, request.status);
  }

  public record OwnedViewing(
      UUID id,
      UUID roomId,
      String roomTitle,
      String guestName,
      String guestEmail,
      Instant desiredAt,
      String status) {}

  private final ViewingRequestRepository requests;
  private final RoomRepository rooms;
  private final PropertyRepository properties;
  private final UserAccountRepository accounts;
  private final RoomService roomService;

  public ViewingService(
      ViewingRequestRepository requests,
      RoomRepository rooms,
      PropertyRepository properties,
      UserAccountRepository accounts,
      RoomService roomService) {
    this.requests = requests;
    this.rooms = rooms;
    this.properties = properties;
    this.accounts = accounts;
    this.roomService = roomService;
  }

  @Transactional
  public CreatedViewing create(
      UUID roomId, String guestName, String guestEmail, Instant desiredAt) {
    if (desiredAt == null || !desiredAt.isAfter(Instant.now())) {
      throw new ResponseStatusException(
          HttpStatus.BAD_REQUEST, "Viewing time must be in the future");
    }
    Room room =
        rooms.findById(roomId).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    roomService.publicRoom(roomId);
    if (!room.visible || !"APPROVED".equals(room.listingStatus)) {
      throw new ResponseStatusException(HttpStatus.NOT_FOUND);
    }
    if (!"AVAILABLE".equals(room.occupancyStatus)) {
      throw new ResponseStatusException(HttpStatus.CONFLICT, "Room is not available for viewing");
    }
    ViewingRequest request =
        requests.save(
            new ViewingRequest(
                roomId, guestName.trim(), guestEmail.trim().toLowerCase(), desiredAt));
    return new CreatedViewing(request.id, request.status);
  }

  @Transactional(readOnly = true)
  public List<OwnedViewing> owned(String email) {
    UUID ownerId = accounts.findByEmailIgnoreCase(email).orElseThrow().id;
    return requests.findOwned(ownerId).stream().map(this::dto).toList();
  }

  @Transactional
  public OwnedViewing decide(String email, UUID id, boolean confirm) {
    ViewingRequest request =
        requests.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    Room room = rooms.findById(request.roomId).orElseThrow();
    Property property = properties.findById(room.propertyId).orElseThrow();
    UUID ownerId = accounts.findByEmailIgnoreCase(email).orElseThrow().id;
    if (!property.ownerId.equals(ownerId)) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
    if (!"PENDING".equals(request.status)) {
      throw new ResponseStatusException(HttpStatus.CONFLICT, "Viewing already handled");
    }
    if (confirm
        && (!room.visible
            || !"APPROVED".equals(room.listingStatus)
            || !"AVAILABLE".equals(room.occupancyStatus)
            || !request.desiredAt.isAfter(Instant.now()))) {
      throw new ResponseStatusException(
          HttpStatus.CONFLICT, "Room or viewing time is no longer available");
    }
    request.status = confirm ? "CONFIRMED" : "DECLINED";
    request.handledAt = Instant.now();
    return dto(request);
  }

  @Transactional
  public OwnedViewing reportVisit(String email, UUID id) {
    ViewingRequest request =
        requests.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    Room room = rooms.findById(request.roomId).orElseThrow();
    Property property = properties.findById(room.propertyId).orElseThrow();
    UUID ownerId = accounts.findByEmailIgnoreCase(email).orElseThrow().id;
    if (!property.ownerId.equals(ownerId)) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
    if (!"CONFIRMED".equals(request.status) || !request.desiredAt.isBefore(Instant.now())) {
      throw new ResponseStatusException(
          HttpStatus.CONFLICT, "A past confirmed appointment is required");
    }
    request.status = "VISITED";
    request.visitReportedAt = Instant.now();
    return dto(request);
  }

  private OwnedViewing dto(ViewingRequest request) {
    Room room = rooms.findById(request.roomId).orElseThrow();
    return new OwnedViewing(
        request.id,
        room.id,
        room.title,
        request.guestName,
        request.guestEmail,
        request.desiredAt,
        request.status);
  }
}
