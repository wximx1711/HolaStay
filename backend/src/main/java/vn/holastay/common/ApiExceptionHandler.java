package vn.holastay.common;

import java.net.URI;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

@RestControllerAdvice(basePackages = "vn.holastay")
public class ApiExceptionHandler {
  @ExceptionHandler(MethodArgumentNotValidException.class)
  ProblemDetail invalidInput(MethodArgumentNotValidException exception) {
    return problem(HttpStatus.BAD_REQUEST, "INVALID_INPUT", "Request fields are invalid");
  }

  @ExceptionHandler(BadCredentialsException.class)
  ProblemDetail badCredentials(BadCredentialsException exception) {
    return problem(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "Invalid credentials");
  }

  @ExceptionHandler(DataIntegrityViolationException.class)
  ProblemDetail conflict(DataIntegrityViolationException exception) {
    return problem(HttpStatus.CONFLICT, "DATA_CONFLICT", "Request conflicts with existing data");
  }

  @ExceptionHandler(ResponseStatusException.class)
  ProblemDetail status(ResponseStatusException exception) {
    ProblemDetail detail = ProblemDetail.forStatus(exception.getStatusCode());
    detail.setType(URI.create("about:blank"));
    detail.setDetail(exception.getReason());
    return detail;
  }

  private ProblemDetail problem(HttpStatus status, String code, String message) {
    ProblemDetail detail = ProblemDetail.forStatusAndDetail(status, message);
    detail.setProperty("code", code);
    return detail;
  }
}
