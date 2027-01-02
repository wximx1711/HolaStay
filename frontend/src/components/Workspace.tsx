import {
  ArrowUpRight,
  Building2,
  CalendarDays,
  ClipboardList,
  DoorOpen,
  FileClock,
  Flag,
  HousePlus,
  MapPinned,
  MessagesSquare,
  Plus,
  ShieldCheck,
  Truck,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";

const icons: Record<string, LucideIcon> = {
  "#pending-listings": ClipboardList,
  "#verification-queue": ShieldCheck,
  "#review-queue": MessagesSquare,
  "#report-queue": Flag,
  "#moving-management": Truck,
  "#account-management": UsersRound,
  "#inventory": Building2,
  "#references": MapPinned,
  "#audit-log": FileClock,
  "#my-rooms": DoorOpen,
  "#create-property": Building2,
  "#create-room": HousePlus,
  "#viewing-requests": CalendarDays,
  "/rooms": Building2,
};
type Item = [string, string, number?, (() => void)?];
type Props = {
  admin?: boolean;
  active: string;
  select: (id: string) => void;
  items: Item[];
  stats: Item[];
  children: ReactNode;
  action?: Item;
};
export function Workspace({
  admin,
  active,
  select,
  items,
  stats,
  children,
  action,
}: Props) {
  const change = (href: string) => {
    if (!href.startsWith("#")) return;
    select(href);
    requestAnimationFrame(() =>
      document.getElementById("work-panel")?.scrollIntoView({ block: "start" }),
    );
  };
  return (
    <div className={"workspace " + (admin ? "operations" : "owner")}>
      <aside>
        <div className="work-identity">
          {admin ? <ShieldCheck /> : <Building2 />}
          <span>{admin ? "Quản trị viên" : "Chủ trọ"}</span>
        </div>
        <nav aria-label={admin ? "Mục quản trị" : "Mục quản lý nhà trọ"}>
          {items.map(([href, title, count]) => {
            const Icon = icons[href];
            return (
              <a
                key={href}
                href={href}
                aria-current={active === href ? "page" : undefined}
                onClick={() => change(href)}
              >
                <Icon size={18} />
                {title}
                {count != null && <small>{count}</small>}
              </a>
            );
          })}
        </nav>
      </aside>
      <div className="work-main">
        <div className="work-heading">
          <div>
            <p>HolaStay / {admin ? "Điều hành" : "Cho thuê"}</p>
            <h1>{admin ? "Quản trị HolaStay" : "Quản lý nhà trọ"}</h1>
          </div>
          {action && (
            <a href={action[0]} onClick={() => change(action[0])}>
              <Plus size={18} />
              {action[1]}
            </a>
          )}
        </div>
        <section className="work-stats" aria-label="Tổng quan hệ thống">
          {stats.map(([href, title, count, onActivate]) => {
            const Icon = icons[href];
            return (
              <a
                key={title}
                href={href}
                onClick={() => {
                  onActivate?.();
                  change(href);
                }}
              >
                <Icon size={20} />
                <strong>{count ?? "—"}</strong>
                <span>{title}</span>
                <ArrowUpRight size={16} />
              </a>
            );
          })}
        </section>
        <div id="work-panel">
          <div className="work-crumb">
            <span />
            {items.find(([href]) => href === active)?.[1]}
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
