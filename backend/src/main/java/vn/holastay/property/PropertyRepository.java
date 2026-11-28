package vn.holastay.property;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PropertyRepository extends JpaRepository<Property, UUID> {
    List<Property> findByOwnerIdOrderByCreatedAtDesc(UUID ownerId);
}
