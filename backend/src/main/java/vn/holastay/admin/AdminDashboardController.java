package vn.holastay.admin;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/dashboard")
public class AdminDashboardController {
  public record Summary(
      long publicRooms,
      long activeLandlords,
      long pendingRooms,
      long pendingVerifications,
      long pendingReviews,
      long pendingReports,
      long requestedMovingOrders) {}

  private final JdbcTemplate jdbc;

  public AdminDashboardController(JdbcTemplate jdbc) {
    this.jdbc = jdbc;
  }

  @GetMapping
  @Transactional(readOnly = true)
  public Summary summary() {
    return jdbc.queryForObject(
        """
        SELECT
          (SELECT count(*) FROM rooms r JOIN properties p ON p.id = r.property_id
            JOIN users u ON u.id = p.owner_id
            WHERE r.listing_status = 'APPROVED' AND r.visible AND u.status = 'ACTIVE'),
          (SELECT count(*) FROM users WHERE role = 'LANDLORD' AND status = 'ACTIVE'),
          (SELECT count(*) FROM rooms WHERE listing_status = 'PENDING_REVIEW'),
          (SELECT count(*) FROM verification_records WHERE status = 'PENDING'),
          (SELECT count(*) FROM room_reviews WHERE status = 'PENDING'),
          (SELECT count(*) FROM room_reports WHERE status = 'PENDING'),
          (SELECT count(*) FROM moving_orders WHERE status = 'REQUESTED')
        """,
        (result, row) ->
            new Summary(
                result.getLong(1),
                result.getLong(2),
                result.getLong(3),
                result.getLong(4),
                result.getLong(5),
                result.getLong(6),
                result.getLong(7)));
  }
}
