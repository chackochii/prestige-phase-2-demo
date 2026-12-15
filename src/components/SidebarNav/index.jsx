// Sidebar: brand and navigation, styled as in prestige-fe.

import { NavLink } from "react-router-dom";
import { Bell, Briefcase, HardHat, MessageSquareHeart, ShieldCheck, ShoppingCart, Wallet, Wrench, X } from "lucide-react";

const ITEMS = [
  { path: "/", label: "Jobs Board", icon: Briefcase },
  { path: "/procurement", label: "Procurement", icon: ShoppingCart },
  { path: "/construction", label: "Construction", icon: HardHat },
  { path: "/invoicing", label: "Invoicing", icon: Wallet },
  { path: "/warranty", label: "Warranty", icon: ShieldCheck },
  { path: "/referrals", label: "Referrals", icon: MessageSquareHeart },
  { path: "/dlp", label: "DLP / O&M", icon: Wrench },
  { path: "/notifications", label: "Notifications", icon: Bell },
];

export default function SidebarNav({ open, onClose }) {
  return (
    <aside className={`sidebar ${open ? "open" : ""}`.trim()}>
      <button type="button" className="icon-btn sidebar-close" onClick={onClose} aria-label="Close menu">
        <X size={18} />
      </button>
      <div className="brand">
        <img src="/brand/sydpro-logo.png" alt="Sydpro Electrical" className="unit-logo-tile" style={{ width: "100%" }} />
      </div>
      <nav className="nav" onClick={onClose}>
        {ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink key={item.path} to={item.path} end={item.path === "/"} className={({ isActive }) => (isActive ? "active" : "")}>
              <Icon size={17} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>
      <div className="sidebar-foot">Demo data. Refreshing the page resets it.</div>
    </aside>
  );
}
