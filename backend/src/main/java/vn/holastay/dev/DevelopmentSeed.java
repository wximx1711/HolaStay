package vn.holastay.dev;

import java.math.BigDecimal;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import vn.holastay.property.Property;
import vn.holastay.property.PropertyRepository;
import vn.holastay.room.Room;
import vn.holastay.room.RoomRepository;
import vn.holastay.user.UserAccount;
import vn.holastay.user.UserAccountRepository;

@Component
@Profile("dev")
@ConditionalOnProperty(name = "holastay.dev-seed.enabled", havingValue = "true")
public class DevelopmentSeed implements ApplicationRunner {
  private static final String[] AREAS = {"Hòa Lạc", "Thạch Thất", "Quốc Oai", "Sơn Tây"};
  private static final String[] TYPES = {"Phòng khép kín", "Studio", "Phòng có gác"};
  private final UserAccountRepository accounts;
  private final PropertyRepository properties;
  private final RoomRepository rooms;
  private final PasswordEncoder encoder;
  private final String password;

  public DevelopmentSeed(
      UserAccountRepository accounts,
      PropertyRepository properties,
      RoomRepository rooms,
      PasswordEncoder encoder,
      @Value("${DEV_SEED_PASSWORD:}") String password) {
    this.accounts = accounts;
    this.properties = properties;
    this.rooms = rooms;
    this.encoder = encoder;
    this.password = password;
  }

  @Override
  @Transactional
  public void run(ApplicationArguments args) {
    if (password.length() < 12) {
      throw new IllegalStateException(
          "Development seed requires DEV_SEED_PASSWORD (12+ characters)");
    }
    int existing = 0;
    for (int i = 1; i <= AREAS.length; i++) {
      if (accounts.findByEmailIgnoreCase(email(i)).isPresent()) existing++;
    }
    if (existing == AREAS.length) return;
    if (existing != 0) {
      throw new IllegalStateException(
          "Development seed accounts are incomplete; inspect data manually");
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
  }

  private static String email(int number) {
    return "landlord" + number + "@holastay.example.invalid";
  }
}
