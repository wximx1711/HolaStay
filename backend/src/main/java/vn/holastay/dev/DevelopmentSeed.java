package vn.holastay.dev;

import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import vn.holastay.media.RoomMedia;
import vn.holastay.media.RoomMediaRepository;
import vn.holastay.moving.MovingOrder;
import vn.holastay.moving.MovingOrderRepository;
import vn.holastay.moving.MovingPackage;
import vn.holastay.moving.MovingPackageRepository;
import vn.holastay.property.Property;
import vn.holastay.property.PropertyRepository;
import vn.holastay.review.RoomReview;
import vn.holastay.review.RoomReviewRepository;
import vn.holastay.room.Room;
import vn.holastay.room.RoomRepository;
import vn.holastay.user.UserAccount;
import vn.holastay.user.UserAccountRepository;
import vn.holastay.viewing.ViewingRequest;
import vn.holastay.viewing.ViewingRequestRepository;

@Component
@Order(1)
@Profile("dev")
@ConditionalOnProperty(name = "holastay.dev-seed.enabled", havingValue = "true")
public class DevelopmentSeed implements ApplicationRunner {
  private static final String[] AREAS = {"Hòa Lạc", "Thạch Thất", "Quốc Oai", "Sơn Tây"};
  private static final String[] TYPES = {"Phòng khép kín", "Studio", "Phòng có gác"};
  private static final String[][] APPROXIMATE_COORDINATES = {
    {"21.0190000", "105.5290000"},
    {"21.0550000", "105.5810000"},
    {"20.9950000", "105.6380000"},
    {"21.1390000", "105.5050000"}
  };
  private static final String[] IMAGES = {
    "hoa-lac-room.png", "thach-that-studio.png", "quoc-oai-loft.png", "son-tay-room.png"
  };
  private final UserAccountRepository accounts;
  private final PropertyRepository properties;
  private final RoomRepository rooms;
  private final PasswordEncoder encoder;
  private final RoomMediaRepository media;
  private final RoomReviewRepository reviews;
  private final ViewingRequestRepository viewings;
  private final MovingPackageRepository movingPackages;
  private final MovingOrderRepository movingOrders;
  private final Path mediaRoot;
  private final String password;
  private final String landlordDomain;

  public DevelopmentSeed(
      UserAccountRepository accounts,
      PropertyRepository properties,
      RoomRepository rooms,
      RoomMediaRepository media,
      RoomReviewRepository reviews,
      ViewingRequestRepository viewings,
      MovingPackageRepository movingPackages,
      MovingOrderRepository movingOrders,
      PasswordEncoder encoder,
      @Value("${DEV_SEED_PASSWORD:}") String password,
      @Value("${DEV_LANDLORD_DOMAIN:holastay.example.invalid}") String landlordDomain,
      @Value("${MEDIA_STORAGE_PATH:uploads}") String mediaPath) {
    this.accounts = accounts;
    this.properties = properties;
    this.rooms = rooms;
    this.media = media;
    this.reviews = reviews;
    this.viewings = viewings;
    this.movingPackages = movingPackages;
    this.movingOrders = movingOrders;
    this.encoder = encoder;
    this.password = password;
    this.landlordDomain = landlordDomain;
    this.mediaRoot = Path.of(mediaPath).toAbsolutePath().normalize();
  }

  @Override
  @Transactional
  public void run(ApplicationArguments args) {
    int existing = 0;
    for (int i = 1; i <= AREAS.length; i++) {
      if (accounts.findByEmailIgnoreCase(email(i)).isPresent()) existing++;
    }
    if (existing == AREAS.length) {
      seedCoordinates();
      seedImages();
      seedReviews();
      seedMoving();
      return;
    }
    if (existing != 0) {
      throw new IllegalStateException(
          "Development seed accounts are incomplete; inspect data manually");
    }
    if (password.length() < 12) {
      throw new IllegalStateException(
          "Development seed requires DEV_SEED_PASSWORD (12+ characters)");
    }
    for (int ownerIndex = 0; ownerIndex < AREAS.length; ownerIndex++) {
      int number = ownerIndex + 1;
      UserAccount owner =
          accounts.save(
              new UserAccount(
                  email(number),
                  encoder.encode(password),
                  "Chủ trọ minh họa " + number,
                  UserAccount.Role.LANDLORD));
      Property property =
          properties.save(
              new Property(
                  owner.id,
                  "Khu trọ minh họa " + AREAS[ownerIndex],
                  "Địa chỉ minh họa, " + AREAS[ownerIndex] + ", Hà Nội",
                  AREAS[ownerIndex]));
      property.latitude = new BigDecimal(APPROXIMATE_COORDINATES[ownerIndex][0]);
      property.longitude = new BigDecimal(APPROXIMATE_COORDINATES[ownerIndex][1]);
      for (int roomIndex = 0; roomIndex < 6; roomIndex++) {
        String type = TYPES[roomIndex % TYPES.length];
        long rent = 1_600_000L + ownerIndex * 250_000L + roomIndex * 180_000L;
        Room room =
            new Room(
                property.id,
                type + " " + AREAS[ownerIndex] + " · mẫu " + (roomIndex + 1),
                type,
                BigDecimal.valueOf(18 + roomIndex * 3L),
                (short) (roomIndex % 2 + 2),
                rent,
                rent);
        room.description =
            "Phòng minh họa cho môi trường phát triển. Giá và địa chỉ chỉ dùng để kiểm thử HolaStay.";
        room.electricityVnd = 3_500L;
        room.waterVnd = 80_000L;
        room.internetVnd = 100_000L;
        room.serviceVnd = 50_000L;
        room.parkingVnd = 75_000L;
        room.listingStatus =
            roomIndex == 4 ? "PENDING_REVIEW" : roomIndex == 5 ? "REJECTED" : "APPROVED";
        room.visible = "APPROVED".equals(room.listingStatus);
        room.occupancyStatus = roomIndex == 3 ? "OCCUPIED" : "AVAILABLE";
        rooms.save(room);
      }
    }
    seedImages();
    seedReviews();
    seedMoving();
  }

  private void seedCoordinates() {
    for (int index = 0; index < AREAS.length; index++) {
      UUID ownerId = accounts.findByEmailIgnoreCase(email(index + 1)).orElseThrow().id;
      for (Property property : properties.findByOwnerIdOrderByCreatedAtDesc(ownerId)) {
        if (property.latitude == null && property.longitude == null) {
          property.latitude = new BigDecimal(APPROXIMATE_COORDINATES[index][0]);
          property.longitude = new BigDecimal(APPROXIMATE_COORDINATES[index][1]);
        }
      }
    }
  }

  private void seedMoving() {
    String packageName = "Gói chuyển trọ minh họa";
    MovingPackage movingPackage =
        movingPackages
            .findByNameIgnoreCase(packageName)
            .orElseGet(
                () ->
                    movingPackages.save(
                        new MovingPackage(
                            packageName,
                            "Đóng gói, vận chuyển và khuân đồ lên phòng. Giá minh họa; cần xác nhận điều kiện thực tế trước khi phục vụ.",
                            250_000,
                            true)));
    var admin = accounts.findFirstByRole(UserAccount.Role.ADMIN);
    for (int index = 1; index <= 3; index++) {
      String guestEmail = "moving-demo" + index + "@holastay.example.invalid";
      if (movingOrders.existsByGuestEmail(guestEmail)) continue;
      Instant now = Instant.now();
      MovingOrder order =
          new MovingOrder(
              movingPackage,
              "Khách chuyển trọ minh họa " + index,
              guestEmail,
              "Điểm đi minh họa, Hòa Lạc, Hà Nội",
              "Điểm đến minh họa, Thạch Thất, Hà Nội",
              index == 3 ? now.minusSeconds(86_400) : now.plusSeconds(index * 86_400L));
      if (index > 1 && admin.isPresent()) {
        order.status = index == 2 ? "CONFIRMED" : "COMPLETED";
        order.handledBy = admin.get().id;
        order.adminNotes = "Đơn minh họa, không có dịch vụ thực tế.";
        order.createdAt = now.minusSeconds(index * 172_800L);
        order.updatedAt = now.minusSeconds(86_400);
      }
      movingOrders.save(order);
    }
  }

  private void seedReviews() {
    var admin = accounts.findFirstByRole(UserAccount.Role.ADMIN);
    if (admin.isEmpty()) return;
    for (int index = 0; index < AREAS.length; index++) {
      UserAccount owner = accounts.findByEmailIgnoreCase(email(index + 1)).orElseThrow();
      Property property = properties.findByOwnerIdOrderByCreatedAtDesc(owner.id).getFirst();
      Room room =
          rooms
              .findByPropertyId(
                  property.id,
                  PageRequest.of(0, 30, Sort.by("createdAt").ascending().and(Sort.by("id"))))
              .getContent()
              .stream()
              .filter(item -> "APPROVED".equals(item.listingStatus))
              .findFirst()
              .orElseThrow();
      String guestEmail = "demo-guest" + (index + 1) + "@holastay.example.invalid";
      if (reviews.existsByRoomIdAndAuthorEmail(room.id, guestEmail)) continue;
      Instant now = Instant.now();
      ViewingRequest viewing =
          new ViewingRequest(
              room.id, "Khách minh họa " + (index + 1), guestEmail, now.minusSeconds(172_800));
      viewing.createdAt = now.minusSeconds(345_600);
      viewing.status = "CONFIRMED";
      viewing.handledAt = now.minusSeconds(259_200);
      viewings.save(viewing);
      RoomReview review =
          new RoomReview(
              room.id,
              viewing.id,
              viewing.guestName,
              guestEmail,
              (short) (index % 3 + 3),
              "Đánh giá minh họa cho môi trường phát triển. Nội dung này không phản ánh trải nghiệm thuê phòng thật.");
      review.status = "APPROVED";
      review.moderatedBy = admin.get().id;
      review.moderatedAt = now;
      reviews.save(review);
    }
  }

  private void seedImages() {
    Path assets = Path.of("database", "dev-assets");
    if (!Files.isDirectory(assets)) assets = Path.of("..", "database", "dev-assets");
    if (!Files.isDirectory(assets)) {
      throw new IllegalStateException("Development image assets not found in database/dev-assets");
    }
    try {
      Files.createDirectories(mediaRoot);
      for (int index = 0; index < AREAS.length; index++) {
        UserAccount owner = accounts.findByEmailIgnoreCase(email(index + 1)).orElseThrow();
        Property property = properties.findByOwnerIdOrderByCreatedAtDesc(owner.id).getFirst();
        Path source = assets.resolve(IMAGES[index]);
        for (Room room :
            rooms
                .findByPropertyId(
                    property.id,
                    PageRequest.of(0, 30, Sort.by("createdAt").ascending().and(Sort.by("id"))))
                .getContent()) {
          if (media.countByRoomId(room.id) > 0) continue;
          String key = UUID.randomUUID().toString();
          Path target = mediaRoot.resolve(key);
          Files.copy(source, target);
          media.save(new RoomMedia(room.id, key, "image/png", (short) 0, Files.size(target)));
        }
      }
    } catch (IOException exception) {
      throw new IllegalStateException("Development image seed failed", exception);
    }
  }

  private String email(int number) {
    return "landlord" + number + "@" + landlordDomain;
  }
}
