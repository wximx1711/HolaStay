package vn.holastay.moving;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MovingPackageRepository extends JpaRepository<MovingPackage, UUID> {
  List<MovingPackage> findByActiveTrueOrderByCreatedAtAsc();

  List<MovingPackage> findAllByOrderByCreatedAtAsc();

  boolean existsByNameIgnoreCase(String name);

  Optional<MovingPackage> findByNameIgnoreCase(String name);
}
