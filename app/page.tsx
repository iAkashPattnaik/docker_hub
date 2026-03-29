import { CenterPanel } from "@/components/CenterPanel";
import { LeftPanel } from "@/components/LeftPanel";
import { Navbar } from "@/components/Navbar";
import { RightPanel } from "@/components/RightPanel";
import { AppProvider } from "@/lib/context";

// Use AppProvider globally inside page instead of layout, just to keep changes local
export default function Home() {
  return (
    <AppProvider>
      <div className="h-screen w-full flex flex-col overflow-hidden bg-background text-foreground font-sans">
        <Navbar />
        <main className="flex-1 flex flex-row overflow-hidden max-w-full">
          {/* Main 3 columns layout */}
          <LeftPanel />
          <CenterPanel />
          <RightPanel />
        </main>
      </div>
    </AppProvider>
  );
}
