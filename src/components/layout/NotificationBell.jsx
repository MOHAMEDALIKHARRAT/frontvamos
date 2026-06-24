import React, { useState, useEffect } from "react";
import { Bell, Calendar, User, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";



import { useNavigate } from 'react-router-dom';

const NotificationBell = ({ onNotificationCountChange }) => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem('authToken');
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();


  const fetchAbonnementsNearExpiry = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/abnmts/near_expiry/expiry`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Erreur de chargement');
      }

      const data = await response.json();

      if (data.success) {
        const readIds = JSON.parse(localStorage.getItem('read_notifications') || '[]');

        // Transformer les abonnements en notifications simples
        const abonnementNotifications = data.data.map(abonnement => {
          const joursRestants = abonnement.jours_restants;
          const notificationId = `abonnement-${abonnement.id}`;

          return {
            id: notificationId,
            adherent_id: abonnement.adherent_id,
            title: `Expire dans ${joursRestants} jour${joursRestants > 1 ? 's' : ''}`,
            message: `${abonnement.adherent_nom} ${abonnement.adherent_prenom}`,
            time: formatDate(abonnement.date_fin),
            read: readIds.includes(notificationId),
            jours_restants: joursRestants,
            date_fin: abonnement.date_fin
          };
        });

        setNotifications(abonnementNotifications);
        const newCount = abonnementNotifications.filter(n => !n.read).length;
        setUnreadCount(newCount);
        // Envoyer le count au parent
        if (onNotificationCountChange) {
          onNotificationCountChange(newCount);
        }
      }
    } catch (error) {
      console.error('Erreur:', error);
      setNotifications([]);
      setUnreadCount(0);
      if (onNotificationCountChange) {
        onNotificationCountChange(0);
      }
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR');
  };

  const handleNotificationClick = (notification) => {
    markAsRead(notification.id);
    if (notification.adherent_id) {
      navigate(`/profile/${notification.adherent_id}`);
    }
  };

  const markAsRead = (notificationId) => {
    const readIds = JSON.parse(localStorage.getItem('read_notifications') || '[]');
    if (!readIds.includes(notificationId)) {
      readIds.push(notificationId);
      localStorage.setItem('read_notifications', JSON.stringify(readIds));
    }

    setNotifications(prev =>
      prev.map(notif =>
        notif.id === notificationId ? { ...notif, read: true } : notif
      )
    );
    
    // Calculer le nouveau count
    const activeNotifications = notifications.map(notif =>
      notif.id === notificationId ? { ...notif, read: true } : notif
    );
    const newCount = activeNotifications.filter(n => !n.read).length;
    setUnreadCount(newCount);
    // Mettre à jour le parent
    if (onNotificationCountChange) {
      onNotificationCountChange(newCount);
    }

    // Déclencher l'événement global
    window.dispatchEvent(new CustomEvent('notifications-updated'));
  };

  const markAllAsRead = () => {
    const readIds = JSON.parse(localStorage.getItem('read_notifications') || '[]');
    
    notifications.forEach(notif => {
      if (!readIds.includes(notif.id)) {
        readIds.push(notif.id);
      }
    });

    localStorage.setItem('read_notifications', JSON.stringify(readIds));

    setNotifications(prev =>
      prev.map(notif => ({ ...notif, read: true }))
    );
    setUnreadCount(0);
    // Mettre à jour le parent
    if (onNotificationCountChange) {
      onNotificationCountChange(0);
    }

    // Déclencher l'événement global
    window.dispatchEvent(new CustomEvent('notifications-updated'));
  };

  useEffect(() => {
    fetchAbonnementsNearExpiry();

    const handleSync = () => {
      fetchAbonnementsNearExpiry();
    };

    window.addEventListener('notifications-updated', handleSync);
    return () => window.removeEventListener('notifications-updated', handleSync);
  }, []);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="relative overflow-hidden rounded-full border-2 border-border hover:border-primary/50 transition-colors"
        >
          <Bell className="h-5 w-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 max-h-96 overflow-y-auto">
        <DropdownMenuLabel className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Abonnements qui expirent
            {unreadCount > 0 && (
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-medium text-white">
                {unreadCount}
              </span>
            )}
          </div>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={markAllAsRead}
              className="h-6 text-xs text-muted-foreground hover:text-foreground"
            >
              Tout marquer comme lu
            </Button>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        {loading ? (
          <div className="px-2 py-4 text-center text-sm text-muted-foreground">
            Chargement...
          </div>
        ) : notifications.length === 0 ? (
          <div className="px-2 py-4 text-center text-sm text-muted-foreground">
            Aucun abonnement n'expire bientôt
          </div>
        ) : (
          notifications.map((notification) => (
            <DropdownMenuItem
              key={notification.id}
              className={`flex flex-col items-start p-3 cursor-pointer ${!notification.read ? 'bg-blue-50' : ''
                }`}
              onClick={() => handleNotificationClick(notification)}
            >
              <div className="flex items-start gap-3 w-full">
                <User className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-sm font-medium ${notification.jours_restants <= 3 ? 'text-amber-600' : 'text-blue-600'
                      }`}>
                      {notification.title}
                    </span>
                  </div>
                  <p className="text-sm text-gray-900">
                    {notification.message}
                  </p>
                  <div className="flex items-center gap-1 mt-1">
                    <Clock className="h-3 w-3 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">
                      Le {notification.time}
                    </span>
                  </div>
                </div>
              </div>
            </DropdownMenuItem>
          ))
        )}

        <DropdownMenuSeparator />
        <div className="px-2 py-1 text-center text-xs text-muted-foreground">
          {notifications.length} abonnement(s)
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default NotificationBell;