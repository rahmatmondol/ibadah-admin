"use client"

import {
  Calendar,
  Home,
  Inbox,
  Search,
  Settings,
  User,
  LogOut,
  Crown,
  LayoutDashboard,
  Users,
  FileText,
  CreditCard,
  BarChart3,
  Video,
  BookOpen,
  Building2
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  SidebarHeader,
} from "@/components/ui/sidebar"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { usePathname } from "next/navigation"

// Menu items.
const items = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Users",
    url: "/dashboard/users",
    icon: Users,
  },
  {
    title: "Plans",
    url: "/dashboard/subscriptions/plans",
    icon: CreditCard,
  },
  {
    title: "Subscriptions",
    url: "/dashboard/subscriptions/list",
    icon: Crown,
  },
  {
    title: "Transactions",
    url: "/dashboard/subscriptions/transactions",
    icon: BarChart3,
  },
  {
    title: "Amols",
    url: "/dashboard/amols",
    icon: FileText,
  },
  {
    title: "Categories",
    url: "/dashboard/categories",
    icon: LayoutDashboard,
  },
  {
    title: "Subcategories",
    url: "/dashboard/subcategories",
    icon: LayoutDashboard,
  },
  {
    title: "Quran",
    url: "/dashboard/quran",
    icon: FileText,
  }, {
    title: "YWTL",
    url: "/dashboard/ywtl",
    icon: Video,
  },
  {
    title: "LMS",
    url: "/dashboard/lms",
    icon: BookOpen,
  },
  {
    title: "Masjids",
    url: "/dashboard/masjids",
    icon: Building2,
  },
]

export function AppSidebar() {
  const pathname = usePathname()

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-2 px-2 py-2">
          <div className="bg-primary p-1 rounded-md">
            <Crown className="h-6 w-6 text-primary-foreground" />
          </div>
          <span className="font-bold text-lg">Ibadah Admin</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Application</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={item.url === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(item.url)}
                  >
                    <a href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              <a href="/login" className="text-red-500 hover:text-red-600">
                <LogOut />
                <span>Sign out</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <div className="p-2 flex items-center gap-3 mt-auto">
          <Avatar>
            <AvatarImage src="https://github.com/shadcn.png" />
            <AvatarFallback>AD</AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="text-sm font-medium">Admin User</span>
            <span className="text-xs text-muted-foreground">admin@ibadah.com</span>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
