package vn.holastay.room;

import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface RoomRepository extends JpaRepository<Room, UUID> {
    Page<Room> findByListingStatusAndVisibleTrue(String listingStatus, Pageable pageable);
    Page<Room> findByPropertyId(UUID propertyId, Pageable pageable);

    @Query("select r from Room r join Property p on r.propertyId = p.id where p.ownerId = :ownerId")
    Page<Room> findOwned(UUID ownerId, Pageable pageable);
}
