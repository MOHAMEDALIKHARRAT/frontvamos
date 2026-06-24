import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import Select from 'react-select';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { User, Eye } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import SubscriptionTypeTab from '@/components/abonnement/SubscriptionTypeTab';
import PackCard from '@/components/abonnement/PackCard';


const customStyles = {
  control: (provided) => ({
    ...provided,
    borderRadius: '0.375rem',
    border: '1px solid #e2e8f0',
    padding: '0.25rem',
    fontSize: '0.875rem',
  }),
  menu: (provided) => ({
    ...provided,
    zIndex: 50,
    borderRadius: '0.375rem',
    border: '1px solid #e2e8f0',
  }),
  option: (provided, state) => ({
    ...provided,
    padding: '0.5rem 1rem',
    backgroundColor: state.isSelected ? '#3b82f6' : state.isFocused ? '#f1f5f9' : 'white',
    color: state.isSelected ? 'white' : 'black',
  }),
};

const Abonnement = () => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem('authToken');
  const { toast } = useToast();
  const navigate = useNavigate();
  const [abonnements, setAbonnements] = useState([]);
  const [formData, setFormData] = useState({
    adherent_ids: [],
    cours_ids: [],
    date_debut: '',
    date_fin: '',
    emplacement_ids: [],
    id_facture: '',
    packId: '',
    nbseances: '',
    prix: '',
  });
  const [adherents, setAdherents] = useState([]);
  const [adherentNames, setAdherentNames] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [packs, setPacks] = useState([]);
  const [packNames, setPackNames] = useState([]);
  const [cours, setCours] = useState([]);
  const [emplacements, setEmplacements] = useState([]);
  const [subscriptionType, setSubscriptionType] = useState('nbseances');
  const [packView, setPackView] = useState('cards');
  const [isLoading, setIsLoading] = useState(false);
  const [isCoursLoading, setIsCoursLoading] = useState(true);

  const fetchAbonnements = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/abonnements`);
      setAbonnements(response.data);
    } catch (err) {
      toast({
        title: 'Erreur',
        description: 'Impossible de récupérer la liste des abonnements.',
        variant: 'destructive',
      });
      console.error('Fetch abonnements error:', err.response?.data?.message || err.message);
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  const fetchRelatedData = useCallback(async () => {
    setIsLoading(true);
    setIsCoursLoading(true);
    try {
      const [adherentsResponse, packsResponse, packNamesResponse, coursResponse, emplacementsResponse] = await Promise.all([
        axios.get(`${API_BASE_URL}/adherents/names`
          , {
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      }
        ),
        axios.get(`${API_BASE_URL}/packs`
          , {
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      }
        ),
        axios.get(`${API_BASE_URL}/packs/names`
          , {
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      }
        ),
        axios.get(`${API_BASE_URL}/cours`
          , {
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      }
        ),
        axios.get(`${API_BASE_URL}/emplacements`
          , {
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      }
        ),
      ]);
      setAdherents(adherentsResponse.data || []);
      setAdherentNames(adherentsResponse.data?.map(ad => ({ id: ad.id, full_name: ad.full_name })) || []);
      setPacks(packsResponse.data || []);
      setPackNames(packNamesResponse.data || []);
      setCours(coursResponse.data || []);
      setEmplacements(emplacementsResponse.data || []); // Ensure emplacements is an array
    } catch (err) {
      toast({
        title: 'Erreur',
        description: 'Impossible de récupérer les données associées.',
        variant: 'destructive',
      });
      console.error('Fetch related data error:', err.response?.data?.message || err.message);
    } finally {
      setIsLoading(false);
      setIsCoursLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchAbonnements();
    fetchRelatedData();
  }, [fetchAbonnements, fetchRelatedData]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAdherentChange = (selected) => {
    if (subscriptionType === 'pack') {
      const selectedAdherentIds = selected ? selected.map(option => Number(option.value)) : [];
      setFormData((prev) => ({
        ...prev,
        adherent_ids: selectedAdherentIds,
      }));
      if (selectedAdherentIds.length === 0) {
        toast({
          title: 'Erreur',
          description: 'Veuillez sélectionner au moins un adhérent.',
          variant: 'destructive',
        });
      }
    } else {
      const selectedAdherentId = selected ? [Number(selected.value)] : [];
      setFormData((prev) => ({
        ...prev,
        adherent_ids: selectedAdherentId,
      }));
      if (selectedAdherentId.length === 0) {
        toast({
          title: 'Erreur',
          description: 'Veuillez sélectionner un adhérent.',
          variant: 'destructive',
        });
      }
    }
  };

  const handleCoursChange = (selected) => {
    let selectedCours = [];
    if (selected && Array.isArray(selected)) {
      selectedCours = selected
        .filter(option => option.value !== 'all')
        .map(option => Number(option.value));
      if (selected.some(option => option.value === 'all')) {
        selectedCours = cours.map(c => c.id);
      }
    }
    setFormData((prev) => ({
      ...prev,
      cours_ids: selectedCours,
    }));
  };

  const handleEmplacementChange = (selected) => {
    const selectedEmplacements = selected
      ? selected.map(option => Number(option.value))
      : [];
    setFormData((prev) => ({
      ...prev,
      emplacement_ids: selectedEmplacements,
    }));
  };

  const handlePackSelect = (packId) => {
    if (!packId) {
      toast({
        title: 'Erreur',
        description: 'Pack invalide sélectionné.',
        variant: 'destructive',
      });
      console.error('handlePackSelect: packId is invalid', packId);
      return;
    }
    const selectedPack = packs.find(p => p.id === Number(packId));
    setFormData((prev) => ({
      ...prev,
      packId: String(packId),
      prix: selectedPack ? String(selectedPack.prix) : '',
    }));
  };

  const validateIds = (ids, validIds, type) => {
    if (ids.length === 0) return true;
    const invalidIds = ids.filter(id => !validIds.includes(id));
    if (invalidIds.length > 0) {
      toast({
        title: 'Erreur',
        description: `Les ${type} suivants sont invalides : ${invalidIds.join(", ")}.`,
        variant: 'destructive',
      });
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (formData.adherent_ids.length === 0) {
        toast({
          title: 'Erreur',
          description: 'Veuillez sélectionner au moins un adhérent.',
          variant: 'destructive',
        });
        return;
      }
      const validAdherentIds = adherents.map(ad => ad.id);
      if (!validateIds(formData.adherent_ids, validAdherentIds, 'adhérents')) return;

      if (formData.cours_ids.length > 0) {
        const validCoursIds = cours.map(c => c.id);
        if (!validateIds(formData.cours_ids, validCoursIds, 'cours')) return;
      }

      if (subscriptionType === 'nbseances' && !formData.nbseances) {
        toast({
          title: 'Erreur',
          description: 'Veuillez spécifier le nombre de séances.',
          variant: 'destructive',
        });
        return;
      }
      if (subscriptionType === 'nbseances' && !formData.prix) {
        toast({
          title: 'Erreur',
          description: 'Veuillez spécifier le prix pour le nombre de séances.',
          variant: 'destructive',
        });
        return;
      }
      if (subscriptionType === 'emplacements' && formData.emplacement_ids.length === 0) {
        toast({
          title: 'Erreur',
          description: 'Veuillez sélectionner au moins un emplacement.',
          variant: 'destructive',
        });
        return;
      }
      if (subscriptionType === 'emplacements' && !formData.prix) {
        toast({
          title: 'Erreur',
          description: 'Veuillez spécifier le prix pour les emplacements.',
          variant: 'destructive',
        });
        return;
      }
      if (subscriptionType === 'pack' && !formData.packId) {
        toast({
          title: 'Erreur',
          description: 'Veuillez sélectionner un pack.',
          variant: 'destructive',
        });
        return;
      }
      if (subscriptionType === 'emplacements' && formData.emplacement_ids.length > 0) {
        const validEmplacementIds = emplacements.map(emp => emp.id);
        if (!validateIds(formData.emplacement_ids, validEmplacementIds, 'emplacements')) return;
      }

      const data = {
        adherent_ids: formData.adherent_ids,
        cours_ids: formData.cours_ids,
        date_debut: formData.date_debut,
        date_fin: formData.date_fin,
        id_facture: formData.id_facture || null,
        emplacement_ids: subscriptionType === 'emplacements' ? formData.emplacement_ids : [],
        packId: subscriptionType === 'pack' ? Number(formData.packId) || null : null,
        nbseances: subscriptionType === 'nbseances' ? Number(formData.nbseances) || null : null,
        prix: Number(formData.prix) || (subscriptionType === 'pack' ? Number(packs.find(p => p.id === Number(formData.packId))?.prix) || 100 : 100),
      };

      if (editingId) {
        await axios.put(`${API_BASE_URL}/abonnements/${editingId}`, data ,  {
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      });
        toast({
          title: 'Succès',
          description: 'Abonnement mis à jour.',
        });
      } else {
        const response = await axios.post(`${API_BASE_URL}/abonnements`, data , {
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      });
        const adherentNames = response.data.adherents.map(ad => ad.full_name).join(", ");
        toast({
          title: 'Succès',
          description:` Abonnement créé. Adhérents: ${adherentNames}, Facture: ${response.data.numero_facture}, HT: ${Number(response.data.montant_ht).toFixed(2)}TND, TVA: ${response.data.taux_tva}%, Total: ${Number(response.data.montant_total).toFixed(2)}TND`,
        });
      }

      fetchAbonnements();
      resetForm();
    } catch (err) {
      toast({
        title: 'Erreur',
        description: err.response?.data?.message || 'Une erreur est survenue.',
        variant: 'destructive',
      });
      console.error('Submit error:', err.response?.data?.message || err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      adherent_ids: [],
      cours_ids: [],
      date_debut: '',
      date_fin: '',
      emplacement_ids: [],
      id_facture: '',
      packId: '',
      nbseances: '',
      prix: '',
    });
    setEditingId(null);
    setSubscriptionType('nbseances');
  };

  const handleEdit = (abonnement) => {
    setFormData({
      adherent_ids: Array.isArray(abonnement.adherent_ids) ? abonnement.adherent_ids.map(Number) : [],
      cours_ids: Array.isArray(abonnement.cours_ids) ? abonnement.cours_ids.map(Number) : [],
      date_debut: abonnement.date_debut ? abonnement.date_debut.split('T')[0] : '',
      date_fin: abonnement.date_fin ? abonnement.date_fin.split('T')[0] : '',
      emplacement_ids: Array.isArray(abonnement.emplacement_ids) ? abonnement.emplacement_ids.map(Number) : [],
      id_facture: abonnement.id_facture || '',
      packId: abonnement.packId ? String(abonnement.packId) : '',
      nbseances: abonnement.nbseances ? String(abonnement.nbseances) : '',
      prix: abonnement.prix ? String(abonnement.prix) : '',
    });
    setEditingId(abonnement.id);
    setSubscriptionType(
      abonnement.nbseances ? 'nbseances' :
      abonnement.emplacement_ids?.length > 0 ? 'emplacements' :
      abonnement.packId ? 'pack' : 'nbseances'
    );
  };

  const handleDelete = async (id) => {
    if (window.confirm('Confirmer la suppression ?')) {
      setIsLoading(true);
      try {
        await axios.delete(`${API_BASE_URL}/abonnements/${id}` , {
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      });
        fetchAbonnements();
        toast({
          title: 'Succès',
          description: 'Abonnement supprimé.',
        });
      } catch (err) {
        toast({
          title: 'Erreur',
          description: err.response?.data?.message || 'Impossible de supprimer.',
          variant: 'destructive',
        });
        console.error('Delete error:', err.response?.data?.message || err.message);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleViewInvoice = (factureId) => {
    if (factureId) {
      navigate(`/factures/${factureId}`);
    } else {
      toast({
        title: 'Erreur',
        description: 'Aucune facture associée à cet abonnement.',
        variant: 'destructive',
      });
    }
  };

  const getDisplayPacks = useCallback(() => {
    if (!packNames.length || !packs.length) return packs;
    const displayPacks = packNames
      .map((name) => {
        const pack = packs.find((p) => p.nom === name);
        return pack ? { id: pack.id, nom: name, prix: Number(pack.prix) || 0 } : null;
      })
      .filter(Boolean);
    return displayPacks;
  }, [packNames, packs]);

  return (
    <div className="container mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold mb-8 text-center">Gestion des Abonnements</h1>
      {isLoading && <div className="text-center text-muted-foreground">Chargement...</div>}
      <div className="grid gap-8">
        <Card>
          <CardHeader>
            <CardTitle>{editingId ? 'Modifier' : 'Nouvel'} Abonnement</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit}>
              <div className="flex border-b mb-6 overflow-x-auto">
                <SubscriptionTypeTab
                  type="nbseances"
                  activeType={subscriptionType}
                  onClick={setSubscriptionType}
                  label="Par Séances"
                />
                <SubscriptionTypeTab
                  type="emplacements"
                  activeType={subscriptionType}
                  onClick={setSubscriptionType}
                  label="Par Emplacements"
                />
                <SubscriptionTypeTab
                  type="pack"
                  activeType={subscriptionType}
                  onClick={setSubscriptionType}
                  label="Par Pack"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <Label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <User className="w-4 h-4" /> {subscriptionType === 'pack' ? 'Adhérents' : 'Adhérent'}
                  </Label>
                  <Select
                    isMulti={subscriptionType === 'pack'}
                    options={adherentNames.map(ad => ({
                      value: String(ad.id),
                      label: ad.full_name,
                    }))}
                    value={formData.adherent_ids.map(id => ({
                      value: String(id),
                      label: adherentNames.find(ad => ad.id === id)?.full_name || `Adhérent ${id}`,
                    }))}
                    onChange={handleAdherentChange}
                    placeholder={subscriptionType === 'pack' ? 'Sélectionner un ou plusieurs adhérents' : 'Sélectionner un adhérent'}
                    className={subscriptionType === 'pack' ? 'basic-multi-select mt-1' : 'basic-single-select mt-1'}
                    classNamePrefix="select"
                    isLoading={isLoading}
                    noOptionsMessage={() => "Aucun adhérent disponible"}
                    styles={customStyles}
                    isSearchable
                  />
                  {formData.adherent_ids.length > 0 && formData.adherent_ids.some(id => !adherentNames.find(ad => ad.id === id)) && (
                    <p className="text-sm text-yellow-600 mt-1">
                      Certains adhérents ne sont pas reconnus.
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cours_ids">Cours (optionnel)</Label>
                  {isCoursLoading ? (
                    <div className="text-muted-foreground">Chargement des cours...</div>
                  ) : cours.length === 0 ? (
                    <div className="text-red-600">Aucun cours disponible.</div>
                  ) : (
                    <>
                      <Select
                        isMulti
                        options={[
                          { value: 'all', label: 'Tous les cours' },
                          ...cours.map(course => ({
                            value: String(course.id),
                            label: course.nom,
                          }))
                        ]}
                        value={formData.cours_ids.map(c => ({
                          value: String(c),
                          label: cours.find(course => course.id === c)?.nom || `Cours ${c}`,
                        }))}
                        onChange={handleCoursChange}
                        placeholder="Sélectionner un ou plusieurs cours"
                        className="basic-multi-select"
                        classNamePrefix="select"
                        isLoading={isCoursLoading}
                        noOptionsMessage={() => "Aucun cours disponible"}
                        styles={customStyles}
                        isSearchable
                      />
                      <p className="text-sm text-gray-500 mt-1">
                        Sélectionnez un ou plusieurs cours, ou laissez vide.
                      </p>
                      {formData.cours_ids.some(c => !cours.some(course => course.id === c)) && (
                        <p className="text-sm text-yellow-600 mt-1">
                          Certains cours ne sont pas reconnus.
                        </p>
                      )}
                    </>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="date_debut">Date de début</Label>
                  <Input
                    id="date_debut"
                    type="date"
                    name="date_debut"
                    value={formData.date_debut}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="date_fin">Date de fin</Label>
                  <Input
                    id="date_fin"
                    type="date"
                    name="date_fin"
                    value={formData.date_fin}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>
              {subscriptionType === 'nbseances' && (
                <div className="space-y-4 mb-6">
                  <div className="space-y-2">
                    <Label htmlFor="nbseances">Nombre de séances (par mois)</Label>
                    <Input
                      id="nbseances"
                      type="number"
                      name="nbseances"
                      value={formData.nbseances}
                      onChange={handleInputChange}
                      min="0"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="prix">Prix (TND)</Label>
                    <Input
                      id="prix"
                      type="number"
                      name="prix"
                      value={formData.prix}
                      onChange={handleInputChange}
                      min="0"
                      step="0.01"
                      placeholder="Ex: 100.00"
                    />
                  </div>
                </div>
              )}
              {subscriptionType === 'emplacements' && (
                <div className="space-y-4 mb-6">
                  <div className="space-y-2">
                    <Label htmlFor="emplacement_ids">Emplacements</Label>
                    <Select
                      isMulti
                      options={emplacements.map(emp => ({
                        value: String(emp.id),
                        label: emp.nom,
                      }))}
                      value={formData.emplacement_ids.map(id => ({
                        value: String(id),
                        label: emplacements.find(emp => emp.id === id)?.nom || `Emplacement ${id}`,
                      }))}
                      onChange={handleEmplacementChange}
                      placeholder="Sélectionner un ou plusieurs emplacements"
                      className="basic-multi-select"
                      classNamePrefix="select"
                      isLoading={isLoading}
                      noOptionsMessage={() => "Aucun emplacement disponible"}
                      styles={customStyles}
                      isSearchable
                    />
                    {formData.emplacement_ids.length === 0 && (
                      <p className="text-sm text-gray-500 mt-1">
                        Veuillez sélectionner au moins un emplacement.
                      </p>
                    )}
                    {formData.emplacement_ids.some(id => !emplacements.some(emp => emp.id === id)) && (
                      <p className="text-sm text-yellow-600 mt-1">
                        Certains emplacements ne sont pas reconnus.
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="prix">Prix (TND)</Label>
                    <Input
                      id="prix"
                      type="number"
                      name="prix"
                      value={formData.prix}
                      onChange={handleInputChange}
                      min="0"
                      step="0.01"
                      placeholder="Ex: 100.00"
                    />
                  </div>
                </div>
              )}
              {subscriptionType === 'pack' && (
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between items-center">
                    <Label>Sélectionner un Pack</Label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setPackView(packView === 'cards' ? 'list' : 'cards')}
                    >
                      {packView === 'cards' ? 'Vue Liste' : 'Vue Cartes'}
                    </Button>
                  </div>
                  {packView === 'cards' ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {getDisplayPacks().length > 0 ? (
                        getDisplayPacks().map((pack) => (
                          <PackCard
                            key={pack.id}
                            id={pack.id}
                            name={pack.nom}
                            price={pack.prix}
                            selected={formData.packId === String(pack.id)}
                            onChange={handlePackSelect}
                          />
                        ))
                      ) : (
                        <p className="text-muted-foreground">Aucun pack disponible.</p>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <select
                        id="packId"
                        name="packId"
                        value={formData.packId}
                        onChange={handleInputChange}
                        className="w-full p-2 border rounded-md"
                      >
                        <option value="">Aucun</option>
                        {getDisplayPacks().map((pack) => (
                          <option key={pack.id} value={pack.id}>
                            {pack.nom} ({pack.prix.toFixed(2)}TND)
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                  <div className="space-y-2">
                    <Label htmlFor="prix">Prix (TND)</Label>
                    <Input
                      id="prix"
                      type="number"
                      name="prix"
                      value={formData.prix}
                      onChange={handleInputChange}
                      min="0"
                      step="0.01"
                      placeholder="Ex: 150.00"
                      readOnly
                    />
                  </div>
                </div>
              )}
              <div className="flex gap-2">
                <Button
                  type="submit"
                  disabled={isLoading || isCoursLoading}
                  className="bg-primary text-primary-foreground"
                >
                  {editingId ? 'Modifier' : 'Ajouter'}
                </Button>
                {(editingId || formData.adherent_ids.length > 0) && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={resetForm}
                    disabled={isLoading}
                  >
                    Annuler
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Liste des Abonnements</CardTitle>
          </CardHeader>
          <CardContent>
            <div>
              <table className="w-full border-collapse table-auto">
                <thead>
                  <tr className="bg-muted">
                    <th className="p-3 text-left font-medium">ID</th>
                    <th className="p-3 text-left font-medium">Adhérents</th>
                    <th className="p-3 text-left font-medium">Cours</th>
                    <th className="p-3 text-left font-medium">Dates</th>
                    <th className="p-3 text-left font-medium">Emplacements</th>
                    <th className="p-3 text-left font-medium">Facture ID</th>
                    <th className="p-3 text-left font-medium">Facture</th>
                    <th className="p-3 text-left font-medium">Pack</th>
                    <th className="p-3 text-left font-medium">Séances</th>
                    <th className="p-3 text-left font-medium">Prix</th>
                    <th className="p-3 text-left font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {abonnements.map((abonnement) => {
                    const uniqueAdherentNames = Array.isArray(abonnement.adherent_names) && abonnement.adherent_names.length > 0
                      ? [...new Set(abonnement.adherent_names)].join(", ")
                      : '-';

                    const uniqueCoursNames = Array.isArray(abonnement.cursus_nom) && abonnement.cursus_nom.length > 0
                      ? [...new Set(abonnement.cursus_nom)].join(", ")
                      : 'Aucun cours';

                    const uniqueEmplacementNames = Array.isArray(abonnement.emplacement_nom) && abonnement.emplacement_nom.length > 0
                      ? [...new Set(abonnement.emplacement_nom)].join(", ")
                      : '-';

                    return (
                      <tr key={abonnement.id} className="border-b hover:bg-muted/50">
                        <td className="p-3 whitespace-normal">{abonnement.id}</td>
                        <td className="p-3 whitespace-normal">{uniqueAdherentNames}</td>
                        <td className="p-3 whitespace-normal">{uniqueCoursNames}</td>
                        <td className="p-3 whitespace-normal">
                          {abonnement.date_debut && abonnement.date_fin
                            ? `${new Date(abonnement.date_debut).toLocaleDateString()} - ${new Date(abonnement.date_fin).toLocaleDateString()}`
                            : '-'}
                        </td>
                        <td className="p-3 whitespace-normal">{uniqueEmplacementNames}</td>
                        <td className="p-3 whitespace-normal">{abonnement.facture?.id || '-'}</td>
                        <td className="p-3 whitespace-normal">
                          {abonnement.id_facture || '-'}
                          {abonnement.facture?.montant_total && ` (${Number(abonnement.facture.montant_total).toFixed(2)}TND)`}
                        </td>
                        <td className="p-3 whitespace-normal">{abonnement.pack?.nom || abonnement.packId || '-'}</td>
                        <td className="p-3 whitespace-normal">{abonnement.nbseances || '-'}</td>
                        <td className="p-3 whitespace-normal">{abonnement.prix ? `${Number(abonnement.prix).toFixed(2)}TND` : '-'}</td>
                        <td className="p-3 whitespace-normal">
                          <div className="flex gap-2 flex-wrap">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleEdit(abonnement)}
                              className="h-8"
                            >
                              Modifier
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleDelete(abonnement.id)}
                              className="h-8"
                            >
                              Supprimer
                            </Button>
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => handleViewInvoice(abonnement.facture?.id)}
                              className="h-8 flex items-center gap-1"
                              disabled={!abonnement.facture?.id}
                            >
                              <Eye className="w-4 h-4" />
                              Voir Facture
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {abonnements.length === 0 && !isLoading && (
                <p className="text-center text-muted-foreground mt-4">
                  Aucun abonnement trouvé.
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Abonnement;