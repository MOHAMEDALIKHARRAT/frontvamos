
import { CalendarRange, Clock, MapPin } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const events = [
  {
    id: 1,
    title: "Cours de Yoga",
    type: "cours",
    date: "2025-04-10",
    time: "10:00 - 11:30",
    location: "Salle Zen",
  },
  {
    id: 2,
    title: "Tournoi de Tennis",
    type: "événement",
    date: "2025-04-12",
    time: "14:00 - 18:00",
    location: "Courts extérieurs",
  },
  {
    id: 3,
    title: "Natation - Débutants",
    type: "cours",
    date: "2025-04-09",
    time: "17:30 - 18:30",
    location: "Piscine olympique",
  },
];

const typeColors: Record<string, string> = {
  cours: "bg-blue-100 text-blue-800",
  événement: "bg-purple-100 text-purple-800",
};

const UpcomingEvents = () => {
  return (
    <div className="dashboard-card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium">Événements à venir</h3>
        <Button variant="outline" size="sm">
          Calendrier
        </Button>
      </div>
      <div className="space-y-3">
        {events.map((event) => (
          <Card key={event.id} className="overflow-hidden">
            <CardContent className="p-0">
              <div className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium">{event.title}</h4>
                  <Badge
                    variant="outline"
                    className={typeColors[event.type]}
                  >
                    {event.type}
                  </Badge>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center text-sm text-muted-foreground">
                    <CalendarRange className="h-4 w-4 mr-2" />
                    <span>{new Date(event.date).toLocaleDateString('fr-FR')}</span>
                  </div>
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Clock className="h-4 w-4 mr-2" />
                    <span>{event.time}</span>
                  </div>
                  <div className="flex items-center text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4 mr-2" />
                    <span>{event.location}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default UpcomingEvents;
