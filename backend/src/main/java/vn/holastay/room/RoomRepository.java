package vn.holastay.room;

import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface RoomRepository extends JpaRepository<Room, UUID> {
  Page<Room> findByListingStatus(String listingStatus, Pageable pageable);

  @Query(
      """
      select r from Room r join Property p on r.propertyId = p.id join UserAccount owner on p.ownerId = owner.id
      where r.listingStatus = 'APPROVED' and r.visible = true
        and owner.status = vn.holastay.user.UserAccount.Status.ACTIVE
        and (cast(:keyword as string) is null
             or lower(r.title) like lower(concat('%', cast(:keyword as string), '%'))
             or lower(p.name) like lower(concat('%', cast(:keyword as string), '%')))
        and (cast(:area as string) is null or lower(p.area) = lower(cast(:area as string)))
        and (:minRent is null or r.rentVnd >= :minRent)
        and (:maxRent is null or r.rentVnd <= :maxRent)
        and (:availableOnly = false or r.occupancyStatus = 'AVAILABLE')
      """)
  Page<Room> searchPublic(
      @Param("keyword") String keyword,
      @Param("area") String area,
      @Param("minRent") Long minRent,
      @Param("maxRent") Long maxRent,
      @Param("availableOnly") boolean availableOnly,
      Pageable pageable);

  Page<Room> findByPropertyId(UUID propertyId, Pageable pageable);

  List<Room> findAllByPropertyId(UUID propertyId);

  @Query("select r from Room r join Property p on r.propertyId = p.id where p.ownerId = :ownerId")
  Page<Room> findOwned(UUID ownerId, Pageable pageable);
}
