import { useState, useEffect } from "react";
import { request, type Role } from "../services/api";
import { referencePath, type RefListing } from "../services/catalog";
import { message } from "../utils/format";
import { ErrorBox } from "../components/common";
import { ListingDetail } from "../components/ListingDetail";
export function ReferenceDetail({ id, role }: { id: string; role?: Role }) {
  const [room, setRoom] = useState<RefListing>();
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    request<RefListing>(referencePath + "/" + encodeURIComponent(id), {
      signal: controller.signal,
    })
      .then(setRoom)
      .catch((e) => {
        if (!controller.signal.aborted) setError(message(e));
      });
    return () => controller.abort();
  }, [id]);
  if (error)
    return <ErrorBox text={error} onRetry={() => window.location.reload()} />;
  if (!room)
    return (
      <p role="status" className="p-8">
        Đang tải thông tin phòng…
      </p>
    );
  return <ListingDetail room={room} role={role} />;
}
