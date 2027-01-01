package vn.holastay.user;

import java.security.Principal;
import java.time.Instant;
import java.util.Locale;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import vn.holastay.admin.AuditService;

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
  private final AuditService audit;

  public AdminAccountController(UserAccountRepository accounts, AuditService audit) {
    this.accounts = accounts;
    this.audit = audit;
  }

  @GetMapping
  @Transactional(readOnly = true)
  public Page<AccountView> list(
      @RequestParam(defaultValue = "0") int page,
      @RequestParam(defaultValue = "") String search,
      @RequestParam(defaultValue = "ALL") String status) {
    String term = search.trim().toLowerCase(Locale.ROOT);
    String normalizedStatus = status.trim().toUpperCase(Locale.ROOT);
    if (page < 0
        || term.length() > 120
        || !(normalizedStatus.equals("ALL")
            || normalizedStatus.equals("PENDING")
            || normalizedStatus.equals("ACTIVE")
            || normalizedStatus.equals("SUSPENDED"))) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid account filters");
    }
    Specification<UserAccount> criteria =
        (root, query, builder) -> {
          var condition = builder.equal(root.get("role"), UserAccount.Role.LANDLORD);
          if (!normalizedStatus.equals("ALL")) {
            condition =
                builder.and(
                    condition,
                    builder.equal(
                        root.get("status"), UserAccount.Status.valueOf(normalizedStatus)));
          }
          if (!term.isEmpty()) {
            String pattern =
                "%" + term.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_") + "%";
            condition =
                builder.and(
                    condition,
                    builder.or(
                        builder.like(builder.lower(root.get("email")), pattern, '\\'),
                        builder.like(builder.lower(root.get("displayName")), pattern, '\\')));
          }
          return condition;
        };
    return accounts
        .findAll(criteria, PageRequest.of(page, 20, Sort.by(Sort.Direction.DESC, "createdAt")))
        .map(AccountView::of);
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
    if (target.status != UserAccount.Status.ACTIVE) {
      throw new ResponseStatusException(
          HttpStatus.CONFLICT, "Only active landlords can be suspended");
    }
    target.status = UserAccount.Status.SUSPENDED;
    target.updatedAt = Instant.now();
    audit.record(principal.getName(), "LANDLORD_SUSPENDED", "USER", id);
    return AccountView.of(target);
  }

  @PostMapping("/{id}/activate")
  @Transactional
  public AccountView activate(@PathVariable UUID id, Principal principal) {
    UserAccount target =
        accounts.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    if (target.role == UserAccount.Role.ADMIN || target.status != UserAccount.Status.SUSPENDED) {
      throw new ResponseStatusException(
          HttpStatus.CONFLICT, "Only suspended landlords can be activated");
    }
    target.status = UserAccount.Status.ACTIVE;
    target.updatedAt = Instant.now();
    audit.record(principal.getName(), "LANDLORD_ACTIVATED", "USER", id);
    return AccountView.of(target);
  }
}
