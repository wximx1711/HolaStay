package vn.holastay.media;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RoomMediaRepository extends JpaRepository<RoomMedia, UUID> {
  List<RoomMedia> findByRoomIdOrderByPositionAsc(UUID roomId);

  long countByRoomId(UUID roomId);
}
