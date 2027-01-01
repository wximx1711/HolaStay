package vn.holastay.auth;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Instant;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.web.filter.OncePerRequestFilter;

/** Basic single-process abuse protection for public write endpoints. */
public class RequestRateLimitFilter extends OncePerRequestFilter {
  private record Window(Instant started, AtomicInteger count) {}

  private final ConcurrentHashMap<String, Window> windows = new ConcurrentHashMap<>();
  private final AtomicInteger requests = new AtomicInteger();

  @Override
  protected void doFilterInternal(
      HttpServletRequest request, HttpServletResponse response, FilterChain chain)
      throws ServletException, IOException {
    if (!"POST".equals(request.getMethod())) {
      chain.doFilter(request, response);
      return;
    }
    String path = request.getRequestURI();
    boolean login = "/api/v1/auth/login".equals(path);
    boolean authWrite = path.startsWith("/api/v1/auth/") && !"/api/v1/auth/logout".equals(path);
    boolean guestWrite =
        path.matches("/api/v1/rooms/[^/]+/(viewing-requests|reviews|reports)")
            || "/api/v1/rooms/viewing-status".equals(path)
            || "/api/v1/assistant/chat".equals(path)
            || "/api/v1/moving/orders".equals(path)
            || path.matches("/api/v1/moving/orders/[^/]+/status");
    if (!authWrite && !guestWrite) {
      chain.doFilter(request, response);
      return;
    }
    // Remote address is supplied by the servlet container; do not trust client-sent forwarding
    // headers.
    String key = request.getRemoteAddr() + ":" + (login ? "login" : authWrite ? "auth" : "guest");
    Instant now = Instant.now();
    Window window =
        windows.compute(
            key,
            (ignored, existing) ->
                existing == null || existing.started.plusSeconds(60).isBefore(now)
                    ? new Window(now, new AtomicInteger())
                    : existing);
    int limit = login ? 10 : authWrite ? 20 : 30;
    if (window.count.incrementAndGet() > limit) {
      response.setStatus(429);
      response.setHeader("Retry-After", "60");
      response.setContentType("application/problem+json");
      response.getWriter().write("{\"title\":\"Too many requests\",\"status\":429}");
      return;
    }
    if (requests.incrementAndGet() % 512 == 0) {
      windows.entrySet().removeIf(entry -> entry.getValue().started.plusSeconds(120).isBefore(now));
    }
    chain.doFilter(request, response);
  }
}
