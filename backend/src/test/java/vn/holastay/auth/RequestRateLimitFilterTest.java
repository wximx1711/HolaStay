package vn.holastay.auth;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

class RequestRateLimitFilterTest {
  @Test
  void limitsLoginByContainerRemoteAddressAndIgnoresForwardedHeader() throws Exception {
    RequestRateLimitFilter filter = new RequestRateLimitFilter();
    for (int attempt = 1; attempt <= 11; attempt++) {
      MockHttpServletRequest request = new MockHttpServletRequest("POST", "/api/v1/auth/login");
      request.setRemoteAddr("192.0.2.10");
      request.addHeader("X-Forwarded-For", "198.51.100." + attempt);
      MockHttpServletResponse response = new MockHttpServletResponse();
      filter.doFilter(request, response, new MockFilterChain());
      assertThat(response.getStatus()).isEqualTo(attempt <= 10 ? 200 : 429);
      if (attempt == 11) assertThat(response.getHeader("Retry-After")).isEqualTo("60");
    }
    MockHttpServletRequest other = new MockHttpServletRequest("POST", "/api/v1/auth/login");
    other.setRemoteAddr("192.0.2.11");
    MockHttpServletResponse response = new MockHttpServletResponse();
    filter.doFilter(other, response, new MockFilterChain());
    assertThat(response.getStatus()).isEqualTo(200);
  }
}
