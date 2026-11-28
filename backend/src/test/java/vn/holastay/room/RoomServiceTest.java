package vn.holastay.room;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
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
    RoomService service;

    @BeforeEach
    void setUp() { service = new RoomService(rooms, properties, accounts); }

    @Test
    void publicListQueriesOnlyApprovedVisibleRooms() {
        when(rooms.findByListingStatusAndVisibleTrue(eq("APPROVED"), any(Pageable.class)))
                .thenReturn(new PageImpl<>(java.util.List.of()));
        assertEquals(0, service.publicRooms(0, 100).getTotalElements());
        verify(rooms).findByListingStatusAndVisibleTrue(eq("APPROVED"), any(Pageable.class));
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
        CreateRoom request = new CreateRoom(property.id, "Room", "studio", BigDecimal.TEN, (short) 1, 100, 0);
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
}
