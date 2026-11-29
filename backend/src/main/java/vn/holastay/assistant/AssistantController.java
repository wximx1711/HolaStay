package vn.holastay.assistant;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/v1/assistant")
public class AssistantController {
  public record ChatRequest(@NotBlank @Size(max = 500) String question) {}

  private final AssistantService service;
  private final Map<String, AtomicInteger> dailyByAddress = new ConcurrentHashMap<>();
  private final AtomicInteger dailyTotal = new AtomicInteger();
  private volatile LocalDate usageDate = LocalDate.now(ZoneOffset.UTC);

  public AssistantController(AssistantService service) {
    this.service = service;
  }

  @GetMapping("/status")
  public Map<String, Boolean> status() {
    return Map.of("available", service.available());
  }

  @PostMapping("/chat")
  public AssistantService.Reply chat(
      @Valid @RequestBody ChatRequest body, HttpServletRequest request) {
    if (!service.available()) {
      throw new ResponseStatusException(
          HttpStatus.SERVICE_UNAVAILABLE, "AI assistant is not configured");
    }
    synchronized (this) {
      LocalDate today = LocalDate.now(ZoneOffset.UTC);
      if (!usageDate.equals(today)) {
        dailyByAddress.clear();
        dailyTotal.set(0);
        usageDate = today;
      }
      if (dailyTotal.get() >= 100
          || dailyByAddress
                  .computeIfAbsent(request.getRemoteAddr(), ignored -> new AtomicInteger())
                  .get()
              >= 10) {
        throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "Daily AI limit reached");
      }
      dailyTotal.incrementAndGet();
      dailyByAddress.get(request.getRemoteAddr()).incrementAndGet();
    }
    return service.chat(body.question());
  }
}
