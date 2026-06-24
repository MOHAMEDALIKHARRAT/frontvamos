// components/ModalePaiement.jsx
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";



// Liste des banques tunisiennes
const BANQUES_TUNISIENNES = [
  "Banque Centrale de Tunisie",
  "Banque de Tunisie",
  "Société Tunisienne de Banque",
  "Banque Internationale Arabe de Tunisie",
  "Amen Bank",
  "Banque de l'Habitat",
  "Arab Tunisian Bank",
  "Banque Nationale Agricole",
  "Union Internationale de Banques",
  "Banque de Tunisie et des Emirats",
  "Attijari Bank",
  "Banque de Financement des Petites et Moyennes Entreprises",
  "Al Baraka Bank",
  "Banque Zitouna",
  "Qatar National Bank",
  "Stusid Bank",
  "Tunisian Saudi Bank",
  "Tunisian Kuwaiti Bank",
  "Tunisian Libyan Bank",
  "Banque de Cooperation du Maghreb Arabe",
  "Banque Tuniso-Koweitienne",
  "Banque de Tunisie et du Golfe"
];

const ModalePaiement = ({ isOpen, onClose, abonnementId, onPaiementSuccess, paymentToEdit = null }) => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem('authToken');
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    type_paiement_verse: "espece",
    montant_verse: "",
    banque: "",
    numero_compte: "",
    details_versement: ""
  });
  const [numeroCompteError, setNumeroCompteError] = useState("");

  // Styles pour les couleurs
  const styles = {
    primary: {
      color: "#D9D932", // Jaune principal
      hover: "#C4C42D", // Jaune plus foncé pour hover
      light: "#F0F0A3", // Jaune très clair pour arrière-plans
      dark: "#A5A528"   // Jaune foncé
    },
    neutral: {
      black: "#000000",
      white: "#FFFFFF",
      gray100: "#F5F5F5",
      gray200: "#E5E5E5",
      gray300: "#D4D4D4",
      gray400: "#A3A3A3",
      gray500: "#737373",
      gray600: "#525252",
      gray700: "#404040",
      gray800: "#262626"
    }
  };

  // Réinitialiser le formulaire quand la modale s'ouvre
  useEffect(() => {
    if (isOpen) {
      if (paymentToEdit) {
        setFormData({
          type_paiement_verse: paymentToEdit.type_paiement_verse || "espece",
          montant_verse: paymentToEdit.montant_verse,
          banque: paymentToEdit.banque || "",
          numero_compte: paymentToEdit.numero_compte || "",
          details_versement: paymentToEdit.details_versement || ""
        });
      } else {
        setFormData({
          type_paiement_verse: "espece",
          montant_verse: "",
          banque: "",
          numero_compte: "",
          details_versement: ""
        });
      }
      setNumeroCompteError("");
    }
  }, [isOpen, paymentToEdit]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Valider le numéro de compte en temps réel
    if (field === "numero_compte") {
      validateNumeroCompte(value);
    }
  };

  // Validation du numéro de compte/chèque
  const validateNumeroCompte = (value) => {
    if (!value) {
      setNumeroCompteError("");
      return true;
    }

    // N'autoriser que les chiffres
    const cleanedValue = value.replace(/\D/g, '');

    // Vérifier la longueur (max 7 chiffres)
    if (cleanedValue.length > 7) {
      setNumeroCompteError("Le numéro ne doit pas dépasser 7 chiffres");
      return false;
    }

    // Vérifier que c'est bien un nombre
    if (isNaN(cleanedValue)) {
      setNumeroCompteError("Le numéro doit contenir uniquement des chiffres");
      return false;
    }

    setNumeroCompteError("");
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!abonnementId) {
      alert("Aucun abonnement sélectionné");
      return;
    }

    if (!formData.montant_verse || parseFloat(formData.montant_verse) <= 0) {
      alert("Veuillez saisir un montant valide");
      return;
    }

    // Valider le numéro de compte avant soumission
    if (formData.numero_compte && !validateNumeroCompte(formData.numero_compte)) {
      alert("Veuillez corriger le numéro de compte/chèque");
      return;
    }

    setLoading(true);
    try {
      // Nettoyer le numéro de compte (supprimer les caractères non numériques)
      const numeroCompteNettoye = formData.numero_compte ? formData.numero_compte.replace(/\D/g, '') : null;

      let response;
      if (paymentToEdit) {
        // Appeler la route de modification
        response = await fetch(`${API_BASE_URL}/abnmts/versements/${paymentToEdit.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            montant_verse: parseFloat(formData.montant_verse),
            type_paiement_verse: formData.type_paiement_verse,
            banque: formData.banque || null,
            numero_compte: numeroCompteNettoye || null,
            details_versement: formData.details_versement || null
          }),
        });
      } else {
        // Appeler la route de création
        response = await fetch(`${API_BASE_URL}/abnmts/enregistrer-versement`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            abnmt_id: abonnementId,
            montant_verse: parseFloat(formData.montant_verse),
            type_paiement_verse: formData.type_paiement_verse,
            banque: formData.banque || null,
            numero_compte: numeroCompteNettoye || null,
            details_versement: formData.details_versement || null
          }),
        });
      }

      const data = await response.json();

      if (response.ok) {
        alert(paymentToEdit ? "Paiement modifié avec succès" : "Paiement ajouté avec succès à l'historique");

        // Appeler le callback si fourni
        if (onPaiementSuccess) {
          onPaiementSuccess(data.data);
          location.reload()
        }

        onClose();
      } else {
        alert(`Erreur: ${data.message}`);
      }
    } catch (error) {
      console.error("Erreur lors de l'ajout du paiement:", error);
      alert("Erreur lors de l'ajout du paiement");
    } finally {
      setLoading(false);
    }
  };

  const handleNumeroCompteChange = (e) => {
    const value = e.target.value;

    // N'autoriser que les chiffres et limiter à 7 caractères
    const cleanedValue = value.replace(/\D/g, '').slice(0, 7);

    handleInputChange("numero_compte", cleanedValue);
  };

  const handleClose = () => {
    setFormData({
      type_paiement_verse: "espece",
      montant_verse: "",
      banque: "",
      numero_compte: "",
      details_versement: ""
    });
    setNumeroCompteError("");
    onClose();
  };

  // Vérifier si le formulaire est valide
  const isFormValid = () => {
    return formData.montant_verse &&
      parseFloat(formData.montant_verse) > 0 &&
      !numeroCompteError;
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md" style={{
        backgroundColor: styles.neutral.white,
        borderColor: styles.primary.light,
        borderWidth: '2px',
        borderRadius: '12px',
        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)'
      }}>
        <DialogHeader>
          <DialogTitle style={{
            color: styles.primary.dark,
            fontSize: '1.5rem',
            fontWeight: '700',
            borderBottom: `2px solid ${styles.primary.light}`,
            paddingBottom: '12px'
          }}>
            {paymentToEdit ? "Modifier le paiement" : "Ajouter un paiement"}
          </DialogTitle>
          <p style={{
            color: styles.neutral.gray600,
            fontSize: '0.875rem',
            marginTop: '8px',
            backgroundColor: styles.primary.light,
            padding: '8px 12px',
            borderRadius: '6px',
            fontWeight: '500'
          }}>
            Abonnement
          </p>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4" style={{ padding: '16px 0' }}>
          <div className="space-y-2">
            <Label htmlFor="type_paiement_verse" style={{
              color: styles.neutral.gray800,
              fontWeight: '600',
              fontSize: '0.95rem'
            }}>
              Type de paiement
            </Label>
            <Select
              value={formData.type_paiement_verse}
              onValueChange={(value) => handleInputChange("type_paiement_verse", value)}
            >
              <SelectTrigger style={{
                borderColor: styles.neutral.gray300,
                backgroundColor: styles.neutral.white,
                borderRadius: '8px',
                padding: '10px 16px',
                transition: 'all 0.2s ease',
                borderWidth: '2px'
              }}>
                <SelectValue placeholder="Sélectionner un type de paiement" />
              </SelectTrigger>
              <SelectContent style={{
                backgroundColor: styles.neutral.white,
                borderColor: styles.primary.color,
                borderWidth: '2px',
                borderRadius: '8px',
                boxShadow: '0 4px 12px rgba(217, 217, 50, 0.15)'
              }}>
                <SelectItem value="espece" style={{
                  padding: '10px 16px',
                  borderRadius: '6px',
                  margin: '2px 0',
                  transition: 'all 0.2s ease',
                  _hover: {
                    backgroundColor: styles.primary.light,
                    color: styles.primary.dark
                  }
                }}>Espèce</SelectItem>
                <SelectItem value="cheque" style={{
                  padding: '10px 16px',
                  borderRadius: '6px',
                  margin: '2px 0',
                  transition: 'all 0.2s ease',
                  _hover: {
                    backgroundColor: styles.primary.light,
                    color: styles.primary.dark
                  }
                }}>Chèque</SelectItem>
                <SelectItem value="virement" style={{
                  padding: '10px 16px',
                  borderRadius: '6px',
                  margin: '2px 0',
                  transition: 'all 0.2s ease',
                  _hover: {
                    backgroundColor: styles.primary.light,
                    color: styles.primary.dark
                  }
                }}>Virement</SelectItem>
                <SelectItem value="carte" style={{
                  padding: '10px 16px',
                  borderRadius: '6px',
                  margin: '2px 0',
                  transition: 'all 0.2s ease',
                  _hover: {
                    backgroundColor: styles.primary.light,
                    color: styles.primary.dark
                  }
                }}>TPE</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="montant_verse" style={{
              color: styles.neutral.gray800,
              fontWeight: '600',
              fontSize: '0.95rem'
            }}>
              Montant (dt)
            </Label>
            <Input
              id="montant_verse"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              value={formData.montant_verse}
              onChange={(e) => handleInputChange("montant_verse", e.target.value)}
              required
              style={{
                borderColor: styles.neutral.gray300,
                backgroundColor: styles.neutral.white,
                borderRadius: '8px',
                padding: '10px 16px',
                transition: 'all 0.2s ease',
                borderWidth: '2px',
                _focus: {
                  borderColor: styles.primary.color,
                  boxShadow: `0 0 0 3px ${styles.primary.light}`
                }
              }}
            />
          </div>

          {(formData.type_paiement_verse === "cheque" || formData.type_paiement_verse === "virement" || formData.type_paiement_verse === "carte") && (
            <>
              <div className="space-y-2">
                <Label htmlFor="banque" style={{
                  color: styles.neutral.gray800,
                  fontWeight: '600',
                  fontSize: '0.95rem'
                }}>
                  Banque
                </Label>
                <Select
                  value={formData.banque}
                  onValueChange={(value) => handleInputChange("banque", value)}
                >
                  <SelectTrigger style={{
                    borderColor: styles.neutral.gray300,
                    backgroundColor: styles.neutral.white,
                    borderRadius: '8px',
                    padding: '10px 16px',
                    transition: 'all 0.2s ease',
                    borderWidth: '2px'
                  }}>
                    <SelectValue placeholder="Sélectionner une banque" />
                  </SelectTrigger>
                  <SelectContent style={{
                    backgroundColor: styles.neutral.white,
                    borderColor: styles.primary.color,
                    borderWidth: '2px',
                    borderRadius: '8px',
                    boxShadow: '0 4px 12px rgba(217, 217, 50, 0.15)',
                    maxHeight: '300px'
                  }}>
                    {BANQUES_TUNISIENNES.map((banque) => (
                      <SelectItem key={banque} value={banque} style={{
                        padding: '10px 16px',
                        borderRadius: '6px',
                        margin: '2px 0',
                        transition: 'all 0.2s ease',
                        _hover: {
                          backgroundColor: styles.primary.light,
                          color: styles.primary.dark
                        }
                      }}>
                        {banque}
                      </SelectItem>
                    ))}
                    <SelectItem value="autre" style={{
                      padding: '10px 16px',
                      borderRadius: '6px',
                      margin: '2px 0',
                      transition: 'all 0.2s ease',
                      borderTop: `1px solid ${styles.neutral.gray200}`,
                      _hover: {
                        backgroundColor: styles.primary.light,
                        color: styles.primary.dark
                      }
                    }}>Autre banque</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Champ pour "autre banque" */}
              {formData.banque === "autre" && (
                <div className="space-y-2">
                  <Label htmlFor="autre_banque" style={{
                    color: styles.neutral.gray800,
                    fontWeight: '600',
                    fontSize: '0.95rem'
                  }}>
                    Nom de la banque
                  </Label>
                  <Input
                    id="autre_banque"
                    type="text"
                    placeholder="Préciser le nom de la banque"
                    value={formData.banque}
                    onChange={(e) => handleInputChange("banque", e.target.value)}
                    style={{
                      borderColor: styles.neutral.gray300,
                      backgroundColor: styles.neutral.white,
                      borderRadius: '8px',
                      padding: '10px 16px',
                      transition: 'all 0.2s ease',
                      borderWidth: '2px',
                      _focus: {
                        borderColor: styles.primary.color,
                        boxShadow: `0 0 0 3px ${styles.primary.light}`
                      }
                    }}
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="numero_compte" style={{
                  color: styles.neutral.gray800,
                  fontWeight: '600',
                  fontSize: '0.95rem'
                }} className="flex items-center">
                  Numéro de compte/Chèque
                  <span style={{
                    color: styles.neutral.gray500,
                    fontSize: '0.75rem',
                    marginLeft: '4px'
                  }}>
                    ({formData.numero_compte ? formData.numero_compte.length : 0}/7 chiffres)
                  </span>
                </Label>
                <Input
                  id="numero_compte"
                  type="text"
                  placeholder="Numéro de compte ou de chèque (max 7 chiffres)"
                  value={formData.numero_compte}
                  onChange={handleNumeroCompteChange}
                  className={numeroCompteError ? "border-red-500" : ""}
                  maxLength={7}
                  style={{
                    borderColor: numeroCompteError ? '#EF4444' : styles.neutral.gray300,
                    backgroundColor: styles.neutral.white,
                    borderRadius: '8px',
                    padding: '10px 16px',
                    transition: 'all 0.2s ease',
                    borderWidth: '2px',
                    _focus: {
                      borderColor: numeroCompteError ? '#EF4444' : styles.primary.color,
                      boxShadow: numeroCompteError ? '0 0 0 3px rgba(239, 68, 68, 0.1)' : `0 0 0 3px ${styles.primary.light}`
                    }
                  }}
                />
                {numeroCompteError && (
                  <div style={{
                    color: '#EF4444',
                    fontSize: '0.875rem',
                    marginTop: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    backgroundColor: '#FEF2F2',
                    padding: '8px 12px',
                    borderRadius: '6px',
                    border: '1px solid #FECACA'
                  }}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {numeroCompteError}
                  </div>
                )}
                <div style={{
                  color: styles.neutral.gray500,
                  fontSize: '0.75rem',
                  marginTop: '4px'
                }}>
                  Chiffres uniquement, maximum 7 caractères
                </div>
              </div>
            </>
          )}

          <div className="space-y-2">
            <Label htmlFor="details_versement" style={{
              color: styles.neutral.gray800,
              fontWeight: '600',
              fontSize: '0.95rem'
            }}>
              Détails du paiement
            </Label>
            <Input
              id="details_versement"
              type="text"
              placeholder="Informations supplémentaires (ex: numéro de chèque, référence virement...)"
              value={formData.details_versement}
              onChange={(e) => handleInputChange("details_versement", e.target.value)}
              style={{
                borderColor: styles.neutral.gray300,
                backgroundColor: styles.neutral.white,
                borderRadius: '8px',
                padding: '10px 16px',
                transition: 'all 0.2s ease',
                borderWidth: '2px',
                _focus: {
                  borderColor: styles.primary.color,
                  boxShadow: `0 0 0 3px ${styles.primary.light}`
                }
              }}
            />
          </div>

          <DialogFooter style={{
            marginTop: '24px',
            paddingTop: '16px',
            borderTop: `1px solid ${styles.neutral.gray200}`,
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px'
          }}>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              style={{
                backgroundColor: 'transparent',
                color: styles.neutral.gray700,
                borderColor: styles.neutral.gray300,
                borderRadius: '8px',
                padding: '10px 24px',
                fontWeight: '600',
                transition: 'all 0.2s ease',
                borderWidth: '2px',
                _hover: {
                  backgroundColor: styles.neutral.gray100,
                  borderColor: styles.neutral.gray400
                }
              }}
            >
              Annuler
            </Button>
            <Button
              type="submit"
              disabled={loading || !isFormValid()}
              style={{
                backgroundColor: loading || !isFormValid() ? styles.neutral.gray400 : styles.primary.color,
                color: styles.neutral.white,
                borderRadius: '8px',
                padding: '10px 24px',
                fontWeight: '600',
                transition: 'all 0.2s ease',
                border: 'none',
                _hover: loading || !isFormValid() ? {} : {
                  backgroundColor: styles.primary.hover,
                  transform: 'translateY(-1px)',
                  boxShadow: '0 4px 12px rgba(217, 217, 50, 0.3)'
                },
                _disabled: {
                  opacity: 0.6,
                  cursor: 'not-allowed'
                }
              }}
            >
              {loading ? (paymentToEdit ? "Modification..." : "Ajout...") : (paymentToEdit ? "Modifier" : "Ajouter le paiement")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ModalePaiement;