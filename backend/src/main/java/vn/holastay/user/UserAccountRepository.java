package vn.holastay.user;

import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface UserAccountRepository
    extends JpaRepository<UserAccount, UUID>, JpaSpecificationExecutor<UserAccount> {
  Optional<UserAccount> findByEmailIgnoreCase(String email);

  boolean existsByRole(UserAccount.Role role);

  Optional<UserAccount> findFirstByRole(UserAccount.Role role);

  Page<UserAccount> findAllByOrderByCreatedAtDesc(Pageable pageable);
}
