
import { Link, useLocation } from 'react-router-dom';
import {
  Calendar,
  LayoutDashboard,
  Users,
  UserPlus,
  UserCog,
  Dumbbell,
  User,
} from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
} from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';

const menuItems = [
  {
    title: "Tableau de bord",
    icon: LayoutDashboard,
    path: "/",
  },
  {
    title: "Calendrier",
    icon: Calendar,
    path: "/calendrier",
  },
  {
    title: "Gestion Prospects",
    icon: UserPlus,
    path: "/prospects",
  },
  {
    title: "Gestion Utilisateurs",
    icon: Users,
    children: [
      {
        title: "Employés",
        icon: UserCog,
        path: "/utilisateurs/employes",
      },
      {
        title: "Adhérents",
        icon: User,
        path: "/utilisateurs/adherents",
      },
      {
        title: "Coachs",
        icon: Dumbbell,
        path: "/utilisateurs/coachs",
      },
    ],
  },
];

const AppSidebar = () => {
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;

  return (
    <Sidebar>
      <SidebarHeader className="flex items-center gap-2 px-3.5 py-3">
        <div className="flex items-center gap-2">
          <Dumbbell className="h-6 w-6 text-white" />
          <span className="text-xl font-bold text-white">Sport CRM</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <nav className="flex flex-col gap-1 px-2">
          {menuItems.map((item) => (
            <div key={item.title} className="py-1">
              {item.children ? (
                <div>
                  <div className="sport-sidebar-item mb-1">
                    <item.icon className="h-5 w-5" />
                    <span>{item.title}</span>
                  </div>
                  <div className="ml-4 flex flex-col gap-1">
                    {item.children.map((child) => (
                      <Link 
                        key={child.path} 
                        to={child.path} 
                        className={cn(
                          "sport-sidebar-item",
                          isActive(child.path) && "sport-sidebar-item-active"
                        )}
                      >
                        <child.icon className="h-4 w-4" />
                        <span>{child.title}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              ) : (
                <Link 
                  to={item.path} 
                  className={cn(
                    "sport-sidebar-item",
                    isActive(item.path) && "sport-sidebar-item-active"
                  )}
                >
                  <item.icon className="h-5 w-5" />
                  <span>{item.title}</span>
                </Link>
              )}
            </div>
          ))}
        </nav>
      </SidebarContent>
      <SidebarFooter className="p-3">
        <div className="text-xs text-white opacity-80 text-center">
          Sport CRM v1.0 © 2026
        </div>
      </SidebarFooter>
    </Sidebar>
  );
};

export default AppSidebar;
