package vn.holastay.admin;

import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import vn.holastay.admin.AuditService.Entry;

@RestController
@RequestMapping("/api/v1/admin/audit")
public class AdminAuditController {
  private final AuditService service;

  public AdminAuditController(AuditService service) {
    this.service = service;
  }

  @GetMapping
  public Page<Entry> recent(@RequestParam(defaultValue = "0") int page) {
    return service.recent(page);
  }
}
