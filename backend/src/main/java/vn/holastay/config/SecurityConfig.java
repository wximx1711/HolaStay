package vn.holastay.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.web.context.SecurityContextHolderFilter;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import vn.holastay.auth.AccountSessionGuard;
import vn.holastay.auth.RequestRateLimitFilter;
import vn.holastay.user.UserAccountRepository;

@Configuration
@EnableWebSecurity
public class SecurityConfig {
  @Bean
  SecurityFilterChain securityFilterChain(HttpSecurity http, UserAccountRepository accounts)
      throws Exception {
    http.authorizeHttpRequests(
        auth ->
            auth.requestMatchers("/api/v1/admin/**")
                .hasRole("ADMIN")
                .requestMatchers("/api/v1/landlord/**")
                .hasRole("LANDLORD")
                .requestMatchers("/api/v1/auth/**")
                .permitAll()
                .requestMatchers("/api/v1/assistant/**")
                .permitAll()
                .requestMatchers(
                    HttpMethod.POST,
                    "/api/v1/rooms/*/viewing-requests",
                    "/api/v1/rooms/viewing-status")
                .permitAll()
                .requestMatchers(HttpMethod.POST, "/api/v1/rooms/*/reviews")
                .permitAll()
                .requestMatchers(HttpMethod.POST, "/api/v1/rooms/*/reports")
                .permitAll()
                .requestMatchers(HttpMethod.POST, "/api/v1/moving/orders")
                .permitAll()
                .requestMatchers(HttpMethod.POST, "/api/v1/moving/orders/*/status")
                .permitAll()
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/v1/rooms/**",
                    "/api/v1/media/**",
                    "/api/v1/moving/**",
                    "/api/v1/locations",
                    "/api/v1/amenities")
                .permitAll()
                .requestMatchers("/actuator/health")
                .permitAll()
                .requestMatchers("/api/**")
                .denyAll()
                .anyRequest()
                .permitAll());
    http.csrf(csrf -> csrf.csrfTokenRepository(CookieCsrfTokenRepository.withHttpOnlyFalse()));
    http.formLogin(form -> form.disable());
    http.httpBasic(basic -> basic.disable());
    http.exceptionHandling(
        errors ->
            errors
                .authenticationEntryPoint(
                    (request, response, exception) ->
                        response.sendError(HttpStatus.UNAUTHORIZED.value()))
                .accessDeniedHandler(
                    (request, response, exception) ->
                        response.sendError(HttpStatus.FORBIDDEN.value())));
    http.logout(
        logout ->
            logout
                .logoutUrl("/api/v1/auth/logout")
                .logoutSuccessHandler(
                    (request, response, authentication) ->
                        response.setStatus(HttpStatus.NO_CONTENT.value())));
    http.sessionManagement(
        session -> session.sessionFixation(fixation -> fixation.changeSessionId()));
    http.headers(Customizer.withDefaults());
    http.addFilterAfter(new AccountSessionGuard(accounts), SecurityContextHolderFilter.class);
    http.addFilterBefore(new RequestRateLimitFilter(), UsernamePasswordAuthenticationFilter.class);
    return http.build();
  }
}
