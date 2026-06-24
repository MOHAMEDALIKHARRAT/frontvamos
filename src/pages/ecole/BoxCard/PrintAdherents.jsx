import React, { useState, useEffect } from 'react';
import { IconButton, Tooltip } from '@mui/material';
import { Print, Download } from '@mui/icons-material';

// Import du logo Vamos - ajustez le chemin selon votre structure de fichiers
import logoVamos from '../../../assets/logo.png';



const PrintAdherents = ({ adherents, groupe, searchTerm, formatDate, showSnackbar, ecole_id }) => {
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const token = localStorage.getItem('authToken');
    const [ecoleNom, setEcoleNom] = useState('');

    // Charger le nom de l'école
    useEffect(() => {
        const fetchEcoleNom = async () => {
            if (!ecole_id && !groupe?.ecole_id) return;

            try {
                const ecoleId = ecole_id || groupe?.ecole_id;
                const response = await fetch(`${API_BASE_URL}/ecole/${ecoleId}`, {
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
    }, [ecole_id, groupe?.ecole_id]);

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
                    .adherent-id {
                        font-size: 6px;
                        color: #666;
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
                    .no-print {
                        display: none !important;
                    }
                    .status-badge {
                        display: inline-block;
                        padding: 1px 4px;
                        border-radius: 2px;
                        font-size: 6px;
                        font-weight: bold;
                        text-align: center;
                    }
                    .status-sans_abonnement {
                        background-color: #f0f0f0;
                        color: #666;
                    }
                    .status-nonexpirer_payer {
                        background-color: #d4edda;
                        color: #155724;
                    }
                    .status-nonexpirer_non_payer {
                        background-color: #d1ecf1;
                        color: #0c5460;
                    }
                    .status-expirer_payer {
                        background-color: #fff3cd;
                        color: #856404;
                    }
                    .status-expirer_non_payer {
                        background-color: #f8d7da;
                        color: #721c24;
                    }
                    .page-break {
                        page-break-after: always;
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
                            <th>Email</th>
                            <th>Téléphone</th>
                            <th>Date de naissance</th>
                            <th>Date début</th>
                            <th>Date fin</th>
                            <th>Statut</th>
                            <th>Date d'inscription</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${adherents.map(adherent => {
            const getStatusLabel = (statut) => {
                const statusLabels = {
                    'sans_abonnement': 'Sans abonnement',
                    'expirer_payer': 'Expiré - Payé',
                    'expirer_non_payer': 'Expiré - Non payé',
                    'nonexpirer_payer': 'Valide - Payé',
                    'nonexpirer_non_payer': 'Valide - Non payé'
                };
                return statusLabels[statut] || statut;
            };

            const getStatusClass = (statut) => {
                const statusClasses = {
                    'sans_abonnement': 'status-sans_abonnement',
                    'expirer_payer': 'status-expirer_payer',
                    'expirer_non_payer': 'status-expirer_non_payer',
                    'nonexpirer_payer': 'status-nonexpirer_payer',
                    'nonexpirer_non_payer': 'status-nonexpirer_non_payer'
                };
                return statusClasses[statut] || 'status-sans_abonnement';
            };

            return `
                                <tr>
                                    <td>
                                        <div class="adherent-name">${adherent.nom || ''}</div>
                                    </td>
                                    <td>${adherent.prenom || ''}</td>
                                    <td class="contact-info">${adherent.email || '-'}</td>
                                    <td class="contact-info">${adherent.phone || '-'}</td>
                                    <td class="date-info">${adherent.date_naissance ? formatDateForPrint(adherent.date_naissance, true) : '-'}</td>
                                    <td class="date-info">${adherent.dernier_date_debut ? formatDateForPrint(adherent.dernier_date_debut) : '-'}</td>
                                    <td class="date-info">${adherent.dernier_date_fin ? formatDateForPrint(adherent.dernier_date_fin) : '-'}</td>
                                    <td>
                                        <span class="status-badge ${getStatusClass(adherent.statut_abonnement)}">
                                            ${getStatusLabel(adherent.statut_abonnement)}
                                        </span>
                                    </td>
                                    <td class="date-info">${formatDateForPrint(adherent.created_at) || new Date().toLocaleDateString('fr-FR')}</td>
                                </tr>
                            `;
        }).join('')}
                    </tbody>
                </table>

                <div class="print-summary">
                    <strong>Résumé:</strong> ${adherents.length} adhérent(s) trouvé(s) 
                    ${searchTerm ? `pour la recherche: "${searchTerm}"` : ''}
                    <br>
                    <strong>Statistiques:</strong> 
                    ${adherents.filter(a => a.statut_abonnement === 'nonexpirer_payer').length} valides payés, 
                    ${adherents.filter(a => a.statut_abonnement === 'nonexpirer_non_payer').length} valides non payés,
                    ${adherents.filter(a => a.statut_abonnement?.includes('expirer')).length} expirés,
                    ${adherents.filter(a => a.statut_abonnement === 'sans_abonnement').length} sans abonnement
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

        showSnackbar('Impression lancée', 'success');
    };

    const handleExportCSV = () => {
        const headers = [
            'Nom',
            'Prénom',
            'Email',
            'Téléphone',
            'Date de naissance',
            'Date début',
            'Date fin',
            'Statut',
            'Date d\'inscription'
        ];

        const csvData = adherents.map(adherent => {
            const getStatusLabel = (statut) => {
                const statusLabels = {
                    'sans_abonnement': 'Sans abonnement',
                    'expirer_payer': 'Expiré - Payé',
                    'expirer_non_payer': 'Expiré - Non payé',
                    'nonexpirer_payer': 'Valide - Payé',
                    'nonexpirer_non_payer': 'Valide - Non payé'
                };
                return statusLabels[statut] || statut;
            };

            return [
                adherent.nom,
                adherent.prenom,
                adherent.email || '',
                adherent.phone || '',
                adherent.date_naissance ? formatDateForPrint(adherent.date_naissance, true) : '',
                adherent.dernier_date_debut ? formatDateForPrint(adherent.dernier_date_debut) : '',
                adherent.dernier_date_fin ? formatDateForPrint(adherent.dernier_date_fin) : '',
                getStatusLabel(adherent.statut_abonnement),
                formatDateForPrint(adherent.created_at) || new Date().toLocaleDateString('fr-FR')
            ];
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

        showSnackbar('Export CSV réussi', 'success');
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

export default PrintAdherents;