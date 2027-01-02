package vn.holastay.room;

import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.Instant;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.data.domain.Page;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import vn.holastay.admin.AuditService;
import vn.holastay.config.SecurityConfig;
import vn.holastay.user.UserAccount;
import vn.holastay.user.UserAccountRepository;

@WebMvcTest(
    controllers = {
      PublicRoomController.class,
      LandlordRoomController.class,
      AdminRoomController.class
    })
@Import(SecurityConfig.class)
class RoomHttpSecurityTest {
  private static final Instant SESSION_STAMP = Instant.parse("2026-01-01T00:00:00Z");
  @Autowired MockMvc mvc;
  @MockitoBean RoomService rooms;
  @MockitoBean AuditService audit;
  @MockitoBean UserAccountRepository accounts;

  @BeforeEach
  void activeLandlord() {
    UserAccount account =
        new UserAccount("landlord", "password", "Landlord", UserAccount.Role.LANDLORD);
    account.updatedAt = SESSION_STAMP;
    when(accounts.findByEmailIgnoreCase("landlord")).thenReturn(Optional.of(account));
  }

  @Test
  void guestCanReadPublicList() throws Exception {
    when(rooms.publicRooms(0, 12, null, null, null, null, false, "newest"))
        .thenReturn(Page.empty());
    mvc.perform(get("/api/v1/rooms")).andExpect(status().isOk());
  }

  @Test
  void guestCannotAccessLandlordOrAdmin() throws Exception {
    mvc.perform(get("/api/v1/landlord/rooms")).andExpect(status().isUnauthorized());
    mvc.perform(get("/api/v1/admin/rooms")).andExpect(status().isUnauthorized());
    mvc.perform(
            post("/api/v1/admin/rooms/00000000-0000-0000-0000-000000000001/approve").with(csrf()))
        .andExpect(status().isUnauthorized());
  }

  @Test
  void landlordCannotApproveRoom() throws Exception {
    mvc.perform(
            get("/api/v1/admin/rooms")
                .with(user("landlord").roles("LANDLORD"))
                .sessionAttr("HOLASTAY_AUTH_STAMP", SESSION_STAMP))
        .andExpect(status().isForbidden());
    mvc.perform(
            post("/api/v1/admin/rooms/00000000-0000-0000-0000-000000000001/approve")
                .with(user("landlord").roles("LANDLORD"))
                .sessionAttr("HOLASTAY_AUTH_STAMP", SESSION_STAMP)
                .with(csrf()))
        .andExpect(status().isForbidden());
  }

  @Test
  void mutationRequiresCsrf() throws Exception {
    mvc.perform(post("/api/v1/landlord/rooms").with(user("landlord").roles("LANDLORD")))
        .andExpect(status().isForbidden());
  }

  @Test
  void logoutReturnsNoContent() throws Exception {
    mvc.perform(post("/api/v1/auth/logout").with(user("landlord").roles("LANDLORD")).with(csrf()))
        .andExpect(status().isNoContent());
  }

  @Test
  void onlyAdminsCanEditOtherListings() throws Exception {
    String path = "/api/v1/admin/rooms/" + java.util.UUID.randomUUID();
    mvc.perform(put(path).with(csrf())).andExpect(status().isUnauthorized());
    mvc.perform(
            put(path)
                .with(user("landlord").roles("LANDLORD"))
                .sessionAttr("HOLASTAY_AUTH_STAMP", SESSION_STAMP)
                .with(csrf()))
        .andExpect(status().isForbidden());
    mvc.perform(put(path).with(user("admin").roles("ADMIN"))).andExpect(status().isForbidden());
    mvc.perform(
            post("/api/v1/admin/references")
                .with(user("landlord").roles("LANDLORD"))
                .sessionAttr("HOLASTAY_AUTH_STAMP", SESSION_STAMP)
                .with(csrf()))
        .andExpect(status().isForbidden());
  }
}
