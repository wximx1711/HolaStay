package vn.holastay.viewing;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface ViewingRequestRepository extends JpaRepository<ViewingRequest, UUID> {
  @Query(
      "select v from ViewingRequest v join Room r on v.roomId = r.id join Property p on r.propertyId = p.id "
          + "where p.ownerId = :ownerId order by v.createdAt desc")
  List<ViewingRequest> findOwned(UUID ownerId);
}
