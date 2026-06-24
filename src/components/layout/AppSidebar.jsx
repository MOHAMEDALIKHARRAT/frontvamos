import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  UserCog,
  Dumbbell,
  User,
  UserPlus,
  ChevronRight,
  ChevronLeft,
  CreditCard,
  Home,
  BookOpen,
  School,
  ReceiptText,
  LogOut,
  MessageSquare,
  ShoppingCart,
  PanelLeftClose,
  PanelLeftOpen,
  Bell,
  Send,
  FileText,
} from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarTrigger,
  SidebarRail,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
  useSidebar,
} from '@/components/ui/sidebar';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import logoVamos from '../../assets/logo.png';
import { cn } from '@/lib/utils';

const GOLD = '#D4AF37';
const GOLD_LIGHT = '#F0D060';
const GOLD_DIM = 'rgba(212,175,55,0.18)';
const GOLD_BORDER = 'rgba(212,175,55,0.25)';

const AppSidebar = () => {
  const { state } = useSidebar();
  const isCollapsed = state === 'collapsed';
  const location = useLocation();
  const userRole = localStorage.getItem('userRole')?.toLowerCase() || 'user';
  const isAutorised =
    localStorage.getItem('userRole') === 'admin' ||
    localStorage.getItem('userRole') === 'recepcioniste';

  const [unreadCount, setUnreadCount] = useState(0);

  const fetchUnreadCount = async () => {
    try {
      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${API_BASE_URL}/abnmts/near_expiry/expiry`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          const readIds = JSON.parse(localStorage.getItem('read_notifications') || '[]');
          const unread = data.data.filter(abonnement => !readIds.includes(`abonnement-${abonnement.id}`));
          setUnreadCount(unread.length);
        }
      }
    } catch (error) {
      console.error('Erreur sidebar count:', error);
    }
  };

  useEffect(() => {
    if (isAutorised) {
      fetchUnreadCount();
    }

    const handleSync = () => {
      fetchUnreadCount();
    };

    window.addEventListener('notifications-updated', handleSync);
    return () => window.removeEventListener('notifications-updated', handleSync);
  }, [isAutorised]);

  const menuSections = [
    {
      label: 'Principal',
      items: [
        { title: 'Tableau de Bord', icon: Home, path: '/principal' },
        { title: 'Abonnement', icon: CreditCard, path: '/Abonnements' },
        { title: 'Pack', icon: LayoutDashboard, path: '/pack' },
      ],
    },
    ...(userRole !== 'coach'
      ? [{
          label: 'Gestion',
          items: [
            {
              title: 'Utilisateurs',
              icon: Users,
              children: [
                { title: 'Adhérents', icon: User, path: '/utilisateurs/adherents' },
                { title: 'Coachs', icon: Dumbbell, path: '/utilisateurs/coachs' },
                ...(userRole !== 'recepcioniste'
                  ? [{ title: 'Employés', icon: UserCog, path: '/utilisateurs/employees' }]
                  : []),
                // ✅ Lien vers la page Prospects
                { title: 'Prospects', icon: UserPlus, path: '/prospects' }
              ],
            },
            { title: 'Journal', icon: BookOpen, path: '/Journalier' },
            { title: 'Dépenses', icon: ReceiptText, path: '/depenses' },
            { title: 'Recettes / École', icon: School, path: '/RecettesParEcole' },
          ],
        }]
      : []),
    {
      label: 'Autres',
      items: [
        { title: 'Boutique', icon: ShoppingCart, path: 'https://vamos.app-21c.com/#/login', external: true },
        ...(userRole === 'admin'
          ? [{
              title: 'SMS',
              icon: MessageSquare,
              children: [
                { title: 'Journal', icon: FileText, path: '/sms-logs' },
                { title: 'Envoyer par groupe', icon: Send, path: '/sms-groupe' },
              ],
            }]
          : []),
        ...((userRole === 'admin' || userRole === 'recepcioniste') ? [{ title: 'Notification', icon: Bell, path: '/notifications' }] : []),
      ],
    },
  ];

  const isActive = (path) => location.pathname === path;
  const isGroupActive = (item) => item.children?.some((c) => isActive(c.path));

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = '/login';
  };

  if (!isAutorised) return null;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');

        [data-sidebar="sidebar"] {
          background: linear-gradient(180deg, #0a0a0a 0%, #111111 60%, #0d0d0d 100%) !important;
          font-family: 'Inter', sans-serif;
          border-right: 1px solid rgba(212,175,55,0.12) !important;
        }

        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }

        .sidebar-menu-btn {
          border-radius: 8px !important;
          font-weight: 500 !important;
          font-size: 0.82rem !important;
          letter-spacing: 0.01em !important;
          transition: all 0.18s ease !important;
          color: rgba(255,255,255,0.55) !important;
          padding: 0 10px !important;
        }
        .sidebar-menu-btn:hover {
          background: rgba(212,175,55,0.08) !important;
          color: rgba(255,255,255,0.9) !important;
        }
        .sidebar-menu-btn.active-item {
          background: linear-gradient(90deg, rgba(212,175,55,0.2) 0%, rgba(212,175,55,0.08) 100%) !important;
          color: #D4AF37 !important;
          font-weight: 600 !important;
          border-left: 2px solid #D4AF37 !important;
          border-radius: 0 8px 8px 0 !important;
        }
        .sidebar-menu-btn.group-active {
          color: rgba(255,255,255,0.85) !important;
          background: rgba(255,255,255,0.04) !important;
        }
        .sidebar-sub-btn {
          font-size: 0.78rem !important;
          font-weight: 400 !important;
          border-radius: 6px !important;
          color: rgba(255,255,255,0.45) !important;
          transition: all 0.15s ease !important;
        }
        .sidebar-sub-btn:hover {
          color: rgba(255,255,255,0.85) !important;
          background: rgba(212,175,55,0.06) !important;
        }
        .sidebar-sub-btn.active-child {
          color: #D4AF37 !important;
          font-weight: 600 !important;
          background: rgba(212,175,55,0.1) !important;
        }
        .section-label {
          font-size: 0.62rem;
          font-weight: 700;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: rgba(212,175,55,0.4);
          padding: 8px 12px 4px;
        }
        .group\\/collapsible[data-state=open] .chevron-icon {
          transform: rotate(90deg);
        }
        .chevron-icon {
          transition: transform 0.2s ease;
        }
      `}</style>

      <Sidebar collapsible="icon">
        {/* ───── HEADER ───── */}
        <SidebarHeader
          style={{
            background: 'linear-gradient(180deg, #0a0a0a 0%, #111111 100%)',
            borderBottom: `1px solid ${GOLD_BORDER}`,
            padding: isCollapsed ? '12px 8px' : '20px 16px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 0,
            position: 'relative',
            transition: 'padding 0.2s ease',
          }}
        >
          {/* Toggle button */}
          <SidebarTrigger
            style={{
              position: 'absolute',
              right: isCollapsed ? '50%' : -13,
              top: isCollapsed ? 8 : 24,
              transform: isCollapsed ? 'translateX(50%)' : 'none',
              width: 26,
              height: 26,
              borderRadius: '50%',
              background: '#0a0a0a',
              border: `1.5px solid ${GOLD_BORDER}`,
              color: GOLD,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 50,
              cursor: 'pointer',
              boxShadow: `0 0 10px rgba(212,175,55,0.15)`,
              transition: 'all 0.2s ease',
            }}
          >
            {isCollapsed
              ? <PanelLeftOpen style={{ width: 13, height: 13 }} />
              : <PanelLeftClose style={{ width: 13, height: 13 }} />}
          </SidebarTrigger>

          {/* Logo */}
          <div
            style={{
              width: isCollapsed ? 36 : 90,
              height: isCollapsed ? 36 : 90,
              borderRadius: isCollapsed ? '10px' : '16px',
              overflow: 'hidden',
              border: `1.5px solid ${GOLD_BORDER}`,
              boxShadow: `0 0 20px rgba(212,175,55,0.12), inset 0 0 10px rgba(212,175,55,0.05)`,
              background: '#000',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.3s ease',
              marginBottom: isCollapsed ? 0 : 12,
              flexShrink: 0,
            }}
          >
            <img
              src={logoVamos}
              alt="Vamos Sport"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>

          {/* Brand text */}
          {!isCollapsed && (
            <div style={{ textAlign: 'center' }}>
              <div
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 900,
                  fontSize: '1rem',
                  letterSpacing: '0.08em',
                  color: '#fff',
                  lineHeight: 1.1,
                }}
              >
                VAMOS <span style={{ color: GOLD }}>SPORT</span>
              </div>
              <div
                style={{
                  marginTop: 4,
                  fontSize: '0.6rem',
                  fontWeight: 600,
                  letterSpacing: '0.18em',
                  textTransform: 'uppercase',
                  color: 'rgba(212,175,55,0.5)',
                }}
              >
                ✦ Elite Performance Club ✦
              </div>
            </div>
          )}
        </SidebarHeader>

        {/* ───── CONTENT ───── */}
        <SidebarContent
          className="scrollbar-hide"
          style={{ padding: '8px 6px', gap: 0, overflowX: 'hidden' }}
        >
          {menuSections.map((section, si) => (
            <div key={section.label} style={{ marginBottom: 4 }}>
              {/* Section label – hidden when collapsed */}
              {!isCollapsed && (
                <div className="section-label">{section.label}</div>
              )}

              <SidebarMenu style={{ gap: 2 }}>
                {section.items.map((item) => {
                  const active = item.path ? isActive(item.path) : isGroupActive(item);

                  if (item.children) {
                    return (
                      <Collapsible
                        key={item.title}
                        asChild
                        defaultOpen={active}
                        className="group/collapsible"
                      >
                        <SidebarMenuItem>
                          <CollapsibleTrigger asChild>
                            <SidebarMenuButton
                              tooltip={item.title}
                              className={cn(
                                'sidebar-menu-btn h-10',
                                active ? 'group-active' : ''
                              )}
                            >
                              <item.icon
                                style={{
                                  width: 16,
                                  height: 16,
                                  color: active ? GOLD : 'rgba(255,255,255,0.45)',
                                  flexShrink: 0,
                                }}
                              />
                              <span style={{ flex: 1 }}>{item.title}</span>
                              <ChevronRight
                                className="chevron-icon"
                                style={{
                                  width: 13,
                                  height: 13,
                                  color: 'rgba(255,255,255,0.25)',
                                }}
                              />
                            </SidebarMenuButton>
                          </CollapsibleTrigger>
                          <CollapsibleContent>
                            <SidebarMenuSub
                              style={{
                                borderLeft: `1px solid ${GOLD_BORDER}`,
                                marginLeft: 14,
                                paddingLeft: 8,
                                marginTop: 2,
                                marginBottom: 2,
                              }}
                            >
                              {item.children.map((child) => (
                                <SidebarMenuSubItem key={child.path}>
                                  <SidebarMenuSubButton asChild isActive={isActive(child.path)}>
                                    <Link
                                      to={child.path}
                                      className={cn(
                                        'sidebar-sub-btn flex items-center gap-2 h-8 px-2',
                                        isActive(child.path) ? 'active-child' : ''
                                      )}
                                    >
                                      <child.icon style={{ width: 13, height: 13 }} />
                                      <span>{child.title}</span>
                                    </Link>
                                  </SidebarMenuSubButton>
                                </SidebarMenuSubItem>
                              ))}
                            </SidebarMenuSub>
                          </CollapsibleContent>
                        </SidebarMenuItem>
                      </Collapsible>
                    );
                  }

                  const LinkComp = item.external ? 'a' : Link;
                  const linkProps = item.external
                    ? { href: item.path, target: '_blank', rel: 'noopener noreferrer' }
                    : { to: item.path };

                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        asChild
                        tooltip={item.title}
                        isActive={isActive(item.path)}
                        className={cn(
                          'sidebar-menu-btn h-10',
                          isActive(item.path) ? 'active-item' : ''
                        )}
                      >
                        <LinkComp {...linkProps}>
                          <item.icon
                            style={{
                              width: 16,
                              height: 16,
                              flexShrink: 0,
                              color: isActive(item.path) ? GOLD : 'rgba(255,255,255,0.45)',
                            }}
                          />
                          <span>{item.title}</span>
                          {item.title === 'Notification' && unreadCount > 0 && (
                            <span
                              style={{
                                marginLeft: 'auto',
                                background: GOLD,
                                color: '#000',
                                fontSize: '0.72rem',
                                fontWeight: '800',
                                padding: '1px 6px',
                                borderRadius: '10px',
                                minWidth: '18px',
                                height: '18px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: '0 2px 5px rgba(0,0,0,0.2)',
                                transition: 'all 0.2s ease',
                              }}
                            >
                              {unreadCount}
                            </span>
                          )}
                        </LinkComp>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>

              {/* Divider between sections */}
              {si < menuSections.length - 1 && (
                <div
                  style={{
                    height: 1,
                    background: 'linear-gradient(90deg, transparent, rgba(212,175,55,0.15), transparent)',
                    margin: '8px 6px',
                  }}
                />
              )}
            </div>
          ))}
        </SidebarContent>

        {/* ───── FOOTER ───── */}
        <SidebarFooter
          style={{
            padding: '10px 6px',
            borderTop: `1px solid ${GOLD_BORDER}`,
            background: 'rgba(0,0,0,0.4)',
          }}
        >
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                onClick={handleLogout}
                tooltip="Déconnexion"
                className="sidebar-menu-btn h-10"
                style={{ color: 'rgba(255,100,100,0.7)' }}
              >
                <LogOut style={{ width: 16, height: 16, flexShrink: 0 }} />
                <span>Déconnexion</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>

        <SidebarRail />
      </Sidebar>
    </>
  );
};

export default AppSidebar;