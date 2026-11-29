package vn.holastay.room;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public final class RoomDtos {
  private RoomDtos() {}

  public record CreateRoom(
      @NotNull UUID propertyId,
      @NotBlank @Size(max = 180) String title,
      @NotBlank @Size(min = 20, max = 2000) String description,
      @NotBlank @Size(max = 40) String roomType,
      @NotNull @DecimalMin("0.01") BigDecimal sizeM2,
      @Min(1) short maxOccupancy,
      @Min(0) long rentVnd,
      @Min(0) long depositVnd,
      @NotNull @Min(0) Long electricityVnd,
      @NotNull @Min(0) Long waterVnd,
      @NotNull @Min(0) Long internetVnd,
      @NotNull @Min(0) Long serviceVnd,
      @NotNull @Min(0) Long parkingVnd) {}

  public record RejectRoom(@NotBlank @Size(max = 500) String reason) {}

  public record CostQuote(
      long monthlyVnd, long moveInVnd, long electricityVnd, long waterVnd, long fixedFeesVnd) {}

  public record PublicRoom(
      UUID id,
      String title,
      String description,
      String roomType,
      BigDecimal sizeM2,
      short maxOccupancy,
      long rentVnd,
      long depositVnd,
      long electricityVnd,
      long waterVnd,
      long internetVnd,
      long serviceVnd,
      long parkingVnd,
      String area,
      String address,
      BigDecimal latitude,
      BigDecimal longitude,
      String occupancyStatus,
      String verificationStatus,
      List<UUID> imageIds) {}

  public record ManagedRoom(
      UUID id,
      UUID propertyId,
      String title,
      String description,
      String roomType,
      BigDecimal sizeM2,
      short maxOccupancy,
      long rentVnd,
      long depositVnd,
      Long electricityVnd,
      Long waterVnd,
      Long internetVnd,
      Long serviceVnd,
      Long parkingVnd,
      String listingStatus,
      String occupancyStatus,
      String verificationStatus,
      boolean visible,
      String moderationReason,
      List<UUID> imageIds) {}
}
