package vn.holastay.auth;

import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import vn.holastay.notification.email.EmailService.Purpose;

public interface AuthChallengeRepository extends JpaRepository<AuthChallenge, UUID> {
  Optional<AuthChallenge> findByUserIdAndPurpose(UUID userId, Purpose purpose);
}
