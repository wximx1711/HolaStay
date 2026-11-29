package vn.holastay.notification.email;

public interface EmailService {
  boolean available();

  void sendCode(String to, String code, Purpose purpose);

  enum Purpose {
    VERIFY_EMAIL,
    RESET_PASSWORD
  }
}
