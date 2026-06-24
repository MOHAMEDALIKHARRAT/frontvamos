import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Download, CheckCircle, ArrowLeft } from 'lucide-react';
import { generateInvoicePDF } from '@/utils/generateInvoicePDF';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const token = localStorage.getItem('authToken');

const STATUS_VARIANTS = {
  'payée': 'success',
  'impayée': 'destructive',
  'en attente': 'default',
};

const Info = ({ label, value }) => (
  <div>
    <div className="text-sm font-medium text-muted-foreground">{label}</div>
    <div className="text-base">{value ?? '-'}</div>
  </div>
);

const PaymentMethodSelect = ({ value, onChange, onConfirm, isSubmitting }) => (
  <div>
    <div className="text-sm font-medium text-muted-foreground">Mode de Paiement</div>
    <div className="flex items-center gap-2 mt-1">
      <select
        value={value || ''}
        onChange={onChange}
        className="border border-gray-300 rounded-md p-2 text-base text-gray-900 bg-white focus:ring-1 focus:ring-primary focus:border-primary"
      >
        <option value="">Sélectionner</option>
        <option value="Chèque">Chèque</option>
        <option value="Espèces">Espèces</option>
      </select>
      <Button
        onClick={onConfirm}
        disabled={isSubmitting || !value}
        className="gap-2 bg-blue-600 hover:bg-blue-700"
      >
        Confirmer
      </Button>
    </div>
  </div>
);

const LoadingSpinner = () => (
  <div className="text-center text-muted-foreground mt-10">
    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary mx-auto"></div>
    <span>Chargement...</span>
  </div>
);

const ErrorMessage = () => (
  <div className="text-center text-muted-foreground mt-10">
    Facture introuvable.
  </div>
);

const InvoiceDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [invoice, setInvoice] = useState(null);
  const [abonnement, setAbonnement] = useState(null);
  const [reservation, setReservation] = useState(null);
  const [seance, setSeance] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isConfirming, setIsConfirming] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('');
  const [isSubmittingPayment, setIsSubmittingPayment] = useState(false);

  const fetchInvoice = async () => {
    setIsLoading(true);
    try {
      const invoiceResponse = await axios.get(`${API_BASE_URL}/factures/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const invoiceData = invoiceResponse.data;
      if (!invoiceData) {
        throw new Error('Aucune donnée de facture reçue');
      }
      setInvoice(invoiceData);
      setPaymentMethod(invoiceData.mode_paiement || '');

      try {
        const abonnementsResponse = await axios.get(`${API_BASE_URL}/abonnements`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const linkedAbonnement = abonnementsResponse.data.find(
          (abo) => abo.facture?.id === Number(id)
        );
        setAbonnement(linkedAbonnement || null);
      } catch (err) {
        console.error('Erreur lors de la récupération de l\'abonnement:', err);
        toast({
          title: 'Erreur',
          description: 'Impossible de récupérer les détails de l\'abonnement.',
          variant: 'destructive',
        });
      }

      try {
        const seanceResponse = await axios.get(`${API_BASE_URL}/seances/by-facture/${id}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        setSeance(seanceResponse.data.length > 0 ? seanceResponse.data[0] : null);
      } catch (err) {
        console.error('Erreur lors de la récupération de la séance:', err);
        toast({
          title: 'Erreur',
          description: 'Impossible de récupérer les détails de la séance.',
          variant: 'destructive',
        });
      }

      try {
        const reservationResponse = await axios.get(`${API_BASE_URL}/reservations/by-facture/${id}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        setReservation(reservationResponse.data.length > 0 ? reservationResponse.data[0] : null);
      } catch (err) {
        console.error('Erreur lors de la récupération de la réservation:', err);
        toast({
          title: 'Erreur',
          description: 'Impossible de récupérer les détails de la réservation.',
          variant: 'destructive',
        });
      }
    } catch (err) {
      const errorMessage = err.response?.status === 404
        ? 'Facture introuvable.'
        : err.response?.data?.message || 'Impossible de récupérer les détails de la facture.';
      toast({
        title: 'Erreur',
        description: errorMessage,
        variant: 'destructive',
      });
      setInvoice(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoice();
  }, [id]);

  const handleConfirmPayment = async () => {
    if (!invoice) {
      toast({
        title: 'Erreur',
        description: 'Aucune facture disponible pour confirmation.',
        variant: 'destructive',
      });
      return;
    }

    if (!paymentMethod) {
      toast({
        title: 'Erreur',
        description: 'Veuillez sélectionner un mode de paiement avant de confirmer.',
        variant: 'destructive',
      });
      return;
    }

    setIsConfirming(true);
    try {
      // Send both requests concurrently
      await Promise.all([
        axios.put(`${API_BASE_URL}/factures/${id}/payment-method`, {
          mode_paiement: paymentMethod,
        }, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }),
        axios.put(`${API_BASE_URL}/factures/${id}/status`, { statut: 'payée' }
          , {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          }
        ),
      ]);

      toast({
        title: 'Succès',
        description: 'Facture confirmée et mode de paiement mis à jour avec succès.',
      });
      fetchInvoice(); // Refresh invoice data to reflect changes
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Impossible de confirmer la facture ou de mettre à jour le mode de paiement.';
      toast({
        title: 'Erreur',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setIsConfirming(false);
    }
  };

  // Remove handleConfirmPaymentMethod since it's now handled by handleConfirmPayment
  // const handleConfirmPaymentMethod = async () => { ... }; // Removed

  const handleDownloadPDF = () => {
    if (!invoice) {
      toast({
        title: 'Erreur',
        description: 'Aucune facture disponible pour générer le PDF.',
        variant: 'destructive',
      });
      return;
    }

    try {
      generateInvoicePDF(invoice, abonnement, seance, reservation);
      toast({
        title: 'Succès',
        description: 'PDF téléchargé avec succès.',
      });
    } catch (err) {
      console.error('Error generating PDF:', err);
      toast({
        title: 'Erreur',
        description: 'Impossible de générer le PDF.',
        variant: 'destructive',
      });
    }
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!invoice) {
    return <ErrorMessage />;
  }

  return (
    <div className="container mx-auto py-10 px-6">
      <div className="bg-white shadow-lg rounded-xl p-6 mb-8 border">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-primary">Club Vamos Sport</h2>
            <p className="text-muted-foreground text-sm">Route de Teniour km 8, Sfax</p>
            <p className="text-muted-foreground text-sm">Tél: +216 98 510 150</p>
          </div>
          <div className="mt-4 md:mt-0">
            <span className="text-lg font-semibold text-gray-600">
              Facture n° {invoice.numero_facture ?? 'N/A'}
            </span>
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-primary">Détails de la Facture</h1>
        <Button variant="outline" onClick={() => navigate(-1)} className="gap-2">
          <ArrowLeft className="w-4 h-4" />
          Retour
        </Button>
      </div>

      <div className="grid gap-8">
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle>Informations Générales</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Info label="Numéro de Facture" value={invoice.numero_facture ?? 'N/A'} />
            <Info
              label="Statut"
              value={
                <Badge variant={STATUS_VARIANTS[invoice.statut] ?? STATUS_VARIANTS['en attente']}>
                  {invoice.statut ?? 'N/A'}
                </Badge>
              }
            />
            <Info
              label="Date de Création"
              value={invoice.date_creation ? new Date(invoice.date_creation).toLocaleDateString() : '-'}
            />
            <Info
              label="Date d'Échéance"
              value={invoice.date_echeance ? new Date(invoice.date_echeance).toLocaleDateString() : '-'}
            />
            <Info label="Mode de Paiement" value={invoice.mode_paiement || 'Non défini'} />
            {/* Removed PaymentMethodSelect since it's no longer needed here */}
          </CardContent>
        </Card>

        <Card className="shadow-md">
          <CardHeader>
            <CardTitle>Montants</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Info
              label="Montant HT"
              value={invoice.montant_ht ? `${Number(invoice.montant_ht).toFixed(2)} TND` : '-'}
            />
            <Info
              label={`TVA (${invoice.taux_tva ?? 0}%)`}
              value={invoice.montant_tva ? `${Number(invoice.montant_tva).toFixed(2)} TND` : '-'}
            />
            <Info
              label="Montant Total"
              value={
                invoice.montant_total ? (
                  <span className="font-semibold text-primary">{Number(invoice.montant_total).toFixed(2)} TND</span>
                ) : (
                  '-'
                )
              }
            />
          </CardContent>
        </Card>

        <Card className="shadow-md">
          <CardHeader>
            <CardTitle>Description</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700">{invoice.description ?? 'Aucune description'}</p>
          </CardContent>
        </Card>

        {abonnement && (
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle>Abonnement Associé</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Info label="ID Abonnement" value={abonnement.id ?? '-'} />
              <Info label="Adhérents" value={abonnement.adherent_names?.join(', ') ?? '-'} />
              <Info label="Cours" value={abonnement.cursus_nom?.join(', ') ?? 'Aucun cours'} />
              <Info
                label="Dates"
                value={
                  abonnement.date_debut && abonnement.date_fin
                    ? `${new Date(abonnement.date_debut).toLocaleDateString()} - ${new Date(abonnement.date_fin).toLocaleDateString()}`
                    : '-'
                }
              />
              <Info label="Pack" value={abonnement.pack?.nom ?? abonnement.packId ?? '-'} />
              <Info label="Nombre de Séances" value={abonnement.nbseances ?? '-'} />
              <Info label="Prix" value={abonnement.prix ? `${Number(abonnement.prix).toFixed(2)} TND ` : '-'} />
            </CardContent>
          </Card>
        )}

        {seance && (
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle>Séance Associée</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Info label="ID Séance" value={seance.id ?? '-'} />
              <Info label="Nom de la Séance" value={seance.nom ?? '-'} />
              <Info
                label="Dates et Heures"
                value={
                  seance.dateSeance && seance.heureDebut && seance.heureFin
                    ? `${new Date(seance.dateSeance).toLocaleDateString()} ${seance.heureDebut.slice(0, 5)} - ${seance.heureFin.slice(0, 5)}`
                    : '-'
                }
              />
              <Info label="Prix" value={seance.prix ? ` ${Number(seance.prix).toFixed(2)} TND` : '-'} />
              <Info label="Statut" value={seance.statut ?? '-'} />
              <Info label="Cours" value={seance.cours_nom ?? 'Aucun cours'} />
              <Info label="Coach" value={seance.coach_nom ?? '-'} />
              <Info label="Emplacement" value={seance.emplacement_nom ?? '-'} />
              <Info label="Adhérent" value={seance.adherent_nom ?? '-'} />
            </CardContent>
          </Card>
        )}

        {reservation && (
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle>Réservation Associée</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Info label="ID Réservation" value={reservation.id ?? '-'} />
              <Info
                label="Dates et Heures"
                value={
                  reservation.date && reservation.start_time && reservation.end_time
                    ? ` ${new Date(reservation.date).toLocaleDateString()} ${reservation.start_time.slice(0, 5)} - ${reservation.end_time.slice(0, 5)}`
                    : '-'
                }
              />
              <Info label="Prix" value={reservation.prix ? `${Number(reservation.prix).toFixed(2)} TND` : '-'} />
              <Info label="Statut" value={reservation.status ?? '-'} />
              <Info label="Emplacement" value={reservation.emplacement_nom ?? '-'} />
              <Info label="Adhérent" value={reservation.adherent_nom ?? reservation.clientName ?? '-'} />
            </CardContent>
          </Card>
        )}
      </div>

      <div className="mt-8 flex gap-4 justify-end">
        <Button
          onClick={handleDownloadPDF}
          className="gap-2"
          disabled={!invoice}
        >
          <Download className="w-4 h-4" />
          Télécharger PDF
        </Button>
        {invoice.statut !== 'payée' && (
          <>
            <PaymentMethodSelect
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              onConfirm={handleConfirmPayment}
              isSubmitting={isConfirming}
            />
            <Button
              onClick={handleConfirmPayment}
              disabled={isConfirming || !paymentMethod}
              className="gap-2 bg-green-600 hover:bg-green-700"
            >
              <CheckCircle className="w-4 h-4" />
              Confirmer
            </Button>
          </>
        )}
      </div>
    </div>
  );
};

export default InvoiceDetails;