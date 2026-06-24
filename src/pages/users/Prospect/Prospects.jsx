import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, Trash, User, Star, Phone, Calendar, CheckCircle, Users } from "lucide-react";
import { toast } from "sonner";

import {
  DndContext,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  useDroppable,
  DragOverlay,
} from "@dnd-kit/core";

import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";

import { CSS } from "@dnd-kit/utilities";

// Ajout des icônes pour chaque statut
const statusList = [
  { id: "nouveau", label: "Nouveau", icon: User, color: "text-blue-500" },
  { id: "interesse", label: "Intéressé", icon: Star, color: "text-yellow-500" },
  { id: "contacte", label: "Contacté", icon: Phone, color: "text-purple-500" },
  { id: "inscrit", label: "Inscrit", icon: Calendar, color: "text-green-500" },
  { id: "abonne", label: "Abonné", icon: CheckCircle, color: "text-emerald-500" },
];

const SortableCard = ({ prospect, onDelete }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: prospect.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const currentStatus = statusList.find((s) => s.id === prospect.statut);

  return (
    <Card
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="shadow cursor-grab active:cursor-grabbing"
    >
      <CardHeader className="pb-2">
        <CardTitle className="text-base">
          {prospect.nom} {prospect.prenom}
        </CardTitle>
        <p className="text-sm text-muted-foreground">{prospect.email}</p>
      </CardHeader>
      <CardContent className="space-y-2">
        <p className="text-sm">📞 {prospect.telephone}</p>
        <p className="text-sm">📌 {prospect.source}</p>
        <Badge variant="secondary">
          {currentStatus?.label || prospect.statut}
        </Badge>

        <div className="flex justify-end mt-2">
          <Button
            size="sm"
            variant="destructive"
            onClick={() => onDelete(prospect.id)}
          >
            <Trash className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

const ProspectsPage = () => {
  const [prospects, setProspects] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [activeId, setActiveId] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 10 } }),
    useSensor(KeyboardSensor)
  );

  const fetchProspects = async () => {
    setIsLoading(true);
    try {
      const res = await axios.get("http://localhost:5000/api/prospects");
      const formatted = res.data.map((p) => ({
        id: p.id.toString(),
        nom: p.nom || "",
        prenom: p.prenom || "",
        email: p.email || "",
        telephone: p.telephone || "",
        source: p.source || "",
        statut: p.statut || "nouveau",
      }));
      setProspects(formatted);
    } catch (error) {
      console.error(error);
      toast.error("Erreur de chargement");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProspects();
  }, []);

  useEffect(() => {
    if (location.state?.newProspect) {
      setProspects((prev) => [location.state.newProspect, ...prev]);
    }
  }, [location.state]);

  // ====================== DRAG & DROP ======================
  const handleDragEnd = async (event) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const activeProspect = prospects.find(p => p.id === active.id);
    if (!activeProspect) return;

    const newStatut = over.id;

    if (activeProspect.statut === newStatut) return;

    // Mise à jour optimiste (immédiate dans l'UI)
    setProspects(prev =>
      prev.map(p =>
        p.id === active.id ? { ...p, statut: newStatut } : p
      )
    );

    try {
      await axios.put(`http://localhost:5000/api/prospects/${active.id}/statut`, {
        statut: newStatut,
      });
      toast.success("Statut mis à jour avec succès");
    } catch (error) {
      console.error(error);
      toast.error("Erreur lors de la mise à jour du statut");
      fetchProspects(); // Recharger en cas d'erreur
    }
  };

  const getItemsByStatus = (statut) =>
    prospects.filter((p) => p.statut === statut);

  const DroppableColumn = ({ status, items }) => {
    const { setNodeRef, isOver } = useDroppable({ id: status.id });
    const Icon = status.icon;

    return (
      <div
        ref={setNodeRef}
        className={`min-w-[300px] w-1/4 rounded-lg border p-4 transition-colors ${
          isOver ? "bg-blue-50 border-blue-300" : "bg-gray-50/50"
        }`}
      >
        <div className="flex items-center gap-2 mb-4">
          <Icon className={`w-5 h-5 ${status.color}`} />
          <h2 className="text-lg font-semibold">
            {status.label} 
          </h2>
          <Badge variant="secondary" className="ml-auto">
            {items.length}
          </Badge>
        </div>

        <SortableContext
          items={items.map((p) => p.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-4 min-h-[200px]">
            {items.map((prospect) => (
              <SortableCard
                key={prospect.id}
                prospect={prospect}
                onDelete={() => {}}
              />
            ))}
            {items.length === 0 && (
              <div className="border border-dashed border-gray-300 rounded-md py-12 text-center text-sm text-muted-foreground">
                Glissez un prospect ici
              </div>
            )}
          </div>
        </SortableContext>
      </div>
    );
  };

  if (isLoading) return <div className="text-center py-20">Chargement...</div>;

  return (
    <div className="space-y-6 p-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Gestion des Prospects</h1>
        <Button onClick={() => navigate("/prospects/add")}>
          <Plus className="mr-2 h-4 w-4" /> Ajouter un prospect
        </Button>
      </div>

      <Card>
        <CardHeader>
          <Input
            placeholder="Rechercher..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </CardHeader>

        <CardContent>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragEnd={handleDragEnd}
          >
            <div className="flex gap-6 overflow-x-auto pb-6">
              {statusList.map((status) => {
                const items = getItemsByStatus(status.id);
                return (
                  <DroppableColumn
                    key={status.id}
                    status={status}
                    items={items}
                  />
                );
              })}
            </div>

            <DragOverlay>
              {activeId && (
                <Card className="shadow-xl w-[300px]">
                  <CardContent className="p-4">
                    {prospects.find(p => p.id === activeId)?.nom}{" "}
                    {prospects.find(p => p.id === activeId)?.prenom}
                  </CardContent>
                </Card>
              )}
            </DragOverlay>
          </DndContext>
        </CardContent>
      </Card>
    </div>
  );
};

export default ProspectsPage;