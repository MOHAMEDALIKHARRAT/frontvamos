import React, { useState, useEffect } from 'react';
import { IconButton, Tooltip } from '@mui/material';
import { Print, Download } from '@mui/icons-material';

// Import du logo Vamos
import logoVamos from '../../assets/logo.png';



const PrintGroupeAdherents = ({ adherents, groupe, ecole_id, showSnackbar }) => {
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const token = localStorage.getItem('authToken');
    const [ecoleNom, setEcoleNom] = useState('');

    // Charger le nom de l'école
    useEffect(() => {
        const fetchEcoleNom = async () => {
            if (!ecole_id) return;

            try {
                const response = await fetch(`${API_BASE_URL}/ecole/${ecole_id}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                if (response.ok) {
                    const ecoleData = await response.json();
                    setEcoleNom(ecoleData.nom || '');
                }
            } catch (error) {
                console.error('Erreur lors du chargement du nom de l\'école:', error);
                setEcoleNom('');
            }
        };

        fetchEcoleNom();
    }, [ecole_id]);

    // Fonction pour formater la date avec ajout d'un jour pour la date de naissance
    const formatDateForPrint = (dateString, isDateNaissance = false) => {
        if (!dateString) return '';
        try {
            const date = new Date(dateString);

            // Ajouter un jour pour la date de naissance
            if (isDateNaissance) {
                date.setDate(date.getDate() + 1);
            }

            return date.toLocaleDateString('fr-FR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
            });
        } catch {
            return dateString;
        }
    };

    // Fonction pour vérifier si l'abonnement est actif
    const isAbonnementActif = (adherent) => {
        const dateExpiration = adherent.date_expiration_abonnement;
        if (!dateExpiration || dateExpiration === '-') return false;

        try {
            const expiration = new Date(dateExpiration);
            const aujourdhui = new Date();
            return expiration >= aujourdhui;
        } catch {
            return false;
        }
    };

    const handlePrint = () => {
        // Créer le contenu HTML pour l'impression
        const printContent = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Liste des Adhérents - ${groupe?.nom}</title>
                <meta charset="UTF-8">
                <style>
                    body { 
                        margin: 10px; 
                        font-family: Arial, sans-serif;
                        font-size: 10px;
                        background: white;
                        color: black;
                        -webkit-print-color-adjust: exact;
                    }
                    .print-header {
                        text-align: center;
                        margin-top: 30px;
                        margin-bottom: 15px;
                        padding-bottom: 10px;
                        border-bottom: 2px solid #333;
                    }
                    .logo-container {
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        margin-bottom: 10px;
                    }
                    .logo {
                        width: 100px;
                        height: 100px;
                        margin-right: 10px;
                        object-fit: contain;
                    }
                    .header-text {
                        text-align: center;
                    }
                    .print-header h1 {
                        color: #333;
                        margin: 0 0 5px 0;
                        font-size: 16px;
                    }
                    .print-header h2 {
                        color: #666;
                        margin: 3px 0;
                        font-size: 12px;
                    }
                    .print-header h3 {
                        color: #888;
                        margin: 2px 0;
                        font-size: 11px;
                        font-weight: normal;
                    }
                    .print-table {
                        width: 100%;
                        border-collapse: collapse;
                        font-size: 7px;
                    }
                    .print-table th {
                        background-color: #f5f5f5 !important;
                        color: #333 !important;
                        font-weight: bold;
                        padding: 4px 2px;
                        border: 1px solid #ddd;
                        text-align: left;
                    }
                    .print-table td {
                        padding: 3px 2px;
                        border: 1px solid #ddd;
                        vertical-align: top;
                    }
                    .print-table tr:nth-child(even) {
                        background-color: #f9f9f9 !important;
                    }
                    .adherent-name {
                        font-weight: bold;
                        font-size: 7px;
                    }
                    .contact-info {
                        font-size: 6px;
                    }
                    .date-info {
                        font-size: 6px;
                        white-space: nowrap;
                    }
                    .print-summary {
                        margin-top: 15px;
                        padding: 8px;
                        background-color: #f5f5f5;
                        border-radius: 3px;
                        font-size: 8px;
                        border: 1px solid #ddd;
                    }
                    .status-badge {
                        display: inline-block;
                        padding: 1px 4px;
                        border-radius: 2px;
                        font-size: 6px;
                        font-weight: bold;
                        text-align: center;
                    }
                    .status-actif {
                        background-color: #d4edda;
                        color: #155724;
                    }
                    .status-expire {
                        background-color: #f8d7da;
                        color: #721c24;
                    }
                    .status-paye {
                        background-color: #d4edda;
                        color: #155724;
                    }
                    .status-non-paye {
                        background-color: #fff3cd;
                        color: #856404;
                    }
                    @media print {
                        @page {
                            size: portrait;
                            margin: 0 !important;
                        }
                        body {
                            margin: 10mm !important;
                            padding: 10px !important;
                            font-size: 9px;
                        }
                        .print-table {
                            font-size: 7px;
                        }
                        .print-header h1 {
                            font-size: 14px;
                        }
                        .print-header h2 {
                            font-size: 11px;
                        }
                        .print-header h3 {
                            font-size: 10px;
                        }
                    }
                </style>
            </head>
            <body>
                <div class="print-header">
                    <div class="logo-container">
                        <img src="${logoVamos}" alt="Logo Vamos" class="logo" />
                        <div class="header-text">
                            <h1>Liste des Adhérents</h1>
                            <h2>École: ${ecoleNom}</h2>
                            <h2>Groupe: ${groupe?.nom}</h2>
                            <p>Date d'impression: ${new Date().toLocaleDateString('fr-FR')} - Total: ${adherents.length} adhérent(s)</p>
                        </div>
                    </div>
                </div>

                <table class="print-table">
                    <thead>
                        <tr>
                            <th>Nom</th>
                            <th>Prénom</th>
                            <th>Téléphone</th>
                            <th>Date expiration</th>
                            <th>Remarque</th>
                            <th>Statut</th>
                            <th>Paiement</th>
                            ${adherents.some(a => a.nombre_seances > 0) ? '<th>Total Séances</th><th>Consommées</th><th>Restantes</th>' : ''}
                        </tr>
                    </thead>
                    <tbody>
                        ${adherents.map(adherent => {
            const abonnementActif = isAbonnementActif(adherent);
            return `
                                <tr>
                                    <td>
                                        <div class="adherent-name">${adherent.nom || ''}</div>
                                    </td>
                                    <td>${adherent.prenom || ''}</td>
                                    <td class="contact-info">${adherent.phone || adherent.telephone || '-'}</td>
                                    <td class="date-info">${formatDateForPrint(adherent.date_expiration_abonnement)}</td>
                                    <td class="contact-info">${adherent.remarque || 'Aucune'}</td>
                                    <td>
                                        <span class="status-badge ${abonnementActif ? 'status-actif' : 'status-expire'}">
                                            ${abonnementActif ? 'Actif' : 'Expiré'}
                                        </span>
                                    </td>
                                    <td>
                                        <span class="status-badge ${adherent.statut_paiement === 'payer' ? 'status-paye' : 'status-non-paye'}">
                                            ${adherent.statut_paiement === 'payer' ? 'Payé' : 'Non payé'}
                                        </span>
                                    </td>
                                    ${adherents.some(a => a.nombre_seances > 0) ? `
                                        <td class="date-info">${adherent.nombre_seances > 0 ? adherent.nombre_seances : '-'}</td>
                                        <td class="date-info">${adherent.nombre_seances > 0 ? (adherent.seances_consommees || 0) : '-'}</td>
                                        <td class="date-info">${adherent.nombre_seances > 0 ? (adherent.nombre_seances - (adherent.seances_consommees || 0)) : '-'}</td>
                                    ` : ''}
                                </tr>
                            `;
        }).join('')}
                    </tbody>
                </table>

                <div class="print-summary">
                    <strong>Résumé:</strong> ${adherents.length} adhérent(s) actif(s)
                    <br>
                    <strong>Statistiques:</strong> 
                    ${adherents.filter(a => isAbonnementActif(a)).length} abonnements actifs, 
                    ${adherents.filter(a => !isAbonnementActif(a)).length} expirés,
                    ${adherents.filter(a => a.statut_paiement === 'payer').length} payés,
                    ${adherents.filter(a => a.statut_paiement !== 'payer').length} non payés
                </div>
            </body>
            </html>
        `;

        const printWindow = window.open('', '_blank');
        if (!printWindow) {
            alert('Veuillez autoriser les pop-ups pour l\'impression');
            return;
        }

        printWindow.document.write(printContent);
        printWindow.document.title = " ";
        printWindow.document.close();

        // Attendre que le contenu soit chargé avant d'imprimer
        printWindow.onload = function () {
            setTimeout(() => {
                printWindow.focus();
                printWindow.print();

                // Fermer la fenêtre après impression
                printWindow.onafterprint = function () {
                    printWindow.close();
                };

                // Fallback pour les navigateurs qui ne supportent pas onafterprint
                setTimeout(() => {
                    if (!printWindow.closed) {
                        printWindow.close();
                    }
                }, 1000);
            }, 500);
        };

        if (showSnackbar) {
            showSnackbar('Impression lancée', 'success');
        }
    };

    const handleExportCSV = () => {
        const headers = [
            'Nom',
            'Prénom',
            'Téléphone',
            'Date expiration',
            'Remarque',
            'Statut',
            'Paiement'
        ];

        // Ajouter les colonnes de séances si nécessaire
        if (adherents.some(a => a.nombre_seances > 0)) {
            headers.push('Total Séances', 'Consommées', 'Restantes');
        }

        const csvData = adherents.map(adherent => {
            const abonnementActif = isAbonnementActif(adherent);
            const row = [
                adherent.nom,
                adherent.prenom,
                adherent.phone || adherent.telephone || '',
                formatDateForPrint(adherent.date_expiration_abonnement),
                adherent.remarque || 'Aucune',
                abonnementActif ? 'Actif' : 'Expiré',
                adherent.statut_paiement === 'payer' ? 'Payé' : 'Non payé'
            ];

            // Ajouter les données de séances si nécessaire
            if (adherents.some(a => a.nombre_seances > 0)) {
                row.push(
                    adherent.nombre_seances > 0 ? adherent.nombre_seances : '-',
                    adherent.nombre_seances > 0 ? (adherent.seances_consommees || 0) : '-',
                    adherent.nombre_seances > 0 ? (adherent.nombre_seances - (adherent.seances_consommees || 0)) : '-'
                );
            }

            return row;
        });

        const csvContent = [
            headers.join(','),
            ...csvData.map(row => row.map(field => `"${field}"`).join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `adherents-${ecoleNom ? ecoleNom + '-' : ''}groupe-${groupe?.nom}-${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        if (showSnackbar) {
            showSnackbar('Export CSV réussi', 'success');
        }
    };

    return (
        <>
            <Tooltip title="Exporter CSV">
                <IconButton onClick={handleExportCSV}>
                    <Download />
                </IconButton>
            </Tooltip>
            <Tooltip title="Imprimer">
                <IconButton onClick={handlePrint}>
                    <Print />
                </IconButton>
            </Tooltip>
        </>
    );
};

export default PrintGroupeAdherents;
