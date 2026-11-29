package vn.holastay.room;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.web.server.ResponseStatusException;
import vn.holastay.media.MediaService;
import vn.holastay.property.Property;
import vn.holastay.property.PropertyRepository;
import vn.holastay.room.RoomDtos.CreateRoom;
import vn.holastay.user.UserAccount;
import vn.holastay.user.UserAccountRepository;

@ExtendWith(MockitoExtension.class)
class RoomServiceTest {
  @Mock RoomRepository rooms;
  @Mock PropertyRepository properties;
  @Mock UserAccountRepository accounts;
  @Mock MediaService media;
  RoomService service;

  @BeforeEach
  void setUp() {
    service = new RoomService(rooms, properties, accounts, media);
  }

  @Test
  void publicListQueriesOnlyApprovedVisibleRooms() {
    when(rooms.searchPublic(isNull(), isNull(), isNull(), isNull(), eq(false), any(Pageable.class)))
        .thenReturn(new PageImpl<>(java.util.List.of()));
    assertEquals(0, service.publicRooms(0, 30).getTotalElements());
    verify(rooms)
        .searchPublic(isNull(), isNull(), isNull(), isNull(), eq(false), any(Pageable.class));
  }

  @Test
  void invalidPriceRangeIsRejected() {
    assertThrows(
        ResponseStatusException.class,
        () -> service.publicRooms(0, 12, null, null, 3_000_000L, 1_000_000L, false, "newest"));
  }

  @Test
  void arbitrarySortFieldIsRejected() {
    assertThrows(
        ResponseStatusException.class,
        () -> service.publicRooms(0, 12, null, null, null, null, false, "passwordHash"));
  }

  @Test
  void searchPassesNormalizedFiltersToRepository() {
    when(rooms.searchPublic(
            eq("Studio"),
            eq("Tân Xã"),
            eq(1_000_000L),
            eq(3_000_000L),
            eq(true),
            any(Pageable.class)))
        .thenReturn(new PageImpl<>(java.util.List.of()));
    service.publicRooms(0, 12, "  Studio  ", " Tân Xã ", 1_000_000L, 3_000_000L, true, "price_asc");
    verify(rooms)
        .searchPublic(
            eq("Studio"),
            eq("Tân Xã"),
            eq(1_000_000L),
            eq(3_000_000L),
            eq(true),
            any(Pageable.class));
  }

  @Test
  void hiddenRoomCannotBeReadPublicly() {
    Room room = new Room(UUID.randomUUID(), "Private", "studio", BigDecimal.TEN, (short) 1, 100, 0);
    room.listingStatus = "APPROVED";
    room.visible = false;
    when(rooms.findById(room.id)).thenReturn(Optional.of(room));
    assertThrows(ResponseStatusException.class, () -> service.publicRoom(room.id));
  }

  @Test
  void landlordCannotCreateRoomInAnotherOwnersProperty() {
    UserAccount alice = new UserAccount("a@example.test", "hash", "A", UserAccount.Role.LANDLORD);
    Property property = new Property(UUID.randomUUID(), "B", "Address", "Area");
    when(accounts.findByEmailIgnoreCase(alice.email)).thenReturn(Optional.of(alice));
    when(properties.findById(property.id)).thenReturn(Optional.of(property));
    CreateRoom request =
        new CreateRoom(
            property.id,
            "Room",
            "Mô tả phòng đủ thông tin.",
            "studio",
            BigDecimal.TEN,
            (short) 1,
            100,
            0,
            3500L,
            20000L,
            0L,
            0L,
            0L);
    assertThrows(ResponseStatusException.class, () -> service.create(alice.email, request));
  }

  @Test
  void submittedRoomRequiresDraftOrRejectedState() {
    UserAccount alice = new UserAccount("a@example.test", "hash", "A", UserAccount.Role.LANDLORD);
    Property property = new Property(alice.id, "A", "Address", "Area");
    Room room = new Room(property.id, "Room", "studio", BigDecimal.TEN, (short) 1, 100, 0);
    room.listingStatus = "APPROVED";
    when(rooms.findById(room.id)).thenReturn(Optional.of(room));
    when(properties.findById(property.id)).thenReturn(Optional.of(property));
    when(accounts.findByEmailIgnoreCase(alice.email)).thenReturn(Optional.of(alice));
    assertThrows(ResponseStatusException.class, () -> service.submit(alice.email, room.id));
  }

  @Test
  void draftRoomNeedsAnImageBeforeSubmission() {
    UserAccount owner =
        new UserAccount("owner@example.test", "hash", "Owner", UserAccount.Role.LANDLORD);
    Property property = new Property(owner.id, "A", "Address", "Area");
    Room room = new Room(property.id, "Room", "studio", BigDecimal.TEN, (short) 1, 100, 0);
    when(rooms.findById(room.id)).thenReturn(Optional.of(room));
    when(properties.findById(property.id)).thenReturn(Optional.of(property));
    when(accounts.findByEmailIgnoreCase(owner.email)).thenReturn(Optional.of(owner));
    when(media.imageIds(room.id)).thenReturn(java.util.List.of());
    assertThrows(ResponseStatusException.class, () -> service.submit(owner.email, room.id));
  }

  @Test
  void rejectedRoomIsHiddenAndReasonIsPreserved() {
    Room room = new Room(UUID.randomUUID(), "Room", "studio", BigDecimal.TEN, (short) 1, 100, 0);
    room.listingStatus = "PENDING_REVIEW";
    when(rooms.findById(room.id)).thenReturn(Optional.of(room));
    var result = service.reject(room.id, "  Thiếu thông tin giá  ");
    assertEquals("REJECTED", result.listingStatus());
    assertEquals("Thiếu thông tin giá", result.moderationReason());
    assertEquals(false, result.visible());
  }

  @Test
  void adminCannotApproveRoomWithoutDeclaredFees() {
    Room room = new Room(UUID.randomUUID(), "Room", "studio", BigDecimal.TEN, (short) 1, 100, 0);
    room.listingStatus = "PENDING_REVIEW";
    room.description = "Mô tả phòng đủ thông tin.";
    when(rooms.findById(room.id)).thenReturn(Optional.of(room));
    assertThrows(ResponseStatusException.class, () -> service.approve(room.id));
  }
}
