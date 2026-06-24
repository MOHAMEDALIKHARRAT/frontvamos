import React from "react";
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Box,
  Avatar,
  Chip,
  IconButton,
  CircularProgress,
  alpha,
  useTheme,
} from "@mui/material";
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Person as PersonIcon,
  DirectionsCar as CarIcon,
  Schedule as ScheduleIcon,
  Search as SearchIcon,
  Group as GroupIcon,
} from "@mui/icons-material";


const ReservationTable = ({
  passagers,
  loading,
  onEdit,
  onDelete,
}) => {
  const theme = useTheme();

  // Fonction pour extraire le nom et prénom du champ client
  const extractNames = (client) => {
    if (!client) return { nom: "Inconnu", prenom: "" };

    // Si le client est juste un numéro (groupe)
    if (/^\d+$/.test(client)) {
      return { nom: `Groupe ${client}`, prenom: "" };
    }

    // Sinon, supposer que c'est un nom complet
    const parts = client.split(' ');
    if (parts.length === 1) {
      return { nom: parts[0], prenom: "" };
    }

    // Prendre le dernier mot comme nom, le reste comme prénom
    const nom = parts[parts.length - 1];
    const prenom = parts.slice(0, parts.length - 1).join(' ');

    return { nom, prenom };
  };

  const formatDate = (dateString) => {
    try {
      // Gérer le format "lundi 22/09/2025"
      if (dateString && dateString.includes('/')) {
        const datePart = dateString.split(' ')[1]; // Prend "22/09/2025"
        if (datePart) {
          const [day, month, year] = datePart.split('/');
          return new Date(parseInt(year), parseInt(month) - 1, parseInt(day))
            .toLocaleDateString('fr-FR', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric'
            });
        }
      }
      return dateString || "Date invalide";
    } catch {
      return dateString || "Date invalide";
    }
  };

  const getStatusColor = (statut) => {
    switch (statut?.toLowerCase()) {
      case "réservé":
      case "confirmé":
        return "success";
      case "en attente":
      case "en_attente":
        return "warning";
      case "annulé":
        return "error";
      default:
        return "default";
    }
  };

  const getStatusLabel = (statut) => {
    switch (statut?.toLowerCase()) {
      case "réservé":
        return "Réservé";
      case "confirmé":
        return "Confirmé";
      case "en attente":
      case "en_attente":
        return "En attente";
      case "annulé":
        return "Annulé";
      default:
        return statut || "Inconnu";
    }
  };

  const getTypeColor = (type) => {
    switch (type?.toLowerCase()) {
      case "passager":
        return "primary";
      case "groupe":
        return "secondary";
      default:
        return "default";
    }
  };

  const getInitials = (client) => {
    const { nom, prenom } = extractNames(client);
    const firstLetter = prenom ? prenom.charAt(0) : nom ? nom.charAt(0) : 'C';
    const lastLetter = nom && nom.length > 0 ? nom.charAt(0) : 'L';
    return `${firstLetter}${lastLetter}`.toUpperCase();
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
        <CircularProgress size={50} thickness={4} sx={{ color: "#1976d2" }} />
      </Box>
    );
  }

  const data = passagers && passagers.length > 0 ? passagers : [];

  return (
    <Paper elevation={0} sx={{
      p: 3,
      borderRadius: 3,
      border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
    }}>
      {data.length > 0 ? (
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow
                sx={{
                  background: "linear-gradient(45deg, #1976d2 0%, #42a5f5 100%)",
                  "& th": {
                    color: "white",
                    fontWeight: "bold",
                    fontSize: "0.95rem",
                    py: 2,
                  }
                }}
              >
                {[
                  "ID",
                  "Client",
                  "Type",
                  "Contact",
                  "Terrain",
                  "Date/Créneau",
                  "Prix/Avance",
                  "Statut",
                  "Actions",
                ].map((header) => (
                  <TableCell
                    key={header}
                    sx={{
                      whiteSpace: 'nowrap',
                      ...(header === "Actions" ? { width: "120px" } : {})
                    }}
                  >
                    {header}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {data.map((reservation) => {
                const { nom, prenom } = extractNames(reservation.client);
                const isGroupe = reservation.type === "groupe";

                return (
                  <TableRow
                    key={reservation.id}
                    hover
                    sx={{
                      '&:last-child td, &:last-child th': { border: 0 },
                      ...(reservation.statut === "annulé" ? {
                        backgroundColor: alpha(theme.palette.error.main, 0.04)
                      } : {}),
                      ...(isGroupe ? {
                        backgroundColor: alpha(theme.palette.secondary.main, 0.04)
                      } : {})
                    }}
                  >
                    <TableCell>
                      <Typography variant="body2" fontWeight="bold" color="primary">
                        #{reservation.id}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                        <Avatar sx={{
                          width: 40,
                          height: 40,
                          fontSize: 16,
                          bgcolor: isGroupe ?
                            theme.palette.secondary.main :
                            theme.palette.primary.main,
                        }}>
                          {getInitials(reservation.client)}
                        </Avatar>
                        <Box>
                          <Typography variant="subtitle2" fontWeight="medium">
                            {reservation.client}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {prenom} {nom}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={reservation.type}
                        size="small"
                        color={getTypeColor(reservation.type)}
                        icon={isGroupe ? <GroupIcon /> : <PersonIcon />}
                      />
                    </TableCell>

                    <TableCell>
                      <Typography variant="body2">
                        {reservation.telephone || "Non renseigné"}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={reservation.terrain}
                        size="small"
                        variant="outlined"
                        color="primary"
                      />
                    </TableCell>

                    <TableCell>
                      <Box>
                        <Typography variant="body2" fontWeight="medium">
                          {formatDate(reservation.jour)}
                        </Typography>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                          <ScheduleIcon fontSize="small" color="action" />
                          <Typography variant="body2" color="text.secondary">
                            {reservation.creneau}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>

                    <TableCell>
                      <Box>
                        <Typography variant="body2" fontWeight="bold" color="primary">
                          {parseFloat(reservation.prixTotal).toFixed(2)} dt
                        </Typography>
                        {reservation.avance > 0 && (
                          <Typography variant="caption" color="text.secondary">
                            Avance: {parseFloat(reservation.avance).toFixed(2)} dt
                          </Typography>
                        )}
                      </Box>
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={getStatusLabel(reservation.statut)}
                        size="small"
                        color={getStatusColor(reservation.statut)}
                        variant={reservation.statut === "en attente" ? "outlined" : "filled"}
                      />
                    </TableCell>

                    <TableCell>
                      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
                        {/* <IconButton
                          onClick={() => onEdit && onEdit(reservation)}
                          color="primary"
                          size="small"
                          sx={{ 
                            bgcolor: alpha(theme.palette.primary.main, 0.1),
                            '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.2) }
                          }}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton> */}
                        <IconButton
                          onClick={() => onDelete && onDelete(reservation.id)}
                          color="error"
                          size="small"
                          sx={{
                            bgcolor: alpha(theme.palette.error.main, 0.1),
                            '&:hover': { bgcolor: alpha(theme.palette.error.main, 0.2) }
                          }}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      ) : (
        <Box sx={{
          textAlign: "center",
          py: 8,
          background: alpha(theme.palette.primary.main, 0.02),
          borderRadius: 3
        }}>
          <SearchIcon sx={{ fontSize: 60, color: "text.secondary", mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            Aucune réservation trouvée
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Aucune réservation n'a été trouvée dans le système
          </Typography>
        </Box>
      )}
    </Paper>
  );
};

export default ReservationTable;