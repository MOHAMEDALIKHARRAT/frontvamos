
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const prospects = [
  {
    id: 1,
    name: "Marie Dupont",
    email: "marie@example.com",
    phone: "06 12 34 56 78",
    status: "nouveau",
    date: "2025-04-08",
  },
  {
    id: 2,
    name: "Jean Martin",
    email: "jean@example.com",
    phone: "06 23 45 67 89",
    status: "intéressé",
    date: "2025-04-07",
  },
  {
    id: 3,
    name: "Sophie Petit",
    email: "sophie@example.com",
    phone: "06 34 56 78 90",
    status: "contacté",
    date: "2025-04-06",
  },
  {
    id: 4,
    name: "Lucas Bernard",
    email: "lucas@example.com",
    phone: "06 45 67 89 01",
    status: "inscrit",
    date: "2025-04-05",
  },
];

const statusColors: Record<string, string> = {
  nouveau: "bg-blue-100 text-blue-800",
  intéressé: "bg-yellow-100 text-yellow-800",
  contacté: "bg-purple-100 text-purple-800",
  inscrit: "bg-green-100 text-green-800",
};

const RecentProspects = () => {
  return (
    <div className="dashboard-card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium">Prospects Récents</h3>
        <Button variant="outline" size="sm">
          Voir tous
        </Button>
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nom</TableHead>
              <TableHead>Email</TableHead>
              <TableHead className="hidden md:table-cell">Téléphone</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead className="hidden md:table-cell">Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {prospects.map((prospect) => (
              <TableRow key={prospect.id}>
                <TableCell className="font-medium">{prospect.name}</TableCell>
                <TableCell>{prospect.email}</TableCell>
                <TableCell className="hidden md:table-cell">
                  {prospect.phone}
                </TableCell>
                <TableCell>
                  <Badge
                    variant="outline"
                    className={cn("font-normal", statusColors[prospect.status])}
                  >
                    {prospect.status}
                  </Badge>
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  {new Date(prospect.date).toLocaleDateString('fr-FR')}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default RecentProspects;
