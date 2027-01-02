package vn.holastay.room;

import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.holastay.media.MediaService;
import vn.holastay.property.Property;
import vn.holastay.property.PropertyRepository;
import vn.holastay.room.RoomDtos.CostQuote;
import vn.holastay.room.RoomDtos.CreateRoom;
import vn.holastay.room.RoomDtos.ManagedRoom;
import vn.holastay.room.RoomDtos.PublicRoom;
import vn.holastay.user.UserAccount;
import vn.holastay.user.UserAccountRepository;

@Service
public class RoomService {
  private final RoomRepository rooms;
  private final PropertyRepository properties;
  private final UserAccountRepository accounts;
  private final MediaService media;

  public RoomService(
      RoomRepository rooms,
      PropertyRepository properties,
      UserAccountRepository accounts,
      MediaService media) {
    this.rooms = rooms;
    this.properties = properties;
    this.accounts = accounts;
    this.media = media;
  }

  @Transactional(readOnly = true)
  public Page<PublicRoom> publicRooms(int page, int size) {
    return publicRooms(page, size, null, null, null, null, false, "newest");
  }

  @Transactional(readOnly = true)
  public Page<PublicRoom> publicRooms(
      int page,
      int size,
      String keyword,
      String area,
      Long minRent,
      Long maxRent,
      boolean availableOnly,
      String sort) {
    if (page < 0
        || size < 1
        || size > 30
        || (minRent != null && minRent < 0)
        || (maxRent != null && maxRent < 0)
        || (minRent != null && maxRent != null && minRent > maxRent)) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid room search parameters");
    }
    String cleanKeyword = blankToNull(keyword);
    String cleanArea = blankToNull(area);
    if ((cleanKeyword != null && cleanKeyword.length() > 100)
        || (cleanArea != null && cleanArea.length() > 100)) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Search text is too long");
    }
    Sort ordering =
        switch (sort) {
          case "newest" -> Sort.by("createdAt").descending();
          case "price_asc" -> Sort.by("rentVnd").ascending().and(Sort.by("createdAt").descending());
          case "price_desc" ->
              Sort.by("rentVnd").descending().and(Sort.by("createdAt").descending());
          default ->
              throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid sort order");
        };
    return rooms
        .searchPublic(
            cleanKeyword,
            cleanArea,
            minRent,
            maxRent,
            availableOnly,
            PageRequest.of(page, size, ordering))
        .map(this::publicDto);
  }

  private String blankToNull(String value) {
    return value == null || value.isBlank() ? null : value.trim();
  }

  @Transactional(readOnly = true)
  public PublicRoom publicRoom(UUID id) {
    Room room =
        rooms.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    if (!room.visible || !"APPROVED".equals(room.listingStatus) || !activeOwner(room)) {
      throw new ResponseStatusException(HttpStatus.NOT_FOUND);
    }
    return publicDto(room);
  }

  @Transactional(readOnly = true)
  public CostQuote costQuote(UUID id, int electricityKwh, int waterM3) {
    if (electricityKwh < 0 || electricityKwh > 10_000 || waterM3 < 0 || waterM3 > 1_000) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid consumption estimate");
    }
    Room room =
        rooms.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    if (!room.visible || !"APPROVED".equals(room.listingStatus) || !activeOwner(room)) {
      throw new ResponseStatusException(HttpStatus.NOT_FOUND);
    }
    try {
      long electricity = Math.multiplyExact(room.electricityVnd, electricityKwh);
      long water = Math.multiplyExact(room.waterVnd, waterM3);
      long fixed = Math.addExact(room.internetVnd, room.serviceVnd);
      fixed = Math.addExact(fixed, room.parkingVnd);
      long monthly = Math.addExact(Math.addExact(room.rentVnd, electricity), water);
      monthly = Math.addExact(monthly, fixed);
      return new CostQuote(
          monthly, Math.addExact(monthly, room.depositVnd), electricity, water, fixed);
    } catch (ArithmeticException exception) {
      throw new ResponseStatusException(
          HttpStatus.BAD_REQUEST, "Cost estimate exceeds supported range");
    }
  }

  private boolean activeOwner(Room room) {
    Property property = properties.findById(room.propertyId).orElseThrow();
    return accounts
        .findById(property.ownerId)
        .filter(account -> account.status == UserAccount.Status.ACTIVE)
        .isPresent();
  }

  @Transactional(readOnly = true)
  public Page<ManagedRoom> ownedRooms(String email, int page, int size) {
    UUID ownerId = ownerId(email);
    return rooms
        .findOwned(
            ownerId,
            PageRequest.of(
                Math.max(0, page), Math.clamp(size, 1, 30), Sort.by("createdAt").descending()))
        .map(this::managedDto);
  }

  @Transactional(readOnly = true)
  public Page<ManagedRoom> pendingRooms(int page, int size) {
    return rooms
        .findByListingStatus(
            "PENDING_REVIEW",
            PageRequest.of(
                Math.max(0, page), Math.clamp(size, 1, 30), Sort.by("createdAt").descending()))
        .map(this::managedDto);
  }

  @Transactional
  public ManagedRoom create(String email, CreateRoom request) {
    Property property =
        properties
            .findById(request.propertyId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    if (!property.ownerId.equals(ownerId(email)))
      throw new ResponseStatusException(HttpStatus.NOT_FOUND);
    Room room =
        new Room(
            property.id,
            request.title().trim(),
            request.roomType().trim(),
            request.sizeM2(),
            request.maxOccupancy(),
            request.rentVnd(),
            request.depositVnd());
    room.description = request.description().trim();
    room.electricityVnd = request.electricityVnd();
    room.waterVnd = request.waterVnd();
    room.internetVnd = request.internetVnd();
    room.serviceVnd = request.serviceVnd();
    room.parkingVnd = request.parkingVnd();
    return managedDto(rooms.save(room));
  }

  @Transactional
  public ManagedRoom update(String email, UUID id, CreateRoom request) {
    Room room = ownedRoom(email, id);
    Property target =
        properties
            .findById(request.propertyId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    if (!target.ownerId.equals(ownerId(email)))
      throw new ResponseStatusException(HttpStatus.NOT_FOUND);
    return applyChanges(room, request, false);
  }

  @Transactional(readOnly = true)
  public boolean owns(String email, UUID id) {
    return rooms
        .findById(id)
        .flatMap(r -> properties.findById(r.propertyId))
        .map(p -> p.ownerId.equals(ownerId(email)))
        .orElse(false);
  }

  @Transactional(readOnly = true)
  public Page<ManagedRoom> inventory(int page) {
    return rooms
        .findAll(PageRequest.of(Math.max(0, page), 12, Sort.by("createdAt", "id").descending()))
        .map(this::managedDto);
  }

  @Transactional
  public ManagedRoom adminEdit(UUID id, CreateRoom request) {
    Room room =
        rooms.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    if (!room.propertyId.equals(request.propertyId()))
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
    return applyChanges(room, request, true);
  }

  private ManagedRoom applyChanges(Room room, CreateRoom request, boolean admin) {
    if ("PENDING".equals(room.verificationStatus)) {
      throw new ResponseStatusException(
          HttpStatus.CONFLICT, "Complete verification review before editing");
    }
    room.propertyId = request.propertyId();
    room.title = request.title().trim();
    room.description = request.description().trim();
    room.roomType = request.roomType().trim();
    room.sizeM2 = request.sizeM2();
    room.maxOccupancy = request.maxOccupancy();
    room.rentVnd = request.rentVnd();
    room.depositVnd = request.depositVnd();
    room.electricityVnd = request.electricityVnd();
    room.waterVnd = request.waterVnd();
    room.internetVnd = request.internetVnd();
    room.serviceVnd = request.serviceVnd();
    room.parkingVnd = request.parkingVnd();
    if (!admin) {
      room.listingStatus = "DRAFT";
      room.visible = false;
      room.moderationReason = null;
    }
    room.verificationStatus = "UNVERIFIED";
    room.updatedAt = java.time.Instant.now();
    return managedDto(room);
  }

  @Transactional
  public ManagedRoom setOccupancy(String email, UUID id, String status) {
    Room room = ownedRoom(email, id);
    if (!java.util.Set.of("AVAILABLE", "RESERVED", "OCCUPIED", "UNAVAILABLE").contains(status)) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid occupancy status");
    }
    room.occupancyStatus = status;
    room.updatedAt = java.time.Instant.now();
    return managedDto(room);
  }

  @Transactional
  public ManagedRoom submit(String email, UUID id) {
    Room room = ownedRoom(email, id);
    if (!"DRAFT".equals(room.listingStatus) && !"REJECTED".equals(room.listingStatus)) {
      throw new ResponseStatusException(HttpStatus.CONFLICT, "Invalid listing transition");
    }
    if (media.imageIds(room.id).isEmpty()) {
      throw new ResponseStatusException(
          HttpStatus.CONFLICT, "Add at least one room image before submission");
    }
    room.listingStatus = "PENDING_REVIEW";
    room.visible = false;
    room.updatedAt = java.time.Instant.now();
    return managedDto(room);
  }

  @Transactional
  public ManagedRoom approve(UUID id) {
    Room room =
        rooms.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    if (!"PENDING_REVIEW".equals(room.listingStatus)) {
      throw new ResponseStatusException(HttpStatus.CONFLICT, "Invalid listing transition");
    }
    if (room.description.isBlank()
        || room.electricityVnd == null
        || room.waterVnd == null
        || room.internetVnd == null
        || room.serviceVnd == null
        || room.parkingVnd == null) {
      throw new ResponseStatusException(
          HttpStatus.CONFLICT, "Room description and fees are required");
    }
    if (media.imageIds(room.id).isEmpty()) {
      throw new ResponseStatusException(HttpStatus.CONFLICT, "Room image is required");
    }
    room.listingStatus = "APPROVED";
    room.visible = true;
    room.moderationReason = null;
    room.updatedAt = java.time.Instant.now();
    return managedDto(room);
  }

  @Transactional
  public ManagedRoom reject(UUID id, String reason) {
    Room room =
        rooms.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    if (!"PENDING_REVIEW".equals(room.listingStatus)) {
      throw new ResponseStatusException(HttpStatus.CONFLICT, "Invalid listing transition");
    }
    room.listingStatus = "REJECTED";
    room.visible = false;
    room.moderationReason = reason.trim();
    room.updatedAt = java.time.Instant.now();
    return managedDto(room);
  }

  private Room ownedRoom(String email, UUID id) {
    Room room =
        rooms.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    Property property = properties.findById(room.propertyId).orElseThrow();
    if (!property.ownerId.equals(ownerId(email)))
      throw new ResponseStatusException(HttpStatus.NOT_FOUND);
    return room;
  }

  private UUID ownerId(String email) {
    return accounts.findByEmailIgnoreCase(email).orElseThrow().id;
  }

  private PublicRoom publicDto(Room room) {
    Property property = properties.findById(room.propertyId).orElseThrow();
    return new PublicRoom(
        room.id,
        room.title,
        room.description,
        room.roomType,
        room.sizeM2,
        room.maxOccupancy,
        room.rentVnd,
        room.depositVnd,
        room.electricityVnd,
        room.waterVnd,
        room.internetVnd,
        room.serviceVnd,
        room.parkingVnd,
        property.area,
        property.address,
        property.latitude,
        property.longitude,
        room.occupancyStatus,
        room.verificationStatus,
        media.imageIds(room.id));
  }

  private ManagedRoom managedDto(Room room) {
    return new ManagedRoom(
        room.id,
        room.propertyId,
        room.title,
        room.description,
        room.roomType,
        room.sizeM2,
        room.maxOccupancy,
        room.rentVnd,
        room.depositVnd,
        room.electricityVnd,
        room.waterVnd,
        room.internetVnd,
        room.serviceVnd,
        room.parkingVnd,
        room.listingStatus,
        room.occupancyStatus,
        room.verificationStatus,
        room.visible,
        room.moderationReason,
        media.imageIds(room.id));
  }
}
