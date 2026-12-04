import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { CBBubblesTopRight, CBBubblesMidLeft, CBBubblesBottomLeft } from '../ui/CBIllustrations';

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-warm-ivory">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex flex-col flex-1 min-w-0 overflow-hidden relative">
        {/* Layered background illustrations */}
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
          <CBBubblesTopRight />
          <CBBubblesMidLeft />
          <CBBubblesBottomLeft />
        </div>

        <Topbar onMenuClick={() => setSidebarOpen(true)} />

        <main className="relative z-10 flex-1 overflow-y-auto p-6 lg:p-8">
          <div className="max-w-7xl w-full mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
