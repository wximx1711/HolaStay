package vn.holastay.room;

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
      select r from Room r join Property p on r.propertyId = p.id
      where r.listingStatus = 'APPROVED' and r.visible = true
        and (:keyword is null or lower(r.title) like lower(concat('%', :keyword, '%'))
             or lower(p.name) like lower(concat('%', :keyword, '%')))
        and (:area is null or lower(p.area) = lower(:area))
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

  @Query("select r from Room r join Property p on r.propertyId = p.id where p.ownerId = :ownerId")
  Page<Room> findOwned(UUID ownerId, Pageable pageable);
}
