export type ToastKind = "success" | "error" | "warning" | "info" | "loading";
export type ToastEvent = {
  id: string;
  kind: ToastKind | "dismiss";
  text: string;
};
export const toastEventName = "holastay:toast";

function emit(
  kind: ToastKind | "dismiss",
  text = "",
  id: string = crypto.randomUUID(),
) {
  window.dispatchEvent(
    new CustomEvent<ToastEvent>(toastEventName, { detail: { id, kind, text } }),
  );
  return id;
}

export const toast = {
  success: (text: string) => emit("success", text),
  error: (text: string) => emit("error", text),
  warning: (text: string) => emit("warning", text),
  info: (text: string) => emit("info", text),
  loading: (text: string) => emit("loading", text),
  dismiss: (id: string) => emit("dismiss", "", id),
};
