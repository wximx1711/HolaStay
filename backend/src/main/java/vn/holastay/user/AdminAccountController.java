package vn.holastay.user;

import java.security.Principal;
import java.time.Instant;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/v1/admin/accounts")
public class AdminAccountController {
  public record AccountView(
      UUID id, String email, String displayName, String role, String status, Instant createdAt) {
    static AccountView of(UserAccount account) {
      return new AccountView(
          account.id,
          account.email,
          account.displayName,
          account.role.name(),
          account.status.name(),
          account.createdAt);
    }
  }

  private final UserAccountRepository accounts;

  public AdminAccountController(UserAccountRepository accounts) {
    this.accounts = accounts;
  }

  @GetMapping
  @Transactional(readOnly = true)
  public Page<AccountView> list(@RequestParam(defaultValue = "0") int page) {
    if (page < 0) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
    return accounts.findAllByOrderByCreatedAtDesc(PageRequest.of(page, 20)).map(AccountView::of);
  }

  @PostMapping("/{id}/suspend")
  @Transactional
  public AccountView suspend(Principal principal, @PathVariable UUID id) {
    UserAccount target =
        accounts.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    if (target.email.equalsIgnoreCase(principal.getName())
        || target.role == UserAccount.Role.ADMIN) {
      throw new ResponseStatusException(
          HttpStatus.CONFLICT, "Admin accounts cannot be suspended here");
    }
    target.status = UserAccount.Status.SUSPENDED;
    target.updatedAt = Instant.now();
    return AccountView.of(target);
  }

  @PostMapping("/{id}/activate")
  @Transactional
  public AccountView activate(@PathVariable UUID id) {
    UserAccount target =
        accounts.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    if (target.role == UserAccount.Role.ADMIN || target.status != UserAccount.Status.SUSPENDED) {
      throw new ResponseStatusException(
          HttpStatus.CONFLICT, "Only suspended landlords can be activated");
    }
    target.status = UserAccount.Status.ACTIVE;
    target.updatedAt = Instant.now();
    return AccountView.of(target);
  }
}
