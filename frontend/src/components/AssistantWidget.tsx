import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Bot, Minimize2, Send, X } from "lucide-react";
import { api, type AssistantReply } from "../services/api";
import { message, money } from "../utils/format";

type ChatMessage = {
  id: string;
  question: string;
  reply?: AssistantReply;
  error?: string;
};
const suggestions = [
  "Tìm phòng ở Hòa Lạc dưới 3 triệu",
  "Cách tính chi phí thuê",
  "Xác minh phòng nghĩa là gì?",
  "Cách đặt lịch xem phòng",
];

export function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [available, setAvailable] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    api
      .assistantStatus()
      .then((status) => setAvailable(status.available))
      .catch(() => setAvailable(false));
  }, []);
  const ask = async (text: string) => {
    if (!available || busy || !text.trim()) return;
    const id = crypto.randomUUID();
    const clean = text.trim();
    setMessages((items) => [...items, { id, question: clean }]);
    setQuestion("");
    setBusy(true);
    try {
      const reply = await api.assistantChat(clean);
      setMessages((items) =>
        items.map((item) => (item.id === id ? { ...item, reply } : item)),
      );
    } catch (err) {
      setMessages((items) =>
        items.map((item) =>
          item.id === id ? { ...item, error: message(err) } : item,
        ),
      );
    } finally {
      setBusy(false);
    }
  };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void ask(question);
  };
  return (
    <div className="assistant-host fixed bottom-4 right-4 z-50 max-w-[calc(100vw-2rem)]">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex h-12 w-12 items-center justify-center gap-2 rounded-full bg-terracotta font-bold text-white shadow-lg sm:h-auto sm:w-auto sm:px-5 sm:py-3"
          aria-label="Mở trợ lý HolaStay AI"
        >
          <Bot size={20} />{" "}
          <span className="hidden sm:inline">Hỏi HolaStay</span>
        </button>
      ) : (
        <section
          aria-label="Trợ lý HolaStay AI"
          className="flex max-h-[min(680px,calc(100dvh-2rem))] w-[380px] max-w-full flex-col overflow-hidden rounded-2xl border border-orange-200 bg-white shadow-2xl"
        >
          <div className="flex items-center justify-between bg-terracotta px-4 py-3 text-white">
            <div>
              <strong className="flex items-center gap-2">
                <Bot size={20} /> HolaStay AI
              </strong>
              <p className="text-xs opacity-90">Gợi ý từ phòng công khai</p>
            </div>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => setMinimized((value) => !value)}
                aria-label={minimized ? "Mở rộng chat" : "Thu nhỏ chat"}
                className="rounded p-1 hover:bg-white/20"
              >
                <Minimize2 size={18} />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Đóng chat"
                className="rounded p-1 hover:bg-white/20"
              >
                <X size={18} />
              </button>
            </div>
          </div>
          {!minimized && (
            <>
              <div
                className="min-h-36 flex-1 space-y-4 overflow-y-auto p-4 text-sm"
                aria-live="polite"
              >
                {!available && (
                  <p
                    role="status"
                    className="rounded-lg bg-orange-50 p-3 text-espresso-muted"
                  >
                    Trợ lý AI chưa được cấu hình. Bạn vẫn có thể tìm phòng và
                    xem chi phí trực tiếp trên website.
                  </p>
                )}
                {available && messages.length === 0 && (
                  <div>
                    <p className="font-semibold">Bạn muốn tìm hiểu gì?</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {suggestions.map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => void ask(item)}
                          className="rounded-full border border-orange-200 px-3 py-1.5 text-left text-terracotta"
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {messages.map((item) => (
                  <div key={item.id} className="space-y-2">
                    <p className="ml-8 rounded-xl bg-orange-50 p-3">
                      {item.question}
                    </p>
                    {item.reply && (
                      <div className="mr-8 rounded-xl bg-olive-bg p-3">
                        <p>{item.reply.answer}</p>
                        {item.reply.recommendations.map((room) => (
                          <Link
                            key={room.id}
                            to={`/rooms/${room.id}`}
                            onClick={() => setOpen(false)}
                            className="mt-2 block rounded-lg border border-olive/20 bg-white p-2 font-semibold text-terracotta underline"
                          >
                            {room.title} · {money(room.rentVnd)}/tháng
                          </Link>
                        ))}
                      </div>
                    )}
                    {item.error && (
                      <div
                        className="mr-8 rounded-xl bg-red-50 p-3 text-red-700"
                        role="alert"
                      >
                        {item.error}
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void ask(item.question)}
                          className="ml-2 font-bold underline"
                        >
                          Thử lại
                        </button>
                      </div>
                    )}
                    {!item.reply && !item.error && (
                      <p role="status" className="text-espresso-muted">
                        Đang trả lời...
                      </p>
                    )}
                  </div>
                ))}
              </div>
              <div className="border-t border-orange-100 p-3">
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setMessages([])}
                    className="mb-2 text-xs font-semibold text-terracotta underline"
                  >
                    Cuộc trò chuyện mới
                  </button>
                )}
                <form onSubmit={submit} className="flex gap-2">
                  <input
                    value={question}
                    onChange={(event) => setQuestion(event.target.value)}
                    disabled={!available || busy}
                    maxLength={500}
                    aria-label="Câu hỏi cho trợ lý"
                    placeholder={
                      available
                        ? "Hỏi về phòng, giá, đặt lịch..."
                        : "AI chưa khả dụng"
                    }
                    className="min-w-0 flex-1 rounded-lg border border-orange-200 px-3 py-2 text-sm"
                  />
                  <button
                    disabled={!available || busy || !question.trim()}
                    aria-label="Gửi câu hỏi"
                    className="rounded-lg bg-terracotta px-3 text-white disabled:opacity-50"
                  >
                    <Send size={17} />
                  </button>
                </form>
              </div>
            </>
          )}
        </section>
      )}
    </div>
  );
}
