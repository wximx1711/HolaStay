package vn.holastay.room;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "rooms")
public class Room {
    @Id public UUID id;
    @Column(name = "property_id", nullable = false) public UUID propertyId;
    @Column(nullable = false) public String title;
    @Column(nullable = false) public String description = "";
    @Column(name = "room_type", nullable = false) public String roomType;
    @Column(name = "size_m2", nullable = false) public BigDecimal sizeM2;
    @Column(name = "max_occupancy", nullable = false) public short maxOccupancy;
    @Column(name = "rent_vnd", nullable = false) public long rentVnd;
    @Column(name = "deposit_vnd", nullable = false) public long depositVnd;
    @Column(name = "electricity_vnd") public Long electricityVnd;
    @Column(name = "water_vnd") public Long waterVnd;
    @Column(name = "internet_vnd") public Long internetVnd;
    @Column(name = "service_vnd") public Long serviceVnd;
    @Column(name = "parking_vnd") public Long parkingVnd;
    @Column(name = "listing_status", nullable = false) public String listingStatus = "DRAFT";
    @Column(name = "occupancy_status", nullable = false) public String occupancyStatus = "AVAILABLE";
    @Column(name = "verification_status", nullable = false) public String verificationStatus = "UNVERIFIED";
    @Column(nullable = false) public boolean visible = false;
    @Column(name = "moderation_reason") public String moderationReason;
    @Version public long version;
    @Column(name = "created_at", nullable = false) public Instant createdAt;
    @Column(name = "updated_at", nullable = false) public Instant updatedAt;

    protected Room() {}

    public Room(UUID propertyId, String title, String roomType, BigDecimal sizeM2,
                short maxOccupancy, long rentVnd, long depositVnd) {
        this.id = UUID.randomUUID();
        this.propertyId = propertyId;
        this.title = title;
        this.roomType = roomType;
        this.sizeM2 = sizeM2;
        this.maxOccupancy = maxOccupancy;
        this.rentVnd = rentVnd;
        this.depositVnd = depositVnd;
        this.createdAt = Instant.now();
        this.updatedAt = createdAt;
    }
}
