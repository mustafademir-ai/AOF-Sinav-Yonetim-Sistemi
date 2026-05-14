import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-wrapper">
        <Header />
        <main className="content-area">
          <div className="container">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}