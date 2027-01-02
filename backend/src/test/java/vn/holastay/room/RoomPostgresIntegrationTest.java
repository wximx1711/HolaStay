package vn.holastay.room;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.util.Base64;
import java.util.UUID;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.holastay.admin.AdminDashboardController;
import vn.holastay.admin.AuditService;
import vn.holastay.media.MediaService;
import vn.holastay.media.RoomMediaRepository;
import vn.holastay.moving.MovingService;
import vn.holastay.property.Property;
import vn.holastay.property.PropertyRepository;
import vn.holastay.report.RoomReportService;
import vn.holastay.review.ReviewService;
import vn.holastay.room.RoomDtos.CreateRoom;
import vn.holastay.user.AdminAccountController;
import vn.holastay.user.UserAccount;
import vn.holastay.user.UserAccountRepository;
import vn.holastay.verification.VerificationService;
import vn.holastay.viewing.ViewingRequest;
import vn.holastay.viewing.ViewingRequestRepository;
import vn.holastay.viewing.ViewingService;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.NONE)
@EnabledIfEnvironmentVariable(named = "TEST_DATABASE_URL", matches = ".+")
class RoomPostgresIntegrationTest {
  @DynamicPropertySource
  static void database(DynamicPropertyRegistry registry) {
    registry.add("spring.datasource.url", () -> System.getenv("TEST_DATABASE_URL"));
    registry.add("spring.datasource.username", () -> System.getenv("DATABASE_USERNAME"));
    registry.add("spring.datasource.password", () -> System.getenv("DATABASE_PASSWORD"));
    registry.add("ADMIN_BOOTSTRAP_EMAIL", () -> "");
    registry.add("ADMIN_BOOTSTRAP_PASSWORD", () -> "");
    registry.add("holastay.dev-seed.enabled", () -> false);
  }

  @Autowired private UserAccountRepository accounts;
  @Autowired private PropertyRepository properties;
  @Autowired private RoomService service;
  @Autowired private AdminRoomController inventory;
  @Autowired private VerificationService verification;
  @Autowired private ViewingService viewing;
  @Autowired private MediaService media;
  @Autowired private RoomMediaRepository mediaRecords;
  @Autowired private ViewingRequestRepository viewingRecords;
  @Autowired private ReviewService reviews;
  @Autowired private MovingService moving;
  @Autowired private AdminAccountController adminAccounts;
  @Autowired private AdminDashboardController dashboard;
  @Autowired private AuditService audit;
  @Autowired private RoomReportService reports;
  @Autowired private RoomRepository roomRecords;
  private Path uploadedPath;

  @Test
  @Transactional
  void roomReportsRequirePublicRoomAndAdminDecisionHidesIt() {
    assertThat(dashboard.summary().activeLandlords()).isGreaterThanOrEqualTo(0);
    String suffix = UUID.randomUUID().toString().substring(0, 8);
    UserAccount owner =
        accounts.save(
            new UserAccount(
                "report-owner-" + suffix + "@example.invalid",
                "hash",
                "Owner",
                UserAccount.Role.LANDLORD));
    UserAccount admin =
        accounts.save(
            new UserAccount(
                "report-admin-" + suffix + "@example.invalid",
                "hash",
                "Admin",
                UserAccount.Role.ADMIN));
    Property property =
        properties.save(new Property(owner.id, "Report property", "Test address", "Hoa Lac"));
    Room room =
        roomRecords.save(
            new Room(
                property.id,
                "Report room",
                "Studio",
                BigDecimal.valueOf(25),
                (short) 2,
                2_000_000,
                1_000_000));
    assertThrows(
        ResponseStatusException.class,
        () ->
            reports.create(
                room.id, "guest@example.invalid", "FRAUD", "A sufficiently detailed report"));
    room.listingStatus = "APPROVED";
    room.visible = true;
    room.electricityVnd = 3500L;
    room.waterVnd = 80000L;
    room.internetVnd = 100000L;
    room.serviceVnd = 50000L;
    room.parkingVnd = 75000L;
    UUID reportId =
        reports.create(room.id, "guest@example.invalid", "FRAUD", "A sufficiently detailed report");
    assertThat(reports.pending(0, 12).getContent())
        .extracting(RoomReportService.ReportView::id)
        .contains(reportId);
    assertThrows(
        ResponseStatusException.class,
        () ->
            reports.create(
                room.id, "GUEST@example.invalid", "FRAUD", "Repeated report with same email"));
    assertThrows(
        ResponseStatusException.class,
        () -> reports.decide(reportId, admin.email, "INVALID", "Checked in person"));
    reports.decide(reportId, admin.email, "HIDDEN", "Listing violates the stated terms");
    assertThat(audit.recent(0).getContent())
        .anySatisfy(
            entry -> {
              assertThat(entry.action()).isEqualTo("ROOM_REPORT_HIDDEN");
              assertThat(entry.resourceId()).isEqualTo(reportId);
              assertThat(entry.actorEmail()).isEqualTo(admin.email);
            });
    assertThrows(ResponseStatusException.class, () -> service.publicRoom(room.id));
    assertThat(room.listingStatus).isEqualTo("REJECTED");
    assertThat(room.verificationStatus).isEqualTo("UNVERIFIED");
    assertThat(room.moderationReason).isEqualTo("Listing violates the stated terms");
    assertThrows(
        ResponseStatusException.class,
        () -> reports.decide(reportId, admin.email, "DISMISSED", "Another decision"));
  }

  @AfterEach
  void cleanupImage() throws Exception {
    if (uploadedPath != null) Files.deleteIfExists(uploadedPath);
  }

  @Test
  @Transactional
  void adminAccountSearchFiltersOnDatabaseAndEscapesWildcards() {
    String suffix = UUID.randomUUID().toString().substring(0, 8);
    UserAccount first =
        accounts.save(
            new UserAccount(
                "alpha-" + suffix + "@example.invalid",
                "hash",
                "Alpha landlord",
                UserAccount.Role.LANDLORD));
    UserAccount second =
        accounts.save(
            new UserAccount(
                "beta-" + suffix + "@example.invalid",
                "hash",
                "Beta landlord",
                UserAccount.Role.LANDLORD));
    second.status = UserAccount.Status.SUSPENDED;
    accounts.save(
        new UserAccount(
            "admin-" + suffix + "@example.invalid", "hash", "Alpha admin", UserAccount.Role.ADMIN));

    var result = adminAccounts.list(0, suffix, "ACTIVE");
    assertThat(result.getContent())
        .extracting(AdminAccountController.AccountView::id)
        .containsExactly(first.id);
    assertThat(adminAccounts.list(0, suffix, "SUSPENDED").getContent())
        .extracting(AdminAccountController.AccountView::id)
        .containsExactly(second.id);
    assertThat(adminAccounts.list(0, "%", "ALL").getContent()).isEmpty();
    assertThrows(ResponseStatusException.class, () -> adminAccounts.list(0, "", "INVALID"));
    first.status = UserAccount.Status.PENDING;
    assertThrows(
        ResponseStatusException.class,
        () -> adminAccounts.suspend(() -> "admin-" + suffix + "@example.invalid", first.id));
    assertThat(first.status).isEqualTo(UserAccount.Status.PENDING);
  }

  @Test
  @Transactional
  void flywayPersistencePublicVisibilityCostAndOwnership() {
    UserAccount owner =
        accounts.save(
            new UserAccount(
                "integration-owner@holastay.example.invalid",
                "unused",
                "Owner",
                UserAccount.Role.LANDLORD));
    accounts.save(
        new UserAccount(
            "integration-other@holastay.example.invalid",
            "unused",
            "Other",
            UserAccount.Role.LANDLORD));
    UserAccount admin =
        accounts.save(
            new UserAccount(
                "integration-admin@holastay.example.invalid",
                "unused",
                "Admin",
                UserAccount.Role.ADMIN));
    Property property =
        properties.save(new Property(owner.id, "Test property", "Test address", "Hòa Lạc"));
    var draft =
        service.create(
            owner.email,
            new CreateRoom(
                property.id,
                "Test room",
                "A complete description for integration testing",
                "Studio",
                BigDecimal.valueOf(25),
                (short) 2,
                2_000_000,
                2_000_000,
                3_500L,
                80_000L,
                100_000L,
                50_000L,
                75_000L));
    assertThrows(ResponseStatusException.class, () -> service.publicRoom(draft.id()));
    assertThrows(
        ResponseStatusException.class,
        () ->
            media.upload(
                owner.email,
                draft.id(),
                new MockMultipartFile("file", "fake.png", "image/png", "not an image".getBytes())));
    byte[] png =
        Base64.getDecoder()
            .decode(
                "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9YpK9mEAAAAASUVORK5CYII=");
    UUID imageId =
        media.upload(
            owner.email, draft.id(), new MockMultipartFile("file", "room.png", "image/png", png));
    uploadedPath = Path.of("uploads", mediaRecords.findById(imageId).orElseThrow().storageKey);
    assertThat(media.landlordImage(owner.email, imageId).bytes()).isEqualTo(png);
    assertThrows(
        ResponseStatusException.class,
        () -> media.landlordImage("integration-other@holastay.example.invalid", imageId));
    assertThrows(ResponseStatusException.class, () -> media.publicImage(imageId));
    assertThrows(
        ResponseStatusException.class,
        () -> service.submit("integration-other@holastay.example.invalid", draft.id()));
    service.submit(owner.email, draft.id());
    assertThrows(ResponseStatusException.class, () -> service.publicRoom(draft.id()));
    service.approve(draft.id());
    assertThat(service.publicRoom(draft.id()).rentVnd()).isEqualTo(2_000_000);
    assertThat(service.publicRoom(draft.id()).imageIds()).containsExactly(imageId);
    assertThat(media.publicImage(imageId).bytes()).isEqualTo(png);
    assertThat(
            service
                .publicRooms(0, 10, "Test room", null, null, null, false, "newest")
                .getTotalElements())
        .isEqualTo(1);
    assertThat(service.costQuote(draft.id(), 100, 4).monthlyVnd()).isEqualTo(2_895_000);
    assertThat(service.costQuote(draft.id(), 100, 4).moveInVnd()).isEqualTo(4_895_000);
    adminAccounts.suspend(() -> admin.email, owner.id);
    assertThat(service.publicRooms(0, 10).getTotalElements()).isZero();
    assertThrows(ResponseStatusException.class, () -> service.publicRoom(draft.id()));
    assertThrows(ResponseStatusException.class, () -> service.costQuote(draft.id(), 100, 4));
    assertThrows(ResponseStatusException.class, () -> media.publicImage(imageId));
    adminAccounts.activate(owner.id, () -> admin.email);
    assertThat(service.publicRoom(draft.id()).id()).isEqualTo(draft.id());
    assertThrows(
        ResponseStatusException.class,
        () ->
            viewing.create(
                draft.id(), "Guest", "guest@example.invalid", Instant.now().minusSeconds(60)));
    var appointment =
        viewing.create(
            draft.id(), "Guest", "guest@example.invalid", Instant.now().plusSeconds(86_400));
    assertThat(viewing.owned(owner.email)).hasSize(1);
    assertThat(viewing.lookup(appointment.id(), "guest@example.invalid").status())
        .isEqualTo("PENDING");
    assertThrows(
        ResponseStatusException.class,
        () -> viewing.lookup(appointment.id(), "wrong@example.invalid"));
    assertThat(viewing.owned("integration-other@holastay.example.invalid")).isEmpty();
    assertThrows(
        ResponseStatusException.class,
        () -> viewing.decide("integration-other@holastay.example.invalid", appointment.id(), true));
    assertThat(viewing.decide(owner.email, appointment.id(), true).status()).isEqualTo("CONFIRMED");
    assertThat(viewing.lookup(appointment.id(), "guest@example.invalid").status())
        .isEqualTo("CONFIRMED");
    ViewingRequest completed =
        new ViewingRequest(
            draft.id(),
            "Past guest",
            "past-guest@holastay.example.invalid",
            Instant.now().minusSeconds(86_400));
    completed.status = "CONFIRMED";
    completed.handledAt = Instant.now().minusSeconds(90_000);
    viewingRecords.save(completed);
    assertThrows(
        ResponseStatusException.class,
        () ->
            reviews.create(
                draft.id(),
                completed.id,
                completed.guestEmail,
                "Past guest",
                (short) 4,
                "A scheduled time alone must not permit a review."));
    assertThrows(
        ResponseStatusException.class,
        () -> viewing.reportVisit("integration-other@holastay.example.invalid", completed.id));
    assertThat(viewing.reportVisit(owner.email, completed.id).status()).isEqualTo("VISITED");
    assertThrows(
        ResponseStatusException.class,
        () ->
            reviews.create(
                draft.id(),
                completed.id,
                "wrong@holastay.example.invalid",
                "Imposter",
                (short) 4,
                "This is a complete review text for testing."));
    UUID reviewId =
        reviews.create(
            draft.id(),
            completed.id,
            completed.guestEmail,
            "Past guest",
            (short) 4,
            "This is a complete review text for testing.");
    assertThat(reviews.publicReviews(draft.id()).count()).isZero();
    assertThat(reviews.pending()).hasSize(1);
    reviews.decide(admin.email, reviewId, true, null);
    assertThat(reviews.publicReviews(draft.id()).count()).isEqualTo(1);
    assertThat(reviews.publicReviews(draft.id()).averageRating()).isEqualTo(4);
    assertThrows(
        ResponseStatusException.class,
        () -> verification.request("integration-other@holastay.example.invalid", draft.id()));
    verification.request(owner.email, draft.id());
    assertThat(service.publicRoom(draft.id()).verificationStatus()).isEqualTo("PENDING");
    UUID requestId = verification.pending().getFirst().id();
    assertThrows(
        ResponseStatusException.class,
        () -> verification.decide(admin.email, requestId, true, null, "Detailed inspection notes"));
    verification.decide(
        admin.email,
        requestId,
        true,
        Instant.now(),
        "Visited the demonstration room and checked its condition in person.");
    assertThat(service.publicRoom(draft.id()).verificationStatus()).isEqualTo("VERIFIED");
    assertThrows(
        ResponseStatusException.class,
        () ->
            service.setOccupancy(
                "integration-other@holastay.example.invalid", draft.id(), "OCCUPIED"));
    assertThat(service.setOccupancy(owner.email, draft.id(), "OCCUPIED").occupancyStatus())
        .isEqualTo("OCCUPIED");
    var revised =
        new CreateRoom(
            property.id,
            "Revised test room",
            "A revised complete description for integration testing",
            "Studio",
            BigDecimal.valueOf(25),
            (short) 2,
            2_000_000,
            2_000_000,
            3_500L,
            80_000L,
            100_000L,
            50_000L,
            75_000L);
    assertThrows(
        ResponseStatusException.class,
        () -> service.update("integration-other@holastay.example.invalid", draft.id(), revised));
    assertThat(service.owns(owner.email, draft.id())).isTrue();
    assertThat(service.owns("integration-other@holastay.example.invalid", draft.id())).isFalse();
    assertThat(inventory.edit(draft.id(), revised, () -> admin.email).title())
        .isEqualTo(revised.title());
    assertThat(service.publicRoom(draft.id()).title()).isEqualTo(revised.title());
    assertThat(service.publicRoom(draft.id()).verificationStatus()).isEqualTo("UNVERIFIED");
    assertThat(service.update(owner.email, draft.id(), revised).listingStatus()).isEqualTo("DRAFT");
    assertThrows(ResponseStatusException.class, () -> service.publicRoom(draft.id()));
  }

  @Test
  @Transactional
  void movingPriceIsSnapshottedAndTransitionsAreValidated() {
    UserAccount admin =
        accounts.save(
            new UserAccount(
                "moving-admin@holastay.example.invalid",
                "unused",
                "Admin",
                UserAccount.Role.ADMIN));
    var movingPackage = moving.createPackage("Test moving", "Packing and transport", 250_000, true);
    var receipt =
        moving.createOrder(
            movingPackage.id(),
            "Demo guest",
            "moving-guest@holastay.example.invalid",
            "Synthetic pickup address",
            "Synthetic destination address",
            Instant.now().plusSeconds(86_400));
    moving.updatePackage(movingPackage.id(), "Test moving", "Updated price", 300_000, true);
    assertThat(moving.guestStatus(receipt.id(), "moving-guest@holastay.example.invalid").priceVnd())
        .isEqualTo(250_000);
    assertThrows(
        ResponseStatusException.class,
        () -> moving.guestStatus(receipt.id(), "wrong@holastay.example.invalid"));
    assertThat(moving.transition(admin.email, receipt.id(), "CONFIRMED", "Demo").status())
        .isEqualTo("CONFIRMED");
    moving.transition(admin.email, receipt.id(), "IN_PROGRESS", "Demo");
    moving.transition(admin.email, receipt.id(), "COMPLETED", "Demo");
    assertThrows(
        ResponseStatusException.class,
        () -> moving.transition(admin.email, receipt.id(), "CONFIRMED", "Demo"));
  }

  @Autowired private ReferenceController references;

  @Test
  @Transactional
  void referenceChangesReachPublicDetail() throws Exception {
    String name = "Test-" + java.util.UUID.randomUUID();
    references.save(
        new ReferenceController.Edit(
            null,
            name,
            "Studio",
            "Wifi",
            21.01,
            105.51,
            1500000L,
            2000000L,
            "Public description",
            new java.math.BigDecimal("21.50"),
            0L,
            2,
            1,
            1,
            true));
    var row =
        references.references().stream()
            .filter(r -> name.equals(r.name()))
            .findFirst()
            .orElseThrow();
    assertThat(row.sizeM2()).isEqualByComparingTo("21.5");
    assertThat(row.depositVnd()).isZero();
    references.save(
        new ReferenceController.Edit(
            row.id(), name, "Studio", "Wifi", 21.01, 105.51, 1600000L, null, "Updated", null, null,
            3, 2, 1, false));
    var detail = references.detail(row.id());
    assertThat(detail.description()).isEqualTo("Updated");
    assertThat(detail.available()).isFalse();
    assertThat(detail.capacity()).isEqualTo(3);
    assertThat(detail.sizeM2()).isNull();
    assertThat(detail.dataVerified()).isFalse();
    byte[] png =
        Base64.getDecoder()
            .decode(
                "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9YpK9mEAAAAASUVORK5CYII=");
    references.upload(row.id(), new MockMultipartFile("file", "room.png", "image/png", png));
    long photo = references.detail(row.id()).photos()[0];
    var response = references.image(photo);
    assertThat(response.getHeaders().getCacheControl()).contains("no-cache", "must-revalidate");
    assertThat(response.getHeaders().getETag())
        .contains(
            java.util.HexFormat.of()
                .formatHex(java.security.MessageDigest.getInstance("SHA-256").digest(png)));
  }
}
