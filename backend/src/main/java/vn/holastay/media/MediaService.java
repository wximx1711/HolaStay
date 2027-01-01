package vn.holastay.media;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import vn.holastay.property.Property;
import vn.holastay.property.PropertyRepository;
import vn.holastay.room.Room;
import vn.holastay.room.RoomRepository;
import vn.holastay.user.UserAccount;
import vn.holastay.user.UserAccountRepository;

@Service
public class MediaService {
  public record ImageContent(byte[] bytes, String mimeType) {}

  private static final long MAX_BYTES = 5L * 1024 * 1024;
  private final RoomMediaRepository media;
  private final RoomRepository rooms;
  private final PropertyRepository properties;
  private final UserAccountRepository accounts;
  private final Path root;

  public MediaService(
      RoomMediaRepository media,
      RoomRepository rooms,
      PropertyRepository properties,
      UserAccountRepository accounts,
      @Value("${MEDIA_STORAGE_PATH:uploads}") String storagePath) {
    this.media = media;
    this.rooms = rooms;
    this.properties = properties;
    this.accounts = accounts;
    this.root = Path.of(storagePath).toAbsolutePath().normalize();
  }

  @Transactional(readOnly = true)
  public List<UUID> imageIds(UUID roomId) {
    return media.findByRoomIdOrderByPositionAsc(roomId).stream().map(image -> image.id).toList();
  }

  @Transactional
  public UUID upload(String email, UUID roomId, MultipartFile file) {
    Room room = ownedRoom(email, roomId);
    if (!"DRAFT".equals(room.listingStatus) && !"REJECTED".equals(room.listingStatus)) {
      throw new ResponseStatusException(HttpStatus.CONFLICT, "Edit room media before submission");
    }
    if (file.isEmpty() || file.getSize() > MAX_BYTES) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Image must be 1 byte to 5 MB");
    }
    long count = media.countByRoomId(roomId);
    if (count >= 8)
      throw new ResponseStatusException(HttpStatus.CONFLICT, "Maximum 8 images per room");
    try {
      byte[] bytes = file.getBytes();
      String mimeType = detectType(bytes);
      if (mimeType == null) {
        throw new ResponseStatusException(
            HttpStatus.BAD_REQUEST, "Only JPEG, PNG and WebP images are accepted");
      }
      String key = UUID.randomUUID().toString();
      Files.createDirectories(root);
      Path target = root.resolve(key);
      Files.write(target, bytes, StandardOpenOption.CREATE_NEW);
      try {
        return media.save(new RoomMedia(room.id, key, mimeType, (short) count, bytes.length)).id;
      } catch (RuntimeException exception) {
        Files.deleteIfExists(target);
        throw exception;
      }
    } catch (IOException exception) {
      throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Image storage failed");
    }
  }

  @Transactional
  public void delete(String email, UUID id) {
    RoomMedia image =
        media.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    Room room = ownedRoom(email, image.roomId);
    if (!"DRAFT".equals(room.listingStatus) && !"REJECTED".equals(room.listingStatus)) {
      throw new ResponseStatusException(HttpStatus.CONFLICT, "Edit room media before submission");
    }
    media.delete(image);
    try {
      Files.deleteIfExists(root.resolve(image.storageKey));
    } catch (IOException exception) {
      throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Image deletion failed");
    }
  }

  @Transactional(readOnly = true)
  public ImageContent publicImage(UUID id) {
    RoomMedia image =
        media.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    Room room = rooms.findById(image.roomId).orElseThrow();
    if (!"PUBLIC".equals(image.accessLevel)
        || !room.visible
        || !"APPROVED".equals(room.listingStatus)
        || !accounts
            .findById(properties.findById(room.propertyId).orElseThrow().ownerId)
            .filter(account -> account.status == UserAccount.Status.ACTIVE)
            .isPresent()) {
      throw new ResponseStatusException(HttpStatus.NOT_FOUND);
    }
    return content(image);
  }

  @Transactional(readOnly = true)
  public ImageContent landlordImage(String email, UUID id) {
    RoomMedia image =
        media.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    ownedRoom(email, image.roomId);
    return content(image);
  }

  @Transactional(readOnly = true)
  public ImageContent adminImage(UUID id) {
    return content(
        media.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND)));
  }

  private ImageContent content(RoomMedia image) {
    try {
      return new ImageContent(Files.readAllBytes(root.resolve(image.storageKey)), image.mimeType);
    } catch (IOException exception) {
      throw new ResponseStatusException(HttpStatus.NOT_FOUND);
    }
  }

  private Room ownedRoom(String email, UUID roomId) {
    Room room =
        rooms.findById(roomId).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    Property property = properties.findById(room.propertyId).orElseThrow();
    UUID ownerId = accounts.findByEmailIgnoreCase(email).orElseThrow().id;
    if (!property.ownerId.equals(ownerId)) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
    return room;
  }

  public static String detectType(byte[] bytes) {
    if (bytes.length >= 3
        && (bytes[0] & 0xff) == 0xff
        && (bytes[1] & 0xff) == 0xd8
        && (bytes[2] & 0xff) == 0xff) return "image/jpeg";
    if (bytes.length >= 8
        && Arrays.equals(
            Arrays.copyOf(bytes, 8),
            new byte[] {(byte) 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a})) return "image/png";
    if (bytes.length >= 12
        && new String(bytes, 0, 4, java.nio.charset.StandardCharsets.US_ASCII).equals("RIFF")
        && new String(bytes, 8, 4, java.nio.charset.StandardCharsets.US_ASCII).equals("WEBP"))
      return "image/webp";
    return null;
  }
}
