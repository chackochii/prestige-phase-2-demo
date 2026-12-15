import { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import SidebarNav from "@/components/SidebarNav";
import Toasts from "@/components/Toasts";
import TopBar from "@/components/TopBar";
import { STAGES } from "@/constants/stages";
import JobsProvider from "@/hooks/JobsProvider";
import JobPage from "@/pages/JobPage";
import JobsBoardPage from "@/pages/JobsBoardPage";
import NotificationsPage from "@/pages/NotificationsPage";
import StagePage from "@/pages/StagePage";

function Shell() {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="app-shell">
      <SidebarNav open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className={`sidebar-backdrop ${menuOpen ? "open" : ""}`.trim()} onClick={() => setMenuOpen(false)} aria-hidden="true" />
      <div className="main">
        <TopBar onMenu={() => setMenuOpen(true)} />
        <main className="content">
          <div className="route-fade" key={pathname}>
            <Routes>
              <Route path="/" element={<JobsBoardPage />} />
              {STAGES.map((stage) => (
                <Route key={stage.key} path={stage.path} element={<StagePage key={stage.key} stage={stage} />} />
              ))}
              <Route path="/jobs/:id" element={<JobPage />} />
              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </main>
      </div>
      <Toasts />
    </div>
  );
}

export default function App() {
  return (
    <JobsProvider>
      <BrowserRouter>
        <Shell />
      </BrowserRouter>
    </JobsProvider>
  );
}
