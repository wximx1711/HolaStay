package vn.holastay.auth;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Instant;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.web.filter.OncePerRequestFilter;
import vn.holastay.user.UserAccount;
import vn.holastay.user.UserAccountRepository;

public class AccountSessionGuard extends OncePerRequestFilter {
  private final UserAccountRepository accounts;

  public AccountSessionGuard(UserAccountRepository accounts) {
    this.accounts = accounts;
  }

  @Override
  protected void doFilterInternal(
      HttpServletRequest request, HttpServletResponse response, FilterChain chain)
      throws ServletException, IOException {
    Authentication auth = SecurityContextHolder.getContext().getAuthentication();
    if (request.getSession(false) != null
        && request
                .getSession(false)
                .getAttribute(HttpSessionSecurityContextRepository.SPRING_SECURITY_CONTEXT_KEY)
            != null
        && auth != null
        && auth.isAuthenticated()
        && auth.getPrincipal() instanceof UserDetails user) {
      Object stamp = request.getSession(false).getAttribute("HOLASTAY_AUTH_STAMP");
      boolean current =
          accounts
              .findByEmailIgnoreCase(user.getUsername())
              .filter(account -> account.status == UserAccount.Status.ACTIVE)
              .filter(
                  account -> stamp instanceof Instant instant && account.updatedAt.equals(instant))
              .isPresent();
      if (!current) {
        if (request.getSession(false) != null) request.getSession(false).invalidate();
        SecurityContextHolder.clearContext();
      }
    }
    chain.doFilter(request, response);
  }
}
