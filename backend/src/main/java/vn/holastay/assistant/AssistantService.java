package vn.holastay.assistant;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import vn.holastay.room.RoomDtos.PublicRoom;
import vn.holastay.room.RoomService;

@Service
public class AssistantService {
  private static final Logger log = LoggerFactory.getLogger(AssistantService.class);

  public record Reply(String answer, List<PublicRoom> recommendations) {}

  private static final Pattern EMAIL =
      Pattern.compile("(?i)[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,}");
  private static final Pattern PHONE = Pattern.compile("(?<!\\d)(?:\\+?84|0)\\d{9,10}(?!\\d)");
  private static final Pattern BUDGET =
      Pattern.compile(
          "(?<!\\d)(\\d{1,2})(?:\\s*)(triệu|tr|million)",
          Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);
  private final RoomService rooms;
  private final ObjectMapper json;
  private final HttpClient http =
      HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build();
  private final boolean enabled;
  private final String provider;
  private final String baseUrl;
  private final String apiKey;
  private final String model;

  public AssistantService(
      RoomService rooms,
      ObjectMapper json,
      @Value("${AI_ENABLED:false}") boolean enabled,
      @Value("${AI_PROVIDER:}") String provider,
      @Value("${AI_BASE_URL:}") String baseUrl,
      @Value("${AI_API_KEY:}") String apiKey,
      @Value("${AI_MODEL:}") String model) {
    this.rooms = rooms;
    this.json = json;
    this.enabled = enabled;
    this.provider = provider;
    this.baseUrl = baseUrl;
    this.apiKey = apiKey;
    this.model = model;
  }

  public boolean available() {
    return enabled
        && ("openai_compatible".equals(provider) || "gemini".equals(provider))
        && !apiKey.isBlank()
        && model.matches("[a-zA-Z0-9._-]{1,80}")
        && validProviderUrl();
  }

  public Reply chat(String question) {
    if (!available())
      throw new ResponseStatusException(
          HttpStatus.SERVICE_UNAVAILABLE, "AI assistant is not configured");
    String clean = question.trim();
    if (clean.isEmpty() || clean.length() > 500)
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Question length is invalid");
    if (EMAIL.matcher(clean).find() || PHONE.matcher(clean).find()) {
      throw new ResponseStatusException(
          HttpStatus.BAD_REQUEST, "Remove personal contact details from the question");
    }
    // Only allowlisted topic words and a bounded budget are sent to the provider.
    String lower = clean.toLowerCase(Locale.ROOT);
    StringBuilder safe = new StringBuilder();
    for (String word :
        List.of(
            "tìm phòng",
            "phòng trọ",
            "ngân sách",
            "giá thuê",
            "chi phí",
            "tiền cọc",
            "xác minh",
            "đặt lịch",
            "xem phòng",
            "chuyển trọ",
            "dịch vụ",
            "tiện nghi",
            "hòa lạc",
            "thạch thất",
            "quốc oai",
            "sơn tây")) {
      if (lower.contains(word)) safe.append(word).append(' ');
    }
    Matcher budgetMatch = BUDGET.matcher(lower);
    if (budgetMatch.find()) safe.append("budget_million=").append(budgetMatch.group(1));
    if (safe.isEmpty()) safe.append("hướng dẫn sử dụng HolaStay");
    JsonNode classification = classify(safe.toString());
    String intent = classification.path("intent").asText("HELP");
    String area = classification.path("area").asText("");
    if (!safe.toString().contains(area.toLowerCase(Locale.ROOT)) || area.length() > 100) area = "";
    Long maxRent = null;
    if (budgetMatch.find(0)) maxRent = Long.parseLong(budgetMatch.group(1)) * 1_000_000L;
    if ("SEARCH".equals(intent)) {
      List<PublicRoom> matches =
          rooms
              .publicRooms(
                  0, 5, null, area.isBlank() ? null : area, null, maxRent, true, "price_asc")
              .getContent();
      return new Reply(
          matches.isEmpty()
              ? "Hiện không có phòng công khai phù hợp bộ lọc này. Hãy thử tăng ngân sách hoặc đổi khu vực."
              : "Đây là các phòng đang công khai và còn trống phù hợp. Giá chính xác nằm trong từng thẻ phòng; hãy xem chi tiết trước khi đặt lịch.",
          matches);
    }
    return new Reply(
        switch (intent) {
          case "COST" ->
              "Mở chi tiết phòng để xem giá thuê, cọc và từng loại phí. Nhập số điện, nước dự kiến vào công cụ tính chi phí; máy chủ sẽ trả tổng tạm tính.";
          case "VERIFY" ->
              "Nhãn Đã xác minh chỉ xuất hiện sau khi Admin kiểm tra thực tế và duyệt hồ sơ. Tin đã duyệt không tự động được xác minh.";
          case "VIEWING" ->
              "Mở chi tiết phòng còn trống, chọn thời gian tương lai và gửi yêu cầu xem. Chủ trọ sẽ xác nhận hoặc từ chối lịch.";
          case "MOVING" ->
              "Trang Chuyển trọ hiển thị gói dịch vụ đang mở. Bạn có thể gửi đơn và tra cứu bằng mã đơn cùng email đã dùng.";
          default ->
              "Bạn có thể tìm phòng theo khu vực và ngân sách, xem chi tiết phí, đặt lịch xem hoặc dùng dịch vụ chuyển trọ. Hãy cho biết nhu cầu cụ thể của bạn.";
        },
        List.of());
  }

  private JsonNode classify(String safeQuestion) {
    try {
      String instruction =
          "Classify this HolaStay topic. Reply ONLY JSON: {\"intent\":\"SEARCH|COST|VERIFY|VIEWING|MOVING|HELP\",\"area\":\"\"}. Area must be copied from input or empty. No other text.";
      String body =
          "gemini".equals(provider)
              ? json.writeValueAsString(
                  Map.of(
                      "systemInstruction", Map.of("parts", List.of(Map.of("text", instruction))),
                      "contents",
                          List.of(
                              Map.of(
                                  "role", "user", "parts", List.of(Map.of("text", safeQuestion)))),
                      "generationConfig",
                          Map.of(
                              "temperature",
                              0,
                              "maxOutputTokens",
                              512,
                              "thinkingConfig",
                              Map.of("thinkingLevel", "minimal"),
                              "responseMimeType",
                              "application/json")))
              : json.writeValueAsString(
                  Map.of(
                      "model",
                      model,
                      "temperature",
                      0,
                      "max_tokens",
                      100,
                      "messages",
                      List.of(
                          Map.of("role", "system", "content", instruction),
                          Map.of("role", "user", "content", safeQuestion))));
      URI endpoint =
          "gemini".equals(provider)
              ? URI.create(baseUrl + "/models/" + model + ":generateContent")
              : URI.create(baseUrl);
      HttpRequest.Builder requestBuilder =
          HttpRequest.newBuilder(endpoint)
              .timeout(Duration.ofSeconds(10))
              .header("Content-Type", "application/json")
              .POST(HttpRequest.BodyPublishers.ofString(body));
      if ("gemini".equals(provider)) requestBuilder.header("x-goog-api-key", apiKey);
      else requestBuilder.header("Authorization", "Bearer " + apiKey);
      HttpRequest request = requestBuilder.build();
      HttpResponse<String> response = http.send(request, HttpResponse.BodyHandlers.ofString());
      if (response.statusCode() != 200 || response.body().length() > 20_000) {
        log.warn("AI provider returned HTTP {}", response.statusCode());
        throw new IllegalStateException();
      }
      JsonNode result = json.readTree(response.body());
      String content =
          "gemini".equals(provider)
              ? result
                  .path("candidates")
                  .path(0)
                  .path("content")
                  .path("parts")
                  .path(0)
                  .path("text")
                  .asText()
              : result.path("choices").path(0).path("message").path("content").asText();
      if (content.length() > 500) throw new IllegalStateException();
      return json.readTree(content);
    } catch (Exception exception) {
      log.warn("AI provider request failed: {}", exception.getClass().getSimpleName());
      throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "AI provider is unavailable");
    }
  }

  private boolean validProviderUrl() {
    try {
      URI uri = URI.create(baseUrl);
      return uri.getUserInfo() == null
          && uri.getHost() != null
          && (!"gemini".equals(provider) || !uri.getPath().contains("/models/"))
          && ("https".equals(uri.getScheme())
              || ("http".equals(uri.getScheme())
                  && ("localhost".equals(uri.getHost()) || "127.0.0.1".equals(uri.getHost()))));
    } catch (Exception exception) {
      return false;
    }
  }
}
