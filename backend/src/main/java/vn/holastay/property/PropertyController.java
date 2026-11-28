package vn.holastay.property;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.security.Principal;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import vn.holastay.user.UserAccountRepository;

@RestController
@RequestMapping("/api/v1/landlord/properties")
public class PropertyController {
    private final PropertyRepository properties;
    private final UserAccountRepository accounts;

    public PropertyController(PropertyRepository properties, UserAccountRepository accounts) {
        this.properties = properties;
        this.accounts = accounts;
    }

    public record PropertyRequest(@NotBlank @Size(max = 160) String name,
                                  @NotBlank @Size(max = 300) String address,
                                  @NotBlank @Size(max = 100) String area) {}
    public record PropertyResponse(UUID id, String name, String address, String area) {
        public static PropertyResponse of(Property property) {
            return new PropertyResponse(property.id, property.name, property.address, property.area);
        }
    }

    @GetMapping
    @Transactional(readOnly = true)
    public List<PropertyResponse> list(Principal principal) {
        UUID ownerId = accounts.findByEmailIgnoreCase(principal.getName()).orElseThrow().id;
        return properties.findByOwnerIdOrderByCreatedAtDesc(ownerId).stream().map(PropertyResponse::of).toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public PropertyResponse create(Principal principal, @Valid @RequestBody PropertyRequest request) {
        UUID ownerId = accounts.findByEmailIgnoreCase(principal.getName()).orElseThrow().id;
        Property property = properties.save(new Property(ownerId, request.name().trim(),
                request.address().trim(), request.area().trim()));
        return PropertyResponse.of(property);
    }
}
