package vn.holastay.property;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "properties")
public class Property {
    @Id public UUID id;
    @Column(name = "owner_id", nullable = false) public UUID ownerId;
    @Column(nullable = false) public String name;
    @Column(nullable = false) public String address;
    @Column(nullable = false) public String area;
    public BigDecimal latitude;
    public BigDecimal longitude;
    @Column(name = "created_at", nullable = false) public Instant createdAt;
    @Column(name = "updated_at", nullable = false) public Instant updatedAt;

    protected Property() {}

    public Property(UUID ownerId, String name, String address, String area) {
        this.id = UUID.randomUUID();
        this.ownerId = ownerId;
        this.name = name;
        this.address = address;
        this.area = area;
        this.createdAt = Instant.now();
        this.updatedAt = createdAt;
    }
}
