import { useEffect, useState } from "react";
import axios from "axios";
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
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Textarea } from "@/components/ui/textarea";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const PaymentCoachModal1 = ({ coachId, onClose, onSuccess, payment = null }) => {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        coach_id: coachId,
        montant: "",
        date_paiement: new Date(),
        type_paiement: "salaire",
        methode_paiement: "espece",
        details: ""
    });
    const isEdit = Boolean(payment?.id);

    useEffect(() => {
        if (payment) {
            setFormData({
                coach_id: payment.coach_id || coachId,
                montant: payment.montant !== undefined && payment.montant !== null ? String(payment.montant) : "",
                date_paiement: payment.date_paiement ? new Date(payment.date_paiement) : new Date(),
                type_paiement: payment.type_paiement || "salaire",
                methode_paiement: payment.methode_paiement || "espece",
                details: payment.details || ""
            });
            return;
        }

        setFormData({
            coach_id: coachId,
            montant: "",
            date_paiement: new Date(),
            type_paiement: "salaire",
            methode_paiement: "espece",
            details: ""
        });
    }, [coachId, payment]);

    const getAuthHeaders = () => {
        const token = localStorage.getItem('authToken');
        return {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        };
    };

    // Fonction pour formater la date au format MySQL DATETIME (YYYY-MM-DD HH:MM:SS)
    const formatDateForMySQL = (date) => {
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        const hours = String(d.getHours()).padStart(2, '0');
        const minutes = String(d.getMinutes()).padStart(2, '0');
        const seconds = String(d.getSeconds()).padStart(2, '0');
        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        
        try {
            // Formater la date au format MySQL
            const formattedDate = formatDateForMySQL(formData.date_paiement);

            const payload = {
                coach_id: formData.coach_id,
                montant: parseFloat(formData.montant),
                date_paiement: formattedDate,
                type_paiement: formData.type_paiement,
                methode_paiement: formData.methode_paiement,
                details: formData.details
            };

            if (isEdit) {
                await axios.put(
                    `${API_BASE_URL}/paymentCoach/${payment.id}`,
                    payload,
                    getAuthHeaders()
                );
            } else {
                await axios.post(
                    `${API_BASE_URL}/paymentCoach`,
                    payload,
                    getAuthHeaders()
                );
            }
            onSuccess();
            onClose();
            window.location.reload();
        } catch (error) {
            console.error("Erreur lors de l'enregistrement du paiement:", error);
            alert("Erreur lors de l'enregistrement du paiement");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={true} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle style={{color : "#000"}}>
                        {isEdit ? "Modifier le paiement" : "Ajouter un paiement"}
                    </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit}>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Label htmlFor="montant" style={{color : "#000"}}>Montant (dt)</Label>
                            <Input
                                id="montant"
                                type="number"
                                step="0.01"
                                required
                                value={formData.montant}
                                onChange={(e) => setFormData({...formData, montant: e.target.value})}
                                placeholder="0.00"
                                style={{color : "#000"}}
                            />
                        </div>

                        <div className="grid gap-2">
                            <Label style={{color : "#000"}}>Date de paiement</Label>
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant="outline"
                                        className="w-full justify-start text-left font-normal"
                                    >
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        {formData.date_paiement ? (
                                            format(formData.date_paiement, "dd/MM/yyyy", { locale: fr })
                                        ) : (
                                            <span>Sélectionner une date</span>
                                        )}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0">
                                    <Calendar
                                        mode="single"
                                        selected={formData.date_paiement}
                                        onSelect={(date) => setFormData({...formData, date_paiement: date || new Date()})}
                                        initialFocus
                                        locale={fr}
                                    />
                                </PopoverContent>
                            </Popover>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="type_paiement" style={{color : "#000"}}>Type de paiement</Label>
                            <Select
                                value={formData.type_paiement}
                                onValueChange={(value) => setFormData({...formData, type_paiement: value})}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Sélectionner un type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="salaire">Salaire</SelectItem>
                                    <SelectItem value="avance">Avance</SelectItem>
                                    <SelectItem value="commission">Commission</SelectItem>
                                    <SelectItem value="prime">Prime</SelectItem>
                                    <SelectItem value="autre">Autre</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="methode_paiement" style={{color : "#000"}}>Méthode de paiement</Label>
                            <Select
                                value={formData.methode_paiement}
                                onValueChange={(value) => setFormData({...formData, methode_paiement: value})}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Sélectionner une méthode" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="espece">Espèce</SelectItem>
                                    <SelectItem value="cheque">Chèque</SelectItem>
                                    <SelectItem value="virement">Virement</SelectItem>
                                    <SelectItem value="carte">Carte bancaire</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="details" style={{color : "#000"}}>Détails (optionnel)</Label>
                            <Textarea
                                id="details"
                                value={formData.details}
                                onChange={(e) => setFormData({...formData, details: e.target.value})}
                                placeholder="Notes supplémentaires..."
                                rows={3}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose}>
                            Annuler
                        </Button>
                        <Button type="submit" disabled={loading}>
                            {loading ? "Enregistrement..." : (isEdit ? "Modifier le paiement" : "Ajouter le paiement")}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default PaymentCoachModal1;