package vn.holastay.moving;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MovingOrderRepository extends JpaRepository<MovingOrder, UUID> {
  List<MovingOrder> findAllByOrderByCreatedAtDesc();

  boolean existsByGuestEmail(String guestEmail);
}
