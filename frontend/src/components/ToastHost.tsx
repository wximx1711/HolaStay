import { useEffect, useState } from "react";
import {
  CheckCircle2,
  CircleAlert,
  Info,
  LoaderCircle,
  TriangleAlert,
  X,
} from "lucide-react";
import {
  toast,
  toastEventName,
  type ToastEvent,
  type ToastKind,
} from "./toast";

type ToastItem = { id: string; kind: ToastKind; text: string };

const icon = {
  success: CheckCircle2,
  error: CircleAlert,
  warning: TriangleAlert,
  info: Info,
  loading: LoaderCircle,
};

export function ToastHost() {
  const [items, setItems] = useState<ToastItem[]>([]);
  useEffect(() => {
    const handle = (event: Event) => {
      const item = (event as CustomEvent<ToastEvent>).detail;
      if (item.kind === "dismiss") {
        setItems((current) =>
          current.filter((existing) => existing.id !== item.id),
        );
        return;
      }
      setItems((current) => {
        if (
          current.some(
            (existing) =>
              existing.kind === item.kind && existing.text === item.text,
          )
        )
          return current;
        return [...current.slice(-2), item as ToastItem];
      });
      if (item.kind !== "loading")
        window.setTimeout(() => toast.dismiss(item.id), 5000);
    };
    window.addEventListener(toastEventName, handle);
    return () => window.removeEventListener(toastEventName, handle);
  }, []);
  return (
    <div
      aria-label="Thông báo"
      className="pointer-events-none fixed right-4 bottom-20 z-[70] flex w-[min(360px,calc(100vw-2rem))] flex-col gap-2"
    >
      {items.map((item) => {
        const Icon = icon[item.kind];
        return (
          <div
            key={item.id}
            role={item.kind === "error" ? "alert" : "status"}
            className="flex items-start gap-3 rounded-xl border border-orange-200 bg-white p-3 text-sm shadow-xl"
          >
            <Icon
              size={19}
              className={`mt-0.5 shrink-0 ${item.kind === "error" ? "text-red-700" : "text-terracotta"} ${item.kind === "loading" ? "animate-spin" : ""}`}
            />
            <p className="min-w-0 flex-1 leading-5">{item.text}</p>
            <button
              type="button"
              onClick={() => toast.dismiss(item.id)}
              aria-label="Đóng thông báo"
              className="pointer-events-auto rounded p-1 hover:bg-orange-50"
            >
              <X size={16} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
