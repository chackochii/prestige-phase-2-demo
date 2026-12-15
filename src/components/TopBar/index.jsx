// Top bar: menu toggle, theme, notifications and who you are working as. The
// chosen person's name goes on everything recorded in the history.

import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, Check, Menu, Moon, Sun } from "lucide-react";
import { PEOPLE } from "@/constants/reference";
import { useJobs } from "@/hooks/useJobs";
import { useTheme } from "@/hooks/useTheme";
import { initials } from "@/utils/text";

export default function TopBar({ onMenu }) {
  const navigate = useNavigate();
  const { notices, actor, setActor } = useJobs();
  const { isDark, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const unread = notices.filter((notice) => !notice.read).length;

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => {
      if (e.key === "Escape" || (e.type === "mousedown" && !menuRef.current?.contains(e.target))) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button type="button" className="icon-btn mobile-toggle" onClick={onMenu} aria-label="Open menu">
          <Menu size={18} />
        </button>
        <div className="topbar-brand">
          <span>Sydpro Electrical</span>
        </div>
      </div>
      <div className="top-actions">
        <button type="button" className="icon-btn" onClick={toggle} aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}>
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <button type="button" className="icon-btn bell" onClick={() => navigate("/notifications")} aria-label={`Notifications (${unread} unread)`}>
          <Bell size={18} />
          {unread ? <span className="bell-count">{unread}</span> : null}
        </button>
        <div className="menu" ref={menuRef}>
          <button type="button" className="who" onClick={() => setOpen((value) => !value)} aria-haspopup="menu" aria-expanded={open}>
            <span className="avatar">{initials(actor)}</span>
            <span>
              {actor}
              <small>{PEOPLE.find((person) => person.name === actor)?.role}</small>
            </span>
          </button>
          {open ? (
            <div className="menu-pop" role="menu">
              <div className="menu-meta">Work as</div>
              {PEOPLE.map((person) => (
                <button
                  key={person.name}
                  type="button"
                  role="menuitemradio"
                  aria-checked={person.name === actor}
                  onClick={() => {
                    setActor(person.name);
                    setOpen(false);
                  }}
                >
                  <span style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                    <span>
                      {person.name}
                      <small className="row-meta" style={{ display: "block" }}>{person.role}</small>
                    </span>
                    {person.name === actor ? <Check size={16} /> : null}
                  </span>
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
