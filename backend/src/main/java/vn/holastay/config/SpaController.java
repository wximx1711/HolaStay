package vn.holastay.config;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class SpaController {
  // Match only known client routes. Unknown API paths retain their HTTP status.
  @GetMapping(
      value = {
        "/",
        "/rooms",
        "/rooms/{id}",
        "/moving",
        "/viewing-status",
        "/account",
        "/login",
        "/register",
        "/verify-email",
        "/forgot-password",
        "/reset-password",
        "/admin",
        "/landlord"
      })
  public String index() {
    return "forward:/index.html";
  }
}
