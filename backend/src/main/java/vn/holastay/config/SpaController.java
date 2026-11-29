package vn.holastay.config;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class SpaController {
  // Match only known client routes. Unknown API paths retain their HTTP status.
  @GetMapping(value = {"/", "/rooms", "/rooms/{id}", "/moving", "/account", "/admin", "/landlord"})
  public String index() {
    return "forward:/index.html";
  }
}
