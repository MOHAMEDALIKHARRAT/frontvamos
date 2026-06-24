import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Commentaire.css';



const Commentaire = () => {
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ;
    const token = localStorage.getItem('authToken');
    const { id } = useParams(); // ID de l'adhérent depuis l'URL
    const navigate = useNavigate();
    const [commentaires, setCommentaires] = useState([]);
    const [nouveauCommentaire, setNouveauCommentaire] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [editText, setEditText] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [successMessage, setSuccessMessage] = useState('');
    const [stats, setStats] = useState(null);
    
    // Récupérer l'ID du coach depuis localStorage
    const [coachId, setCoachId] = useState(null);
    const savedData = localStorage.getItem('user');
    const isAdherent = localStorage.getItem('userRole') === 'client';

    // Charger le coachId depuis localStorage au démarrage
    useEffect(() => {

        
        if (savedData) {
            try {
                const user = JSON.parse(savedData);
                
                if (id) {
                    setCoachId(user);
                } else {
                    console.log('Aucun ID trouvé dans l\'objet user');
                }
            } catch (err) {
                console.error('Erreur de parsing user data:', err);
            }
        } else {
            console.log('Aucune donnée utilisateur dans localStorage');
        }
    }, []);


    // Fonctions utilitaires
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getTimeAgo = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffInSeconds = Math.floor((now - date) / 1000);
        
        if (diffInSeconds < 60) return 'À l\'instant';
        if (diffInSeconds < 3600) {
            const minutes = Math.floor(diffInSeconds / 60);
            return `Il y a ${minutes} minute${minutes > 1 ? 's' : ''}`;
        }
        if (diffInSeconds < 86400) {
            const hours = Math.floor(diffInSeconds / 3600);
            return `Il y a ${hours} heure${hours > 1 ? 's' : ''}`;
        }
        if (diffInSeconds < 604800) {
            const days = Math.floor(diffInSeconds / 86400);
            return `Il y a ${days} jour${days > 1 ? 's' : ''}`;
        }
        return formatDate(dateString);
    };

    // Récupérer les données
    const fetchData = async () => {
        try {
            setLoading(true);
            setError(null);

            // Récupérer les commentaires
            const commentairesResponse = await axios.get(
                `${API_BASE_URL}/suivie/adherent/${id}` , {
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      }
            );

            if (commentairesResponse.data.success) {
                setCommentaires(commentairesResponse.data.data);
            } else {
                setError(commentairesResponse.data.message || 'Erreur lors du chargement');
            }

            // Récupérer les stats
            const statsResponse = await axios.get(
                `${API_BASE_URL}/suivie/stats/${id}` , {
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      }
            );

            if (statsResponse.data.success) {
                setStats(statsResponse.data.data);
            }

        } catch (err) {
            console.error('Erreur API:', err);
            
            if (err.response) {
                const status = err.response.status;
                const data = err.response.data;
                
                switch (status) {
                    case 400:
                        setError(data.message || 'Données invalides');
                        break;
                    case 404:
                        setError(data.message || 'Aucun commentaire trouvé');
                        break;
                    case 500:
                        setError('Erreur serveur. Veuillez réessayer plus tard.');
                        break;
                    default:
                        setError(data.message || `Erreur ${status}`);
                }
            } else if (err.request) {
                setError('Impossible de contacter le serveur');
            } else {
                setError('Erreur lors du chargement des données');
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (id) {
            fetchData();
        }
    }, [id]);

    // Ajouter un commentaire
    const handleAjouterCommentaire = async () => {
        
        if (!nouveauCommentaire.trim()) {
            setError('Veuillez écrire un commentaire');
            return;
        }

        if (!coachId) {
            setError('Coach non identifié. Veuillez vous connecter.');
            return;
        }

        try {
            setError(null);
            const response = await axios.post(
                `${API_BASE_URL}/suivie/`,
                {
                    commentaire: nouveauCommentaire,
                    id_adherent: parseInt(id),
                    id_coach: parseInt(coachId)
                }
                 , {
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      }
            );

            if (response.data.success) {
                setCommentaires([response.data.data, ...commentaires]);
                setNouveauCommentaire('');
                setSuccessMessage('Commentaire ajouté avec succès');
                setTimeout(() => setSuccessMessage(''), 3000);
                
                // Mettre à jour les stats
                if (stats) {
                    setStats({
                        ...stats,
                        total_commentaires: (stats.total_commentaires || 0) + 1
                    });
                }
            } else {
                setError(response.data.message || 'Erreur lors de l\'ajout');
            }
        } catch (err) {
            console.error('Erreur lors de l\'ajout:', err);
            
            if (err.response) {
                const errorMsg = err.response.data?.message || `Erreur ${err.response.status}`;
                setError(errorMsg);
            } else if (err.request) {
                setError('Impossible de contacter le serveur');
            } else {
                setError('Erreur lors de l\'ajout du commentaire');
            }
        }
    };

    // Mettre à jour un commentaire
    const handleUpdateCommentaire = async (commentId) => {
        
        if (!editText.trim()) {
            setError('Le commentaire ne peut pas être vide');
            return;
        }

        if (!coachId) {
            setError('Coach non identifié. Veuillez vous reconnecter.');
            return;
        }

        try {
            setError(null);
            const response = await axios.put(
                `${API_BASE_URL}/suivie/${commentId}`,
                {
                    commentaire: editText,
                    id_coach: parseInt(coachId)
                } , {
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      }
            );

            if (response.data.success) {
                setCommentaires(commentaires.map(comment => 
                    comment.id === commentId ? response.data.data : comment
                ));
                setEditingId(null);
                setEditText('');
                setSuccessMessage('Commentaire modifié avec succès');
                setTimeout(() => setSuccessMessage(''), 3000);
            } else {
                setError(response.data.message || 'Erreur lors de la modification');
            }
        } catch (err) {
            console.error('Erreur lors de la modification:', err);
            
            if (err.response) {
                const errorMsg = err.response.data?.message || `Erreur ${err.response.status}`;
                setError(errorMsg);
                
                if (err.response.status === 403) {
                    setError('Vous ne pouvez modifier que vos propres commentaires');
                }
            } else {
                setError('Erreur lors de la modification du commentaire');
            }
        }
    };

    // Supprimer un commentaire
    const handleDeleteCommentaire = async (commentId) => {
        
        if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce commentaire ?')) {
            return;
        }

        if (!coachId) {
            setError('Coach non identifié. Veuillez vous reconnecter.');
            return;
        }

        try {
            setError(null);
            const response = await axios.delete(
                `${API_BASE_URL}/suivie/${commentId}`,
                {
                    data: { id_coach: parseInt(coachId) }
                } , {
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      }
            );

            if (response.data.success) {
                setCommentaires(commentaires.filter(comment => comment.id !== commentId));
                setSuccessMessage('Commentaire supprimé avec succès');
                setTimeout(() => setSuccessMessage(''), 3000);
                
                // Mettre à jour les stats
                if (stats) {
                    setStats({
                        ...stats,
                        total_commentaires: Math.max(0, (stats.total_commentaires || 0) - 1)
                    });
                }
            } else {
                setError(response.data.message || 'Erreur lors de la suppression');
            }
        } catch (err) {
            console.error('Erreur lors de la suppression:', err);
            
            if (err.response) {
                const errorMsg = err.response.data?.message || `Erreur ${err.response.status}`;
                setError(errorMsg);
                
                if (err.response.status === 403) {
                    setError('Vous ne pouvez supprimer que vos propres commentaires');
                }
            } else {
                setError('Erreur lors de la suppression du commentaire');
            }
        }
    };

    // Vérifier si l'utilisateur est propriétaire du commentaire
    const isCommentOwner = (commentaire) => {
        const isOwner = commentaire.id_coach == coachId;
        return isOwner;
    };

    // Commencer l'édition
    const startEditing = (commentaire) => {
        if (isCommentOwner(commentaire)) {
            setEditingId(commentaire.id);
            setEditText(commentaire.commentaire);
        } else {
            setError('Vous ne pouvez modifier que vos propres commentaires');
        }
    };

    // Annuler l'édition
    const cancelEditing = () => {
        setEditingId(null);
        setEditText('');
    };

    if (loading) {
        return (
            <div className="suivie-container">
                <div className="loading">
                    <div className="spinner"></div>
                    <p>Chargement du suivi...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="suivie-container">
            {/* En-tête */}
            <div className="suivie-header">
                <div className="header-left">
                    <button className="btn-back" onClick={() => navigate(-1)}>
                        <i className="fas fa-arrow-left"></i> Retour
                    </button>
                    <h1>
                        <i className="fas fa-comment-medical"></i>
                        Suivi de l'adhérent #{id}
                    </h1>
                </div>
                
                {stats && (
                    <div className="stats">
                        <div className="stat-item">
                            <i className="fas fa-comments"></i>
                            <span className="stat-value">{stats.total_commentaires || 0}</span>
                            <span className="stat-label">Commentaires</span>
                        </div>
                        <div className="stat-item">
                            <i className="fas fa-users"></i>
                            <span className="stat-value">{stats.total_coaches || 0}</span>
                            <span className="stat-label">Coach(s)</span>
                        </div>
                    </div>
                )}
            </div>

            {/* Messages */}
            {error && (
                <div className="alert alert-error">
                    <i className="fas fa-exclamation-circle"></i>
                    <span>{error}</span>
                    <button onClick={() => setError(null)} className="close-btn">
                        <i className="fas fa-times"></i>
                    </button>
                </div>
            )}
            
            {successMessage && (
                <div className="alert alert-success">
                    <i className="fas fa-check-circle"></i>
                    <span>{successMessage}</span>
                </div>
            )}

            {/* Info coach */}
             {!isAdherent && (
            <div className="coach-info">
                <div className="coach-avatar">
                    <i className="fas fa-user-tie"></i>
                </div>
               
                <div className="coach-details">
                    <h3>Coach connecté</h3>
                    {!coachId && (
                        <small className="text-warning">
                            <i className="fas fa-exclamation-triangle"></i>
                            Veuillez vous connecter pour commenter
                        </small>
                    )}
                </div>

            </div>
            )}

            {/* Formulaire d'ajout */}
             {!isAdherent && (
            <div className="comment-form">
                <textarea
                    className="comment-input"
                    placeholder={coachId ? "Écrivez votre commentaire ici..." : "Connectez-vous pour commenter"}
                    value={nouveauCommentaire}
                    onChange={(e) => setNouveauCommentaire(e.target.value)}
                    rows="4"
                    disabled={!coachId}
                />
                
                <div className="form-actions">
                    <div className="char-count">
                        {nouveauCommentaire.length}/1000 caractères
                    </div>
                    <button 
                        className="btn-ajouter"
                        onClick={handleAjouterCommentaire}
                        disabled={!nouveauCommentaire.trim() || !coachId}
                    >
                        <i className="fas fa-paper-plane"></i> Publier
                    </button>
                </div>
            </div>
            )}

            {/* Liste des commentaires */}
            <div className="commentaires-section">
                <h2 className="section-title">
                    <i className="fas fa-history"></i>
                    Historique des commentaires
                    <span className="badge">{commentaires.length}</span>
                </h2>

                {commentaires.length === 0 ? (
                    <div className="empty-state">
                        <i className="fas fa-comment-slash"></i>
                        <h3>Aucun commentaire pour le moment</h3>
                        <p>Soyez le premier à commenter le suivi de cet adhérent</p>
                    </div>
                ) : (
                    <div className="commentaires-list">
                        {commentaires.map((commentaire) => (
                            <div 
                                key={commentaire.id} 
                                className={`commentaire-card ${isCommentOwner(commentaire) ? 'own-comment' : ''}`}
                            >
                                <div className="commentaire-header">
                                    <div className="author-info">
                                        <div className="author-avatar">
                                            {commentaire.coach_prenom?.charAt(0) || 
                                             commentaire.coach_nom?.charAt(0) || 
                                             commentaire.coach_email?.charAt(0).toUpperCase() || 
                                             'C'}
                                        </div>
                                        <div className="author-details">
                                            <div className="author-name">
                                                <strong>
                                                    {commentaire.coach_prenom || 
                                                     commentaire.coach_nom || 
                                                     commentaire.coach_email || 
                                                     'Coach'}
                                                </strong>
                                                {isCommentOwner(commentaire) && (
                                                    <span className="owner-badge">
                                                        <i className="fas fa-crown"></i> Vous 
                                                    </span>
                                                )}
                                                <span className="coach-id">
                                                    (ID: {commentaire.id_coach})
                                                </span>
                                            </div>
                                            <div className="comment-metadata">
                                                <span className="time-ago">
                                                    <i className="far fa-clock"></i>
                                                    {getTimeAgo(commentaire.created_at)}
                                                </span>
                                                {commentaire.updated_at !== commentaire.created_at && (
                                                    <span className="edited-label">
                                                        <i className="fas fa-pen"></i> modifié
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    
                                    {isCommentOwner(commentaire) && (
                                        <div className="action-buttons">
                                            {editingId === commentaire.id ? (
                                                <>
                                                    <button 
                                                        className="btn-icon btn-save"
                                                        onClick={() => handleUpdateCommentaire(commentaire.id)}
                                                        title="Enregistrer"
                                                    >
                                                        <i className="fas fa-check"></i>
                                                    </button>
                                                    <button 
                                                        className="btn-icon btn-cancel"
                                                        onClick={cancelEditing}
                                                        title="Annuler"
                                                    >
                                                        <i className="fas fa-times"></i>
                                                    </button>
                                                </>
                                            ) : (
                                                <>
                                                    <button 
                                                        className="btn-icon btn-edit"
                                                        onClick={() => startEditing(commentaire)}
                                                        title="Modifier"
                                                    >
                                                        <i className="fas fa-edit"></i>
                                                    </button>
                                                    <button 
                                                        className="btn-icon btn-delete"
                                                        onClick={() => handleDeleteCommentaire(commentaire.id)}
                                                        title="Supprimer"
                                                    >
                                                        <i className="fas fa-trash"></i>
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    )}
                                </div>

                                <div className="commentaire-content">
                                    {editingId === commentaire.id ? (
                                        <div className="edit-container">
                                            <textarea
                                                className="edit-textarea"
                                                value={editText}
                                                onChange={(e) => setEditText(e.target.value)}
                                                rows="3"
                                                autoFocus
                                            />
                                            <div className="edit-char-count">
                                                {editText.length}/1000 caractères
                                            </div>
                                        </div>
                                    ) : (
                                        <p className="comment-text">{commentaire.commentaire}</p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Commentaire;