package vn.holastay.moving;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.holastay.user.UserAccountRepository;

@Service
public class MovingService {
  public record PackageView(
      UUID id, String name, String description, long basePriceVnd, boolean active) {}

  public record OrderReceipt(UUID id, String packageName, long priceVnd, String status) {}

  public record AdminOrder(
      UUID id,
      String packageName,
      long priceVnd,
      String guestName,
      String guestEmail,
      String pickupAddress,
      String dropoffAddress,
      Instant desiredAt,
      String status,
      String adminNotes) {}

  private final MovingPackageRepository packages;
  private final MovingOrderRepository orders;
  private final UserAccountRepository accounts;

  public MovingService(
      MovingPackageRepository packages,
      MovingOrderRepository orders,
      UserAccountRepository accounts) {
    this.packages = packages;
    this.orders = orders;
    this.accounts = accounts;
  }

  @Transactional(readOnly = true)
  public List<PackageView> publicPackages() {
    return packages.findByActiveTrueOrderByCreatedAtAsc().stream().map(this::packageDto).toList();
  }

  @Transactional(readOnly = true)
  public List<PackageView> allPackages() {
    return packages.findAllByOrderByCreatedAtAsc().stream().map(this::packageDto).toList();
  }

  @Transactional
  public PackageView createPackage(
      String name, String description, long basePriceVnd, boolean active) {
    if (packages.existsByNameIgnoreCase(name.trim())) {
      throw new ResponseStatusException(HttpStatus.CONFLICT, "Package name already exists");
    }
    return packageDto(
        packages.save(new MovingPackage(name.trim(), description.trim(), basePriceVnd, active)));
  }

  @Transactional
  public PackageView updatePackage(
      UUID id, String name, String description, long basePriceVnd, boolean active) {
    MovingPackage movingPackage =
        packages.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    movingPackage.name = name.trim();
    movingPackage.description = description.trim();
    movingPackage.basePriceVnd = basePriceVnd;
    movingPackage.active = active;
    movingPackage.updatedAt = Instant.now();
    return packageDto(movingPackage);
  }

  @Transactional
  public OrderReceipt createOrder(
      UUID packageId,
      String guestName,
      String guestEmail,
      String pickupAddress,
      String dropoffAddress,
      Instant desiredAt) {
    if (desiredAt == null || !desiredAt.isAfter(Instant.now())) {
      throw new ResponseStatusException(
          HttpStatus.BAD_REQUEST, "Moving time must be in the future");
    }
    MovingPackage movingPackage =
        packages
            .findById(packageId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    if (!movingPackage.active) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
    MovingOrder order =
        orders.save(
            new MovingOrder(
                movingPackage,
                guestName.trim(),
                guestEmail.trim().toLowerCase(),
                pickupAddress.trim(),
                dropoffAddress.trim(),
                desiredAt));
    return receipt(order);
  }

  @Transactional(readOnly = true)
  public OrderReceipt guestStatus(UUID id, String email) {
    MovingOrder order =
        orders.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    if (!order.guestEmail.equalsIgnoreCase(email.trim())) {
      throw new ResponseStatusException(HttpStatus.NOT_FOUND);
    }
    return receipt(order);
  }

  @Transactional(readOnly = true)
  public List<AdminOrder> allOrders() {
    return orders.findAllByOrderByCreatedAtDesc().stream().map(this::adminDto).toList();
  }

  @Transactional
  public AdminOrder transition(String adminEmail, UUID id, String targetStatus, String notes) {
    MovingOrder order =
        orders.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    boolean valid =
        switch (order.status) {
          case "REQUESTED" -> targetStatus.equals("CONFIRMED") || targetStatus.equals("CANCELLED");
          case "CONFIRMED" ->
              targetStatus.equals("IN_PROGRESS") || targetStatus.equals("CANCELLED");
          case "IN_PROGRESS" ->
              targetStatus.equals("COMPLETED") || targetStatus.equals("CANCELLED");
          default -> false;
        };
    if (!valid)
      throw new ResponseStatusException(HttpStatus.CONFLICT, "Invalid moving order transition");
    order.status = targetStatus;
    order.adminNotes = notes == null ? null : notes.trim();
    order.handledBy = accounts.findByEmailIgnoreCase(adminEmail).orElseThrow().id;
    order.updatedAt = Instant.now();
    return adminDto(order);
  }

  private PackageView packageDto(MovingPackage movingPackage) {
    return new PackageView(
        movingPackage.id,
        movingPackage.name,
        movingPackage.description,
        movingPackage.basePriceVnd,
        movingPackage.active);
  }

  private OrderReceipt receipt(MovingOrder order) {
    return new OrderReceipt(
        order.id, order.packageNameSnapshot, order.priceVndSnapshot, order.status);
  }

  private AdminOrder adminDto(MovingOrder order) {
    return new AdminOrder(
        order.id,
        order.packageNameSnapshot,
        order.priceVndSnapshot,
        order.guestName,
        order.guestEmail,
        order.pickupAddress,
        order.dropoffAddress,
        order.desiredAt,
        order.status,
        order.adminNotes);
  }
}
