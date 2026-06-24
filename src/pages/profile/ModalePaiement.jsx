import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, CheckCircle2, Euro, Calendar, Users } from "lucide-react";
import axios from 'axios';

const ModalePaiement = ({ isOpen, onClose, abonnementId }) => {
  const [formData, setFormData] = useState({
    montant: '',
    typePaiement: 'espece',
    banque: '',
    numeroCompte: '',
    details: ''
  });
  const [loading, setLoading] = useState(false);
  const [loadingAbonnement, setLoadingAbonnement] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [abonnementInfo, setAbonnementInfo] = useState(null);
  const token = localStorage.getItem('authToken');


  // Récupérer les informations de l'abonnement
  useEffect(() => {
    if (isOpen && abonnementId) {
      fetchAbonnementInfo();
    }
  }, [isOpen, abonnementId]);

  const fetchAbonnementInfo = async () => {
    try {
      setLoadingAbonnement(true);
      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
      const response = await axios.get(`${API_BASE_URL}/abnmts/${abonnementId}`  , {
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      });
      setAbonnementInfo(response.data);
    } catch (error) {
      console.error('Erreur lors du chargement des informations de l\'abonnement:', error);
      setError('Erreur lors du chargement des informations de l\'abonnement');
    } finally {
      setLoadingAbonnement(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    if (error) setError('');
    if (success) setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!abonnementId) {
      setError('ID abonnement manquant');
      return;
    }

    if (!formData.montant || parseFloat(formData.montant) <= 0) {
      setError('Veuillez saisir un montant valide (supérieur à 0)');
      return;
    }

    // Calculer le reste à payer correctement
    const prixTotal = parseFloat(abonnementInfo.prix_ttc);
    const avanceActuelle = parseFloat(abonnementInfo.avance_paiement || 0);
    const montant = parseFloat(formData.montant);
    const resteAPayer = prixTotal - avanceActuelle;


    // Vérification du montant
    if (montant > resteAPayer) {
      setError(`Le montant (${montant}€) dépasse le reste à payer (${resteAPayer.toFixed(2)}€)`);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
      const response = await axios.post(`${API_BASE_URL}/paiements/ajouter`, {
        abonnementId,
        montant: formData.montant,
        typePaiement: formData.typePaiement,
        banque: formData.banque || null,
        numeroCompte: formData.numeroCompte || null,
        details: formData.details || null
      } , {
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      });

      setSuccess(response.data.message);
       window.location.reload();
      
      // setTimeout(() => {
      //   resetForm();
      //   onClose();
      //   window.location.reload();
      // }, 2000);

    } catch (error) {
      console.error('Erreur lors de l\'ajout du paiement:', error);
      if (error.response?.data?.message) {
        setError(error.response.data.message);
      } else {
        setError('Erreur lors de l\'ajout du paiement');
      }
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      montant: '',
      typePaiement: 'espece',
      banque: '',
      numeroCompte: '',
      details: ''
    });
    setError('');
    setSuccess('');
    setAbonnementInfo(null);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('fr-FR');
  };

  // Calculer le reste à payer
  const getResteAPayer = () => {
    if (!abonnementInfo) return 0;
    const prixTotal = parseFloat(abonnementInfo.prix_ttc);
    const avanceActuelle = parseFloat(abonnementInfo.avance_paiement || 0);
    return (prixTotal - avanceActuelle).toFixed(2);
  };

  const resteAPayer = getResteAPayer();

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Euro className="h-5 w-5" />
            Ajouter un Paiement
          </DialogTitle>
        </DialogHeader>

        {/* Informations sur l'abonnement */}
        {loadingAbonnement ? (
          <div className="bg-gray-50 p-4 rounded-lg mb-4 text-center">
            <p>Chargement des informations de l'abonnement...</p>
          </div>
        ) : abonnementInfo ? (
          <div className="bg-blue-50 p-4 rounded-lg mb-4 border border-blue-200">
            <h4 className="font-semibold text-sm mb-3 text-blue-800">
              Abonnement
            </h4>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4 text-blue-600" />
                <span>Période:</span>
              </div>
              <div className="text-blue-700 font-medium">
                {formatDate(abonnementInfo.date_debut)} - {formatDate(abonnementInfo.date_fin)}
              </div>
              
              <div className="flex items-center gap-1">
                <Users className="h-4 w-4 text-blue-600" />
                <span>Durée:</span>
              </div>
              <div>{abonnementInfo.durer_mois} mois</div>
              
              <div>Total à payer:</div>
              <div className="font-bold text-lg">{parseFloat(abonnementInfo.prix_ttc).toFixed(2)}€</div>
              
              <div>Déjà payé:</div>
              <div className="text-green-600 font-bold text-lg">
                {parseFloat(abonnementInfo.avance_paiement || 0).toFixed(2)}€
              </div>
              
              <div>Reste à payer:</div>
              <div className="text-orange-600 font-bold text-lg">
                {resteAPayer}€
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-yellow-50 p-3 rounded-lg mb-4 border border-yellow-200">
            <p className="text-yellow-800 text-sm">Impossible de charger les informations de l'abonnement</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Montant */}
          <div className="space-y-2">
            <Label htmlFor="montant" className="flex items-center gap-2">
              <Euro className="h-4 w-4" />
              Montant à ajouter (€)
            </Label>
            <Input
              id="montant"
              type="number"
              max={resteAPayer}
              value={formData.montant}
              onChange={(e) => handleInputChange('montant', e.target.value)}
              placeholder={`Maximum: ${resteAPayer}€`}
              required
              className="text-lg font-semibold"
            />
            <p className="text-xs text-gray-500">
              Montant maximum autorisé: <strong className="text-orange-600">{resteAPayer}€</strong>
            </p>
          </div>

          {/* Type de paiement */}
          <div className="space-y-2">
            <Label htmlFor="typePaiement">Type de paiement</Label>
            <Select 
              value={formData.typePaiement} 
              onValueChange={(value) => handleInputChange('typePaiement', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Sélectionnez un type de paiement" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="espece">Espèce</SelectItem>
                <SelectItem value="cheque">Chèque</SelectItem>
                <SelectItem value="virement">Virement</SelectItem>
                <SelectItem value="carte">Carte bancaire</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Champs conditionnels pour chèque/virement */}
          {(formData.typePaiement === 'cheque' || formData.typePaiement === 'virement') && (
            <div className="space-y-3 p-3 bg-gray-50 rounded-lg border">
              <h4 className="font-medium text-sm text-gray-700">Informations bancaires</h4>
              <div className="space-y-2">
                <Label htmlFor="banque">Banque</Label>
                <Input
                  id="banque"
                  value={formData.banque}
                  onChange={(e) => handleInputChange('banque', e.target.value)}
                  placeholder="Nom de la banque"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="numeroCompte">Numéro de compte</Label>
                <Input
                  id="numeroCompte"
                  value={formData.numeroCompte}
                  onChange={(e) => handleInputChange('numeroCompte', e.target.value)}
                  placeholder="Numéro de compte"
                />
              </div>
            </div>
          )}

          {/* Détails */}
          <div className="space-y-2">
            <Label htmlFor="details">Détails supplémentaires (optionnel)</Label>
            <Input
              id="details"
              value={formData.details}
              onChange={(e) => handleInputChange('details', e.target.value)}
              placeholder="Informations complémentaires sur le paiement"
            />
          </div>

          {/* Messages d'erreur/succès */}
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {success && (
            <Alert className="bg-green-50 border-green-200">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">{success}</AlertDescription>
            </Alert>
          )}

          <DialogFooter className="gap-2 sm:gap-0">
            <Button 
              type="button" 
              variant="outline" 
              onClick={handleClose}
              disabled={loading}
            >
              Annuler
            </Button>
            <Button 
              type="submit" 
              disabled={loading || !formData.montant || loadingAbonnement}
              className="bg-blue-600 hover:bg-blue-700 min-w-32"
            >
              {loading ? (
                <>Traitement...</>
              ) : (
                <>Payer {formData.montant || '0'}€</>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ModalePaiement;