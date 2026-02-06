import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
 
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <main className="w-full">
        <div className="p-4 flex items-center gap-4 border-b">
            <SidebarTrigger />
            <h1 className="text-xl font-semibold">Dashboard</h1>
        </div>
        <div className="p-4">
            {children}
        </div>
      </main>
    </SidebarProvider>
  )
}
