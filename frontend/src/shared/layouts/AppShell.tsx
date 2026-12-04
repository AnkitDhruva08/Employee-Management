import React, { useEffect } from "react";
import Header from "./Header";
import Sidebar from "./Sidebar";

interface AppShellProps {
  /** Text shown in the top bar (page name). */
  title: React.ReactNode;
  children: React.ReactNode;
  /** Override the content padding, e.g. "p-0" for full-bleed pages. */
  contentClassName?: string;
  /** Optional: pass already-fetched sidebar links to skip a request. */
  quickLinks?: unknown;
}

/**
 * The ONE authenticated page frame: ink sidebar + top bar + scrollable content.
 * Every signed-in page renders inside this. Don't compose Sidebar/Header by hand.
 */
const AppShell: React.FC<AppShellProps> = ({ title, children, contentClassName = "p-6 md:p-8", quickLinks }) => {
  useEffect(() => {
    if (!localStorage.getItem("token")) window.location.assign("/login");
  }, []);

  return (
    <div className="flex h-screen overflow-hidden bg-ink-50">
      <Sidebar quickLinks={quickLinks} />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Header title={title} />
        <main className={`relative flex-1 overflow-y-auto ${contentClassName}`}>
          <div className="mx-auto w-full max-w-[1600px] animate-fade-in-up">{children}</div>
        </main>
      </div>
    </div>
  );
};

export default AppShell;
