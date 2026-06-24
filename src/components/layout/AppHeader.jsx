import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import {
  Menu,
  User,
  ChevronLeft,
  ChevronRight,
  MapPin,
  School,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useNavigate } from "react-router-dom";
import NotificationBell from "./NotificationBell";
import Badge from "@mui/material/Badge";

const AppHeader = () => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem('authToken');
  const userEmail = localStorage.getItem("userEmail") || "Profil";
  const [cours, setCours] = useState([]);
  const [emplacements, setEmplacements] = useState([]);
  const [loadingCours, setLoadingCours] = useState(false);
  const [loadingEmplacements, setLoadingEmplacements] = useState(false);
  const [selectedCours, setSelectedCours] = useState(null);
  const [selectedEmplacement, setSelectedEmplacement] = useState(null);
  const [activeSection, setActiveSection] = useState("cours");
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [notificationCount, setNotificationCount] = useState(0);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const scrollContainerRef = useRef(null);
  const navigate = useNavigate();
  const userRole = localStorage.getItem("userRole");
  const isAutorised =
    userRole == "admin" ||
    userRole == "recepcioniste" ||
    userRole == "coach";

  // Écouter les changements de taille de fenêtre
  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleNotificationCountChange = (count) => {
    setNotificationCount(count);
  };

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  const handleCoursSelect = (cours) => {
    setSelectedCours(cours.id);
    navigate(`/ecole/${cours.id}`);
  };

  const handleEmplacementSelect = (emplacement) => {
    setSelectedEmplacement(emplacement.id);
    const calendrierUrl = `/calendrier/${emplacement.id}/${emplacement.nombre_terrains || 1
      }/${emplacement.duree_seance || 120}/${emplacement.nombre_seances || 6}/${emplacement.date_ouverture || "2025-10-16T07:00:00.000Z"
      }/null/${emplacement.tarif_seance || "80.00"}`;
    navigate(calendrierUrl);
  };

  const checkScrollButtons = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 1);
    }
  };

  const scroll = (direction) => {
    if (scrollContainerRef.current) {
      const scrollAmount = 200;
      scrollContainerRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  // Charger les cours
  useEffect(() => {
    const fetchCours = async () => {
      setLoadingCours(true);
      try {
        const response = await axios.get(`${API_BASE_URL}/ecole`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        setCours(response.data || []);
      } catch (error) {
        console.error("Erreur lors du chargement des cours:", error);
      } finally {
        setLoadingCours(false);
        
      }
    };

    fetchCours();
  }, [API_BASE_URL]);

  // Charger les emplacements
  useEffect(() => {
    const fetchEmplacements = async () => {
      setLoadingEmplacements(true);
      try {
        const response = await axios.get(`${API_BASE_URL}/emplacements`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        setEmplacements(response.data || []);
      } catch (error) {
        console.error("Erreur lors du chargement des emplacements:", error);
      } finally {
        setLoadingEmplacements(false);
      }
    };

    fetchEmplacements();
  }, [API_BASE_URL]);

  // Synchroniser la sélection avec l'URL
  useEffect(() => {
    const path = window.location.pathname;

    // Détecter si on est sur une page d'école ou de calendrier
    const ecoleMatch = path.match(/\/ecole\/(\d+)/);
    const calendrierMatch = path.match(/\/calendrier\/(\d+)/);

    if (ecoleMatch) {
      setActiveSection("cours");
      setSelectedCours(parseInt(ecoleMatch[1]));
    } else if (calendrierMatch) {
      setActiveSection("emplacements");
      setSelectedEmplacement(parseInt(calendrierMatch[1]));
    }
  }, [window.location.pathname, cours, emplacements]);

  useEffect(() => {
    checkScrollButtons();
    window.addEventListener("resize", checkScrollButtons);
    return () => window.removeEventListener("resize", checkScrollButtons);
  }, [cours, emplacements, activeSection]);

  // Styles inline pour le slider
  const sliderStyles = {
    header: {
      position: 'sticky',
      top: 0,
      background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)',
      borderBottom: '1px solid rgba(212, 175, 55, 0.2)',
      zIndex: 50,
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.25)',
      width: "100%"
    },
    container: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      height: '64px',
      padding: '0 1rem',
      maxWidth: '100%',
    },
    sliderContainer: {
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
      flex: 1,
      margin: '0 1rem',
      maxWidth: windowWidth < 600 ? 'calc(100vw - 120px)' : '1000px',
      minWidth: 0,
    },
    sliderTrack: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
      overflowX: 'auto',
      scrollbarWidth: 'none',
      msOverflowStyle: 'none',
      flex: 1,
      padding: '0.5rem',
      minWidth: 0,
    },
    sliderTrackScrollable: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
      overflowX: 'auto',
      scrollbarWidth: 'none',
      msOverflowStyle: 'none',
      flex: 1,
      padding: '0.5rem',
      minWidth: 0,
      WebkitOverflowScrolling: 'touch',
    },
    sliderItem: {
      flexShrink: 0,
      borderRadius: '9999px',
      padding: '0.5rem 1.25rem',
      fontSize: '0.875rem',
      fontWeight: 600,
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      border: '1px solid rgba(212, 175, 55, 0.3)',
      background: 'rgba(255, 255, 255, 0.05)',
      color: '#e5e7eb',
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      whiteSpace: 'nowrap',
      userSelect: 'none',
    },
    sliderItemActive: {
      background: '#d4af37',
      color: '#000000',
      borderColor: '#b8941f',
      fontWeight: 700,
      boxShadow: '0 4px 12px rgba(212, 175, 55, 0.25)',
    },
    sliderItemHover: {
      transform: 'translateY(-1px)',
      boxShadow: '0 4px 12px rgba(212, 175, 55, 0.15)',
    },
    sliderIcon: {
      width: '14px',
      height: '14px',
    },
    sliderNavBtn: {
      position: 'absolute',
      top: '50%',
      transform: 'translateY(-50%)',
      width: '32px',
      height: '32px',
      borderRadius: '50%',
      border: '1px solid rgba(212, 175, 55, 0.3)',
      background: 'rgba(255, 255, 255, 0.05)',
      color: '#d4af37',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      zIndex: 10,
      transition: 'all 0.2s ease',
    },
    sliderNavBtnHover: {
      background: 'rgba(212, 175, 55, 0.15)',
      borderColor: '#d4af37',
      transform: 'translateY(-50%) scale(1.1)',
    },
    sliderNavLeft: {
      left: '-16px',
    },
    sliderNavRight: {
      right: '-16px',
    },
    sliderNavIcon: {
      width: '18px',
      height: '18px',
    },
    sectionSelector: {
      display: 'flex',
      border: '1px solid rgba(212, 175, 55, 0.3)',
      borderRadius: '12px',
      padding: '4px',
      background: 'rgba(255, 255, 255, 0.05)',
      flexShrink: 0,
      marginRight: '1rem',
    },
    sectionBtn: {
      borderRadius: '8px',
      padding: '8px 16px',
      fontSize: '0.875rem',
      fontWeight: 600,
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      border: 'none',
      background: 'transparent',
      color: '#9ca3af',
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
    },
    sectionBtnActive: {
      background: '#d4af37',
      color: '#000000',
      boxShadow: '0 2px 8px rgba(212, 175, 55, 0.2)',
    },
    sectionBtnIcon: {
      width: '14px',
      height: '14px',
    },
    loadingItem: {
      height: '36px',
      width: '100px',
      borderRadius: '9999px',
      background: 'linear-gradient(90deg, rgba(255,255,255,0.05) 25%, rgba(212,175,55,0.1) 50%, rgba(255,255,255,0.05) 75%)',
      animation: 'shimmer 2s infinite linear',
      backgroundSize: '400% 100%',
      flexShrink: 0,
    },
  };

  // CSS en ligne pour les animations
  const styleTag = `
    @keyframes shimmer {
      0% { background-position: -400% 0; }
      100% { background-position: 400% 0; }
    }
    
    .slider-track::-webkit-scrollbar {
      display: none;
    }
    
    .hide-scrollbar {
      -ms-overflow-style: none;
      scrollbar-width: none;
    }
    
    .hide-scrollbar::-webkit-scrollbar {
      display: none;
    }
  `;

  // Fonction pour rendre le slider
  const renderSlider = () => {
    const items = activeSection === "cours" ? cours : emplacements;
    const loading = activeSection === "cours" ? loadingCours : loadingEmplacements;
    const selectedItem = activeSection === "cours" ? selectedCours : selectedEmplacement;
    const handleSelect = activeSection === "cours" ? handleCoursSelect : handleEmplacementSelect;

    if (loading) {
      return (
        <div style={sliderStyles.sliderContainer}>
          <div
            style={sliderStyles.sliderTrack}
            className="hide-scrollbar"
          >
            {[...Array(5)].map((_, index) => (
              <div key={index} style={sliderStyles.loadingItem} />
            ))}
          </div>
        </div>
      );
    }

    return (
      <div style={sliderStyles.sliderContainer}>
        {canScrollLeft && (
          <button
            style={{
              ...sliderStyles.sliderNavBtn,
              ...sliderStyles.sliderNavLeft
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(212, 175, 55, 0.15)';
              e.currentTarget.style.borderColor = '#d4af37';
              e.currentTarget.style.transform = 'translateY(-50%) scale(1.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
              e.currentTarget.style.borderColor = 'rgba(212, 175, 55, 0.3)';
              e.currentTarget.style.transform = 'translateY(-50%) scale(1)';
            }}
            onClick={() => scroll("left")}
            aria-label="Précédent"
          >
            <ChevronLeft style={sliderStyles.sliderNavIcon} />
          </button>
        )}

        <div
          ref={scrollContainerRef}
          style={sliderStyles.sliderTrackScrollable}
          className="hide-scrollbar"
          onScroll={checkScrollButtons}
        >
          {items.map((item) => (
            <div
              key={item.id}
              style={{
                ...sliderStyles.sliderItem,
                ...(selectedItem === item.id ? sliderStyles.sliderItemActive : {})
              }}
              onMouseEnter={(e) => {
                if (selectedItem !== item.id) {
                  e.currentTarget.style.transform = 'translateY(-1px)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(212, 175, 55, 0.15)';
                  e.currentTarget.style.background = 'rgba(212, 175, 55, 0.1)';
                  e.currentTarget.style.color = '#d4af37';
                  e.currentTarget.style.borderColor = 'rgba(212, 175, 55, 0.4)';
                }
              }}
              onMouseLeave={(e) => {
                if (selectedItem !== item.id) {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                  e.currentTarget.style.color = '#e5e7eb';
                  e.currentTarget.style.borderColor = 'rgba(212, 175, 55, 0.3)';
                }
              }}
              onClick={() => handleSelect(item)}
            >
              {activeSection === "emplacements" && (
                <MapPin style={sliderStyles.sliderIcon} />
              )}
              <span>{item.nom}</span>
            </div>
          ))}
        </div>

        {canScrollRight && (
          <button
            style={{
              ...sliderStyles.sliderNavBtn,
              ...sliderStyles.sliderNavRight
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(212, 175, 55, 0.15)';
              e.currentTarget.style.borderColor = '#d4af37';
              e.currentTarget.style.transform = 'translateY(-50%) scale(1.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
              e.currentTarget.style.borderColor = 'rgba(212, 175, 55, 0.3)';
              e.currentTarget.style.transform = 'translateY(-50%) scale(1)';
            }}
            onClick={() => scroll("right")}
            aria-label="Suivant"
          >
            <ChevronRight style={sliderStyles.sliderNavIcon} />
          </button>
        )}
      </div>
    );
  };

  return (
    <>
      <style>{styleTag}</style>
      <header style={sliderStyles.header}>
        <div style={sliderStyles.container}>
          {/* Sidebar trigger */}
          <div className="flex items-center gap-4">
            <SidebarTrigger className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-gray-400 hover:bg-gold-primary hover:text-black transition-all duration-300 shadow-lg">
              <Menu className="h-5 w-5" />
            </SidebarTrigger>
            
            <div className="hidden sm:block">
              <h1 className="text-sm font-bold text-white tracking-tight">
                VAMOS<span className="text-gold-primary ml-1">ADMIN</span>
              </h1>
            </div>
          </div>

          {/* Sélecteur de section et slider */}
          {isAutorised && (
            <div className="flex-1 flex items-center justify-center mx-4">
              <div className="flex items-center gap-2 w-full max-w-4xl">
                {/* Sélecteur de section */}
                <div style={sliderStyles.sectionSelector}>
                  <button
                    style={{
                      ...sliderStyles.sectionBtn,
                      ...(activeSection === "cours" ? sliderStyles.sectionBtnActive : {})
                    }}
                    onClick={() => setActiveSection("cours")}
                  >
                    <School style={sliderStyles.sectionBtnIcon} />
                    {/* <span>Écoles</span> */}
                  </button>
                  <button
                    style={{
                      ...sliderStyles.sectionBtn,
                      ...(activeSection === "emplacements" ? sliderStyles.sectionBtnActive : {})
                    }}
                    onClick={() => setActiveSection("emplacements")}
                  >
                    <MapPin style={sliderStyles.sectionBtnIcon} />
                    {/* <span>Emplacements</span> */}
                  </button>
                </div>

                {/* Slider */}
                {renderSlider()}
              </div>
            </div>
          )}

          {/* Menu profil et notifications */}
          <div className="flex items-center gap-3">
            {/* Notifications */}
            {isAutorised && (
              <Badge
                badgeContent={notificationCount > 9 ? "9+" : notificationCount}
                color="error"
                sx={{
                  "& .MuiBadge-badge": {
                    backgroundColor: "#d4af37",
                    color: "#000",
                    border: "2px solid #1a1a1a",
                    fontSize: "0.7rem",
                    height: 20,
                    minWidth: 20,
                    fontWeight: "bold",
                  },
                }}
              >
                <NotificationBell
                  onNotificationCountChange={handleNotificationCountChange}
                />
              </Badge>
            )}

            {/* Menu profil */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="overflow-hidden rounded-full border-2 border-border hover:border-primary/50 transition-colors"
                  style={{
                    width: '40px',
                    height: '40px',
                    border: '2px solid rgba(212, 175, 55, 0.3)',
                    background: 'rgba(255, 255, 255, 0.05)',
                  }}
                >
                  <User className="h-5 w-5" style={{ color: '#d4af37' }} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-56"
                style={{
                  background: '#2d2d2d',
                  border: '1px solid rgba(212, 175, 55, 0.3)',
                  borderRadius: '12px',
                }}
              >
                <DropdownMenuLabel
                  className="flex items-center gap-2"
                  style={{ color: '#d4af37' }}
                >
                  <User className="h-4 w-4" />
                  Mon Compte
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="flex items-center gap-2"
                  style={{ color: '#e5e7eb' }}
                >
                  <div
                    className="w-2 h-2 rounded-full"
                    style={{ background: '#10b981' }}
                  ></div>
                  {userEmail}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="flex items-center gap-2 cursor-pointer transition-colors duration-200 hover:bg-white/10 focus:bg-white/10"
                  style={{ color: '#f87171' }}
                >
                  <div
                    className="w-2 h-2 rounded-full"
                    style={{ background: '#f87171' }}
                  ></div>
                  Se déconnecter
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>
    </>
  );
};

export default AppHeader;