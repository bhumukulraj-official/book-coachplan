import Link from "next/link";
import type { Actor } from "@/lib/session";
import { SignOut } from "./signout";

export function Shell({
  actor,
  active,
  children,
}: {
  actor: Actor;
  active: string;
  children: React.ReactNode;
}) {
  const nav =
    actor.role === "coach"
      ? [
          { label: "Overview", href: "/coach", icon: "◫" },
          { label: "Food library", href: "/coach/foods", icon: "◉" },
          { label: "Clients", href: "/coach/clients", icon: "♧" },
        ]
      : [{ label: "My week", href: "/client", icon: "◫" }];
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link
          href={actor.role === "coach" ? "/coach" : "/client"}
          className="brand"
        >
          <span className="brand-mark">✳</span>
          <span>
            coach<span className="brand-light">plan</span>
          </span>
        </Link>
        <p className="nav-label">WORKSPACE</p>
        <nav aria-label="Main navigation">
          {nav.map((item) => (
            <Link
              key={item.href}
              className={`nav-link ${active === item.label ? "selected" : ""}`}
              href={item.href}
            >
              <span aria-hidden="true">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-message">
            <span>✳</span>
            <strong>
              A little progress
              <br />
              adds up.
            </strong>
            <p>Small steps make a big difference.</p>
          </div>
          <div className="account">
            <span className="avatar">
              {actor.name.slice(0, 1).toUpperCase()}
            </span>
            <span>
              <strong>{actor.name}</strong>
              <small>
                {actor.role === "coach" ? "Coach account" : "Client account"}
              </small>
            </span>
          </div>
          <Link className="signout account-link" href="/change-password">
            ◌ <span>Change password</span>
          </Link>
          <SignOut />
        </div>
      </aside>
      <div className="main-area">
        <header className="topbar">
          <span>{active}</span>
          <span className="top-right">
            <span className="online-dot" />{" "}
            {actor.role === "coach" ? "Coach workspace" : "Your personal plan"}
          </span>
          <Link className="mobile-account" href="/change-password">
            Password
          </Link>
          <span className="mobile-signout">
            <SignOut />
          </span>
        </header>
        <div className="prototype-banner">
          Prototype preview · Synthetic data only. Do not enter real client
          information.
        </div>
        <main className="content">{children}</main>
      </div>
    </div>
  );
}
export function PageHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}
export function Message({ error, saved }: { error?: string; saved?: string }) {
  if (error)
    return (
      <div className="alert error" role="alert">
        {error === "stale"
          ? "This plan or item changed. Refresh and try again."
          : error === "referenced"
            ? "This food is used in a saved plan. Deactivate it instead to preserve plan history."
            : error === "conflict"
              ? "This request was already used for different details. Refresh and try again."
              : error === "notfound"
                ? "The requested client was not found."
                : error === "save"
                  ? "Unable to save. Check the details and try again."
                  : "Please check the fields and try again."}
      </div>
    );
  if (saved)
    return (
      <div className="alert success" role="status">
        Changes saved successfully.
      </div>
    );
  return null;
}
