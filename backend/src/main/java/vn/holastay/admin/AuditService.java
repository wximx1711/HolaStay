package vn.holastay.admin;

import java.time.Instant;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.holastay.user.UserAccountRepository;

@Service
public class AuditService {
  public record Entry(
      UUID id,
      String actorEmail,
      String action,
      String resourceType,
      UUID resourceId,
      Instant occurredAt) {}

  private final JdbcTemplate jdbc;
  private final UserAccountRepository accounts;

  public AuditService(JdbcTemplate jdbc, UserAccountRepository accounts) {
    this.jdbc = jdbc;
    this.accounts = accounts;
  }

  @Transactional
  public void record(String actorEmail, String action, String resourceType, UUID resourceId) {
    UUID actorId =
        accounts
            .findByEmailIgnoreCase(actorEmail)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED))
            .id;
    jdbc.update(
        "INSERT INTO audit_logs (id, actor_id, action, resource_type, resource_id) VALUES (?, ?, ?, ?, ?)",
        UUID.randomUUID(),
        actorId,
        action,
        resourceType,
        resourceId);
  }

  @Transactional(readOnly = true)
  public Page<Entry> recent(int page) {
    if (page < 0 || page > 10_000) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid audit page");
    }
    var pageable = PageRequest.of(page, 20);
    var rows =
        jdbc.query(
            """
            SELECT a.id, u.email, a.action, a.resource_type, a.resource_id, a.occurred_at
            FROM audit_logs a LEFT JOIN users u ON u.id = a.actor_id
            ORDER BY a.occurred_at DESC, a.id DESC LIMIT ? OFFSET ?
            """,
            (result, index) ->
                new Entry(
                    result.getObject(1, UUID.class),
                    result.getString(2),
                    result.getString(3),
                    result.getString(4),
                    result.getObject(5, UUID.class),
                    result.getTimestamp(6).toInstant()),
            pageable.getPageSize(),
            pageable.getOffset());
    Long count = jdbc.queryForObject("SELECT count(*) FROM audit_logs", Long.class);
    return new PageImpl<>(rows, pageable, count == null ? 0 : count);
  }
}
