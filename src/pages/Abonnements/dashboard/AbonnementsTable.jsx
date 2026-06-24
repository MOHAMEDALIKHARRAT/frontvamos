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
  Dialog,
  Button,
  Tooltip
} from "@mui/material";
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  School as SchoolIcon,
  Search as SearchIcon,
  Print as PrintIcon,
  PictureAsPdf as PdfIcon,
  Person as PersonIcon,
  CalendarToday as CalendarIcon,
  AttachMoney as MoneyIcon,
  Payment as PaymentIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Download as DownloadIcon,
  MoreVert as MoreVertIcon,
  Visibility as VisibilityIcon
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";

// Composants enfants
import StatusChip from "./StatusChip";
import PaymentChip from "./PaymentChip";
import ImprimerAbonnement from "./ImprimerAbonnement";
import AbonnementDetailsModal from "./AbonnementDetailsModal";

const AbonnementsTable = ({
  abonnements,
  loading,
  adherents,
  cours,
  onDelete,
  onEdit,
  loadMore,
  hasMore
}) => {
  const theme = useTheme();
  const [printModalOpen, setPrintModalOpen] = React.useState(false);
  const [detailsModalOpen, setDetailsModalOpen] = React.useState(false);
  const [selectedAbonnementId, setSelectedAbonnementId] = React.useState(null);
  const [selectedAbonnementDetails, setSelectedAbonnementDetails] = React.useState(null);
  const navigate = useNavigate();

  // Ref pour l'élément sentinelle (scroll infini)
  const loaderRef = React.useRef(null);

  React.useEffect(() => {
    if (!loaderRef.current) return;

    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasMore) {
        loadMore();
      }
    }, { threshold: 0.1 });

    observer.observe(loaderRef.current);

    return () => {
      if (loaderRef.current) observer.unobserve(loaderRef.current);
    };
  }, [loadMore, hasMore]);


  // Trier les abonnements par date de création (du plus récent au plus ancien)
  const sortedAbonnements = React.useMemo(() => {
    return [...abonnements].sort((a, b) => {
      const dateA = new Date(a.created_at || a.date_creation || 0);
      const dateB = new Date(b.created_at || b.date_creation || 0);
      return dateB - dateA;
    });
  }, [abonnements]);

  const getAdherentName = (id) => {
    const adherent = adherents.find((a) => a.id === id);
    return adherent ? `${adherent.nom} ${adherent.prenom}` : "Inconnu";
  };

  const getAdherent = (id) => {
    return adherents.find((a) => a.id === id);
  };

  const getCoursName = (id) => {
    const cour = cours.find((c) => c.id === id);
    return cour ? cour.nom : "Inconnu";
  };



  const formatDate = (dateString) => {
    try {
      return new Date(dateString).toLocaleDateString('fr-FR');
    } catch {
      return dateString;
    }
  };

  const formatDateTime = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('fr-FR') + ' ' + date.toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateString;
    }
  };

  const handlePrintClick = (abonnement) => {
    setSelectedAbonnementId(abonnement.id);
    setPrintModalOpen(true);
  };

  const handleClosePrintModal = () => {
    setPrintModalOpen(false);
    setSelectedAbonnementId(null);
  };

  const handleDetailsClick = (abonnement) => {
    setSelectedAbonnementDetails(abonnement);
    setDetailsModalOpen(true);
  };

  const handleCloseDetailsModal = () => {
    setDetailsModalOpen(false);
    setSelectedAbonnementDetails(null);
  };

  const handleExportCSV = () => {
    // En-têtes du CSV
    const headers = [
      "Adhérent",
      "Type d'abonnement",
      "Date de début",
      "Date de fin",
      "Activités",
      "École/Groupe",
      "Prix TTC (dt)",
      "Remise (%)",
      "Avance (dt)",
      "Type de paiement",
      "Statut",
      "Date de création"
    ];

    // Mapper les données
    const csvRows = sortedAbonnements.map(abonnement => {
      const isExpired = new Date(abonnement.date_fin) < new Date();
      const status = isExpired ? "Expiré" : "Actif";

      const uniqueActivities = new Set();
      let ecoleInfo = "";
      let groupeInfo = "";

      if (abonnement.details && abonnement.details.length > 0) {
        abonnement.details.forEach(detail => {
          if (detail.ecole_nom) uniqueActivities.add(detail.ecole_nom);
        });

        if (abonnement.details.length === 1) {
          ecoleInfo = abonnement.details[0].ecole_nom || "Inconnu";
          groupeInfo = abonnement.details[0].groupe_nom || "Inconnu";
        } else {
          ecoleInfo = "Multiple";
          groupeInfo = "Multiple";
        }
      } else {
        if (abonnement.nombre_activiter) {
          uniqueActivities.add(`${abonnement.nombre_activiter} activité(s)`);
        }
        ecoleInfo = abonnement.pack_adherents?.[0]?.ecole_nom || "Inconnu";
        groupeInfo = abonnement.pack_adherents?.[0]?.groupe_nom || "Inconnu";
      }

      return [
        getAdherentName(abonnement.adherent_id),
        `"${abonnement.nom_pack_categorie || ""}"`,
        formatDate(abonnement.date_debut),
        formatDate(abonnement.date_fin),
        `"${Array.from(uniqueActivities).join(', ')}"`,
        `"${ecoleInfo} / ${groupeInfo}"`,
        parseFloat(abonnement.prix_ttc || 0).toFixed(2),
        parseFloat(abonnement.remise || 0).toFixed(2),
        parseFloat(abonnement.avance_paiement || 0).toFixed(2),
        abonnement.type_paiement || "N/A",
        status,
        formatDateTime(abonnement.created_at)
      ].join(",");
    });

    // Assembler le contenu du CSV
    const csvContent = "\uFEFF" + [headers.join(","), ...csvRows].join("\n");

    // Créer un blob et déclencher le téléchargement
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `abonnements_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading && abonnements.length === 0) {
    return (
      <Box sx={{
        display: "flex",
        justifyContent: "center",
        py: 8,
        borderRadius: 3,
        bgcolor: '#fff',
        border: '2px solid #000'
      }}>
        <CircularProgress size={50} thickness={4} sx={{ color: "#d4af37" }} />
      </Box>
    );
  }

  return (
    <>
      <Paper
        elevation={0}
        sx={{
          p: 0,
          borderRadius: 3,
          border: '2px solid #000',
          bgcolor: '#fff',
          overflow: 'hidden',
          position: 'relative'
        }}
      >
        {/* Bandeau d'en-tête */}
        <Box sx={{
          p: 2,
          bgcolor: '#000',
          color: '#fff',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '2px solid #d4af37'
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <PersonIcon sx={{ color: '#d4af37', fontSize: 28 }} />
            <Box>
              <Typography variant="h6" fontWeight="700">
                Liste des Abonnements
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.8 }}>
                {sortedAbonnements.length} abonnement(s) trouvé(s)
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Button
              variant="outlined"
              startIcon={<DownloadIcon />}
              onClick={handleExportCSV}
              size="small"
              sx={{
                borderColor: '#d4af37',
                color: '#fff !important',
                fontWeight: '600',
                borderRadius: 2,
                '&:hover': {
                  borderColor: '#b8941f',
                  bgcolor: 'rgba(212,175,55,0.05)'
                }
              }}
            >
              Exporter
            </Button>
          </Box>
        </Box>

        {sortedAbonnements.length > 0 ? (
          <TableContainer sx={{ height: 600, overflow: 'auto' }}>
            <Table stickyHeader>
              <TableHead>
                <TableRow
                  sx={{
                    background: '#000',
                    '& th': {
                      color: '#000000ff',
                      fontWeight: 'bold',
                      fontSize: '0.9rem',
                      py: 2,
                      paddingLeft: "20px",
                      borderBottom: '2px solid #d4af37',
                      textAlign: "start"
                    }
                  }}
                >
                  {[
                    "Adhérent",
                    "Période",
                    "Activités",
                    "École/Groupe",
                    "Prix",
                    "Paiement",
                    "Statut",
                    "Créé le",
                    "Actions",
                  ].map((header) => (
                    <TableCell
                      key={header}
                      sx={{
                        whiteSpace: 'nowrap',
                        ...(header === "Actions" ? { width: "180px" } : {}),
                        ...(header === "Créé le" ? { width: "140px" } : {})
                      }}
                    >
                      {header}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {sortedAbonnements.map((abonnement, index) => {
                  const isExpired = new Date(abonnement.date_fin) < new Date();

                  const uniqueActivities = new Set();
                  let ecoleInfo = "Multiple";
                  let groupeInfo = "Multiple";

                  if (abonnement.details && abonnement.details.length > 0) {
                    abonnement.details.forEach(detail => {
                      if (detail.ecole_nom) uniqueActivities.add(detail.ecole_nom);
                    });

                    if (abonnement.details.length === 1) {
                      ecoleInfo = abonnement.details[0].ecole_nom || "Inconnu";
                      groupeInfo = abonnement.details[0].groupe_nom || "Inconnu";
                    }
                  } else {
                    if (abonnement.nombre_activiter) {
                      uniqueActivities.add(`${abonnement.nombre_activiter} activité(s)`);
                    }
                    ecoleInfo = abonnement.pack_adherents?.[0]?.ecole_nom || "Inconnu";
                    groupeInfo = abonnement.pack_adherents?.[0]?.groupe_nom || "Inconnu";
                  }

                  // Filtrer les adhérents du pack (exclure l'adhérent principal)
                  const subAdherents = (abonnement.pack_adherents || []).filter(
                    pa => pa.adherent_id !== abonnement.adherent_id
                  );

                  return (
                    <React.Fragment key={abonnement.id}>
                      <TableRow
                        hover
                        onClick={() => navigate(`/profile/${abonnement.adherent_id}`)}
                        sx={{
                          '&:last-child td, &:last-child th': { border: 0 },
                          ...(isExpired ? {
                            backgroundColor: 'rgba(244, 67, 54, 0.05)',
                            '&:hover': { backgroundColor: 'rgba(244, 67, 54, 0.1)' }
                          } : {}),
                          ...(index === 0 ? {
                            backgroundColor: 'rgba(212,175,55,0.05)',
                            borderLeft: `4px solid #d4af37`,
                            '&:hover': { backgroundColor: 'rgba(212,175,55,0.1)' }
                          } : {
                            backgroundColor: '#fff',
                            '&:hover': { backgroundColor: 'rgba(0,0,0,0.02)' }
                          }),
                          cursor: 'pointer'
                        }}
                      >
                        <TableCell>
                          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                            <Avatar
                              src={getAdherent(abonnement.adherent_id)?.image}
                              sx={{
                                width: 100,
                                height: 100,
                                fontSize: 20,
                                bgcolor: isExpired ? '#f44336' :
                                  index === 0 ? '#d4af37' : '#000',
                                border: '2px solid',
                                borderColor: isExpired ? '#f44336' :
                                  index === 0 ? '#000' : '#d4af37',
                              }}>
                              {getAdherentName(abonnement.adherent_id)
                                .split(" ")
                                .map((n) => n.charAt(0))
                                .join("")}
                            </Avatar>
                            <Box>
                              <Typography variant="subtitle2" fontWeight="600" sx={{ color: '#000' }}>
                                {getAdherentName(abonnement.adherent_id)}
                              </Typography>
                              <Typography variant="caption" sx={{ color: '#666' }}>
                                {abonnement.nom_pack_categorie}
                              </Typography>
                              {subAdherents.length > 0 && (
                                <Chip
                                  label={`+${subAdherents.length} adhérent(s)`}
                                  size="small"
                                  sx={{
                                    height: 18,
                                    fontSize: '0.6rem',
                                    bgcolor: '#d4af37',
                                    color: '#000',
                                    fontWeight: '600',
                                    ml: 1
                                  }}
                                />
                              )}
                            </Box>
                          </Box>
                        </TableCell>

                        <TableCell>
                          <Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                              <CalendarIcon sx={{ fontSize: 14, color: '#d4af37' }} />
                              <Typography variant="body2" fontWeight="600" sx={{ color: '#000' }}>
                                {formatDate(abonnement.date_debut)}
                              </Typography>
                            </Box>
                            <Typography variant="body2" sx={{ color: '#666', ml: 2 }}>
                              au {formatDate(abonnement.date_fin)}
                            </Typography>
                            {/* <Typography variant="caption" sx={{ color: '#666', ml: 2 }}>
                            {abonnement.durer_mois} mois
                          </Typography> */}
                          </Box>
                        </TableCell>

                        <TableCell>
                          <Box>
                            <Typography variant="body2" fontWeight="500" sx={{ color: '#000' }}>
                              {uniqueActivities.size > 0 ? Array.from(uniqueActivities).join(', ') : 'Aucune'}
                            </Typography>
                            {abonnement.details && (
                              <Chip
                                label={`${abonnement.details.length} adhérent(s)`}
                                size="small"
                                sx={{
                                  height: 20,
                                  fontSize: '0.65rem',
                                  bgcolor: '#000',
                                  color: '#fff',
                                  mt: 0.5
                                }}
                              />
                            )}
                          </Box>
                        </TableCell>

                        <TableCell>
                          <Box>
                            <Typography variant="body2" sx={{ color: '#000', fontWeight: '500' }}>
                              {ecoleInfo}
                            </Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
                              <SchoolIcon sx={{ fontSize: 12, color: '#666' }} />
                              <Typography variant="caption" sx={{ color: '#666' }}>
                                {groupeInfo}
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>

                        <TableCell>
                          <Box>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                              <MoneyIcon sx={{ fontSize: 16, color: '#d4af37' }} />
                              <Typography variant="body2" fontWeight="bold" sx={{ color: '#000' }}>
                                {parseFloat(abonnement.prix_ttc || 0).toFixed(2)} dt
                              </Typography>
                              {index === 0 && (
                                <Chip
                                  label="Nouveau"
                                  size="small"
                                  sx={{
                                    height: 20,
                                    fontSize: '0.7rem',
                                    bgcolor: '#d4af37',
                                    color: '#000',
                                    fontWeight: '600',
                                    ml: 1
                                  }}
                                />
                              )}
                            </Box>
                            {abonnement.remise > 0 && (
                              <Typography variant="caption" sx={{ color: '#d4af37', display: 'block', mt: 0.5 }}>
                                Remise: {(() => {
                                  const finalPrice = parseFloat(abonnement.prix_ttc || 0);
                                  const percent = parseFloat(abonnement.remise || 0);
                                  if (finalPrice <= 0 || percent <= 0 || percent >= 100) return "0.00";
                                  const prixInitial = finalPrice / (1 - percent / 100);
                                  const montantRemise = prixInitial - finalPrice;
                                  return (Math.round(montantRemise * 100) / 100).toFixed(2);
                                })()} dt
                              </Typography>
                            )}
                            {abonnement.avance_paiement > 0 && (
                              <Typography variant="caption" sx={{
                                color: '#000',
                                display: 'block',
                                fontWeight: '500',
                                bgcolor: 'rgba(212,175,55,0.1)',
                                px: 1,
                                py: 0.2,
                                borderRadius: 1,
                                mt: 0.5
                              }}>
                                Avance: {parseFloat(abonnement.avance_paiement).toFixed(2)} dt
                              </Typography>
                            )}
                          </Box>
                        </TableCell>

                        <TableCell>
                          <PaymentChip type={abonnement.type_paiement} />
                        </TableCell>

                        <TableCell>
                          <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center' }}>
                            {isExpired ? (
                              <>
                                <CancelIcon sx={{ fontSize: 16, color: '#f44336' }} />
                                <Typography variant="caption" sx={{ color: '#f44336', fontWeight: '600' }}>
                                  Expiré
                                </Typography>
                              </>
                            ) : (
                              <>
                                <CheckCircleIcon sx={{ fontSize: 16, color: '#000' }} />
                                <Typography variant="caption" sx={{ color: '#000', fontWeight: '600' }}>
                                  Actif
                                </Typography>
                              </>
                            )}
                          </Box>
                          {abonnement.details && abonnement.details.length > 1 && (
                            <Chip
                              label={`Pack (${abonnement.details.length})`}
                              size="small"
                              sx={{
                                height: 20,
                                fontSize: '0.65rem',
                                bgcolor: '#000',
                                color: '#fff',
                                mt: 0.5
                              }}
                            />
                          )}
                        </TableCell>

                        <TableCell>
                          <Typography variant="body2" sx={{ color: '#666' }}>
                            {formatDate(abonnement.created_at)}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Box sx={{ display: "flex", gap: 0.5 }}>
                            <Tooltip title="Modifier">
                              <IconButton
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onEdit(abonnement);
                                }}
                                size="small"
                                sx={{
                                  bgcolor: 'rgba(0,0,0,0.05)',
                                  color: '#000',
                                  border: '1px solid rgba(0,0,0,0.1)',
                                  '&:hover': {
                                    bgcolor: 'rgba(0,0,0,0.1)',
                                    transform: 'scale(1.05)'
                                  },
                                  transition: 'all 0.2s'
                                }}
                              >
                                <EditIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>

                            <Tooltip title="Détails">
                              <IconButton
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDetailsClick(abonnement);
                                }}
                                size="small"
                                sx={{
                                  bgcolor: 'rgba(0,0,0,0.05)',
                                  color: '#000',
                                  border: '1px solid rgba(0,0,0,0.1)',
                                  '&:hover': {
                                    bgcolor: 'rgba(0,0,0,0.1)',
                                    transform: 'scale(1.05)'
                                  },
                                  transition: 'all 0.2s'
                                }}
                              >
                                <VisibilityIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>

                            <Tooltip title="Imprimer">
                              <IconButton
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handlePrintClick(abonnement);
                                }}
                                size="small"
                                sx={{
                                  bgcolor: 'rgba(212,175,55,0.1)',
                                  color: '#d4af37',
                                  border: '1px solid rgba(212,175,55,0.3)',
                                  '&:hover': {
                                    bgcolor: 'rgba(212,175,55,0.2)',
                                    transform: 'scale(1.05)'
                                  },
                                  transition: 'all 0.2s'
                                }}
                              >
                                <PrintIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>

                            <Tooltip title="Supprimer">
                              <IconButton
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onDelete(abonnement.id);
                                }}
                                size="small"
                                sx={{
                                  bgcolor: 'rgba(0,0,0,0.05)',
                                  color: '#000',
                                  border: '1px solid rgba(0,0,0,0.1)',
                                  '&:hover': {
                                    bgcolor: 'rgba(0,0,0,0.1)',
                                    transform: 'scale(1.05)'
                                  },
                                  transition: 'all 0.2s'
                                }}
                              >
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        </TableCell>
                      </TableRow>

                      {/* Sous-lignes pour les adhérents du pack */}
                      {subAdherents.map((pa, subIndex) => (
                        <TableRow
                          key={`${abonnement.id}-sub-${pa.adherent_id}-${subIndex}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/profile/${pa.adherent_id}`);
                          }}
                          sx={{
                            backgroundColor: 'rgba(212,175,55,0.04)',
                            '&:hover': { backgroundColor: 'rgba(212,175,55,0.1)' },
                            cursor: 'pointer',
                            borderLeft: '4px solid rgba(212,175,55,0.3)',
                          }}
                        >
                          <TableCell sx={{ py: 1, pl: 4 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Box sx={{
                                width: 2,
                                height: 30,
                                bgcolor: '#d4af37',
                                borderRadius: 1,
                                mr: 0.5
                              }} />
                              <Avatar
                                src={pa.adherent_image}
                                sx={{
                                  width: 32,
                                  height: 32,
                                  fontSize: 12,
                                  bgcolor: 'rgba(212,175,55,0.2)',
                                  color: '#000',
                                  border: '1px solid #d4af37',
                                }}
                              >
                                {(pa.adherent_nom || '').charAt(0)}{(pa.adherent_prenom || '').charAt(0)}
                              </Avatar>
                              <Box>
                                <Typography variant="caption" fontWeight="600" sx={{ color: '#333', display: 'block' }}>
                                  {pa.adherent_nom} {pa.adherent_prenom}
                                </Typography>
                                <Typography variant="caption" sx={{ color: '#888', fontSize: '0.65rem' }}>
                                  Membre du pack
                                </Typography>
                              </Box>
                            </Box>
                          </TableCell>
                          <TableCell sx={{ py: 1 }} />
                          <TableCell sx={{ py: 1 }} />
                          <TableCell sx={{ py: 1 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <SchoolIcon sx={{ fontSize: 12, color: '#d4af37' }} />
                              <Typography variant="caption" sx={{ color: '#666' }}>
                                {pa.ecole_nom || '—'} / {pa.groupe_nom || '—'}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell sx={{ py: 1 }} />
                          <TableCell sx={{ py: 1 }} />
                          <TableCell sx={{ py: 1 }} />
                          <TableCell sx={{ py: 1 }} />
                          <TableCell sx={{ py: 1 }} />
                        </TableRow>
                      ))}
                    </React.Fragment>
                  );
                })}
              </TableBody>
            </Table>

            {/* Sentinelle pour le scroll infini */}
            {hasMore && (
              <Box
                ref={loaderRef}
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  py: 3,
                  width: '100%'
                }}
              >
                <CircularProgress size={30} thickness={4} sx={{ color: "#d4af37" }} />
              </Box>
            )}
            {!hasMore && sortedAbonnements.length > 0 && (
              <Box sx={{ p: 2, textAlign: 'center', bgcolor: 'rgba(0,0,0,0.02)' }}>
                <Typography variant="caption" sx={{ color: '#666', fontStyle: 'italic' }}>
                  Fin de la liste
                </Typography>
              </Box>
            )}
          </TableContainer>
        ) : (
          <Box sx={{
            textAlign: "center",
            py: 8,
            bgcolor: '#fff',
            borderRadius: 3
          }}>
            <SearchIcon sx={{
              fontSize: 80,
              color: '#d4af37',
              mb: 2,
              opacity: 0.7
            }} />
            <Typography variant="h6" sx={{ color: '#000', fontWeight: '600', mb: 1 }}>
              Aucun abonnement trouvé
            </Typography>
            <Typography variant="body2" sx={{ color: '#666', maxWidth: 400, mx: 'auto' }}>
              Essayez de modifier vos critères de recherche ou créez un nouvel abonnement
            </Typography>
          </Box>
        )}


      </Paper>

      {/* Modal d'impression */}
      <ImprimerAbonnement
        abonnementId={selectedAbonnementId}
        paymentTypes={[
          { value: "espece", label: "Espèce" },
          { value: "cheque", label: "Chèque" },
          { value: "carte", label: "Carte bancaire" },
          { value: "virement", label: "Virement" }
        ]}
        open={printModalOpen}
        onClose={handleClosePrintModal}
      />

      <AbonnementDetailsModal
        open={detailsModalOpen}
        onClose={handleCloseDetailsModal}
        abonnement={selectedAbonnementDetails}
        adherents={adherents}
        cours={cours}
      />
    </>
  );
};

export default AbonnementsTable;