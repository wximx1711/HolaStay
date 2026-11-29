package vn.holastay.notification.email;

import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class SmtpEmailService implements EmailService {
  private final JavaMailSender sender;
  private final boolean enabled;
  private final String from;

  public SmtpEmailService(
      ObjectProvider<JavaMailSender> sender,
      @Value("${MAIL_ENABLED:false}") boolean enabled,
      @Value("${MAIL_FROM:}") String from) {
    this.sender = sender.getIfAvailable();
    this.enabled = enabled;
    this.from = from;
  }

  @Override
  public boolean available() {
    return enabled && sender != null && !from.isBlank();
  }

  @Override
  public void sendCode(String to, String code, Purpose purpose) {
    if (!available()) {
      throw new ResponseStatusException(
          HttpStatus.SERVICE_UNAVAILABLE, "Email service is unavailable");
    }
    SimpleMailMessage message = new SimpleMailMessage();
    message.setFrom(from);
    message.setTo(to);
    message.setSubject(
        purpose == Purpose.VERIFY_EMAIL
            ? "HolaStay - Xác thực email"
            : "HolaStay - Đặt lại mật khẩu");
    message.setText(
        "Mã "
            + (purpose == Purpose.VERIFY_EMAIL ? "xác thực email" : "đặt lại mật khẩu")
            + " HolaStay của bạn là: "
            + code
            + "\nMã có hiệu lực 10 phút và chỉ dùng một lần. Nếu không yêu cầu, hãy bỏ qua email này.");
    try {
      sender.send(message);
    } catch (RuntimeException exception) {
      throw new ResponseStatusException(
          HttpStatus.SERVICE_UNAVAILABLE, "Email service is unavailable");
    }
  }
}
