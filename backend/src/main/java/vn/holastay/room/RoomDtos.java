package vn.holastay.room;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.util.UUID;

public final class RoomDtos {
    private RoomDtos() {}

    public record CreateRoom(@NotNull UUID propertyId, @NotBlank @Size(max = 180) String title,
                             @NotBlank @Size(max = 40) String roomType,
                             @NotNull @DecimalMin("0.01") BigDecimal sizeM2,
                             @Min(1) short maxOccupancy,
                             @Min(0) long rentVnd, @Min(0) long depositVnd) {}

    public record PublicRoom(UUID id, String title, String roomType, BigDecimal sizeM2,
                             short maxOccupancy, long rentVnd, long depositVnd,
                             String area, String address, String occupancyStatus,
                             String verificationStatus) {}

    public record ManagedRoom(UUID id, UUID propertyId, String title, String roomType,
                              BigDecimal sizeM2, long rentVnd, String listingStatus,
                              String occupancyStatus, String verificationStatus,
                              boolean visible, String moderationReason) {}
}
