import React, { useState } from 'react';
import { TextField, Button, Checkbox, FormControlLabel, Box, Typography } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/users/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('authToken', data.token);

        try {
          const decodedToken = jwtDecode(data.token);
          localStorage.setItem('userEmail', decodedToken.email || email);
          localStorage.setItem('userRole', decodedToken.role || 'user');
          localStorage.setItem('Adherent', decodedToken.idAdherent);
          localStorage.setItem('user', decodedToken.id);
        } catch (decodeError) {
          console.error('JWT decode error:', decodeError);
          localStorage.removeItem('authToken');
          setError('Failed to process authentication token.');
          return;
        }

        const from = location.state?.from?.pathname || '/principal';
        navigate(from, { replace: true });
      } else {
        setError(data.error || 'Invalid email or password');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError(
        err.message.includes('Failed to fetch') 
          ? 'Cannot connect to the server. Please ensure the backend is running'
          : 'An unexpected error occurred. Please try again later.'
      );
      localStorage.removeItem('authToken');
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        backgroundColor: '#0a0a0a',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundImage: `
          radial-gradient(circle at 20% 50%, rgba(212, 175, 55, 0.15) 0%, transparent 50%),
          radial-gradient(circle at 80% 20%, rgba(212, 175, 55, 0.1) 0%, transparent 50%),
          radial-gradient(circle at 40% 80%, rgba(255, 255, 255, 0.05) 0%, transparent 50%)
        `,
        position: 'relative',
        overflow: 'hidden',
        padding: '20px', // Padding général pour mobile
        '@media (min-width: 768px)': {
          padding: '0', // Pas de padding sur desktop
        }
      }}
    >
      {/* Effet de lignes décoratives */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundImage: `
            linear-gradient(90deg, transparent 98%, rgba(212, 175, 55, 0.1) 100%),
            linear-gradient(180deg, transparent 98%, rgba(212, 175, 55, 0.1) 100%)
          `,
          backgroundSize: '50px 50px',
          opacity: 0.3,
          '@media (max-width: 767px)': {
            backgroundSize: '30px 30px', // Plus petit sur mobile
          }
        }}
      />
      
      {/* Points lumineux */}
      <Box
        sx={{
          position: 'absolute',
          width: '300px',
          height: '300px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(212, 175, 55, 0.2) 0%, transparent 70%)',
          top: '10%',
          left: '10%',
          animation: 'pulse 8s infinite alternate',
          '@media (max-width: 767px)': {
            width: '150px', // Plus petit sur mobile
            height: '150px',
            top: '5%',
            left: '5%',
          }
        }}
      />
      
      <Box
        sx={{
          backgroundColor: 'rgba(255, 255, 255, 0.05)',
          backdropFilter: 'blur(10px)',
          padding: '45px',
          borderRadius: '20px',
          boxShadow: `
            0 25px 50px rgba(0, 0, 0, 0.5),
            0 0 0 1px rgba(212, 175, 55, 0.3),
            inset 0 1px 0 rgba(255, 255, 255, 0.1)
          `,
          width: '100%',
          maxWidth: '500px',
          border: '1px solid rgba(212, 175, 55, 0.2)',
          position: 'relative',
          zIndex: 1,
          '@media (max-width: 767px)': {
            padding: '30px', // Moins de padding sur mobile
            borderRadius: '15px', // Bords moins arrondis
            maxWidth: '100%', // Prend toute la largeur sur mobile
          }
        }}
      >
        {/* Bordure décorative */}
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '4px',
            background: 'linear-gradient(90deg, #d4af37, #000000, #d4af37)',
            borderRadius: '20px 20px 0 0',
            '@media (max-width: 767px)': {
              borderRadius: '15px 15px 0 0', // Correspond au borderRadius du container
            }
          }}
        />

        <Typography 
          variant="h3" 
          align="center" 
          sx={{ 
            marginBottom: '35px', 
            fontWeight: '800',
            color: '#d4af37',
            textTransform: 'uppercase',
            letterSpacing: '3px',
            textShadow: '0 2px 10px rgba(212, 175, 55, 0.5)',
            position: 'relative',
            '&::after': {
              content: '""',
              position: 'absolute',
              bottom: '-10px',
              left: '50%',
              transform: 'translateX(-50%)',
              width: '100px',
              height: '3px',
              background: 'linear-gradient(90deg, transparent, #d4af37, transparent)',
              borderRadius: '2px',
            },
            '@media (max-width: 767px)': {
              fontSize: '1.8rem', // Police plus petite
              marginBottom: '25px', // Moins d'espace
              letterSpacing: '2px', // Moins d'espacement
              '&::after': {
                width: '80px', // Ligne plus courte
                bottom: '-8px', // Position ajustée
              }
            }
          }}
        >
          Connexion
        </Typography>

        {error && (
          <Box
            sx={{
              backgroundColor: 'rgba(211, 47, 47, 0.15)',
              border: '1px solid rgba(211, 47, 47, 0.5)',
              color: '#ff6b6b',
              padding: '15px 20px',
              borderRadius: '10px',
              marginBottom: '25px',
              textAlign: 'center',
              fontWeight: '500',
              fontSize: '15px',
              backdropFilter: 'blur(5px)',
              boxShadow: '0 5px 15px rgba(211, 47, 47, 0.2)',
              '@media (max-width: 767px)': {
                padding: '12px 16px', // Moins de padding
                fontSize: '14px', // Police plus petite
                marginBottom: '20px', // Moins d'espace
              }
            }}
          >
            {error}
          </Box>
        )}

        <form onSubmit={handleSubmit}>
          <Box sx={{ marginBottom: '25px',
            '@media (max-width: 767px)': {
              marginBottom: '20px', // Moins d'espace entre les champs
            }
          }}>
            <Typography variant="body1" sx={{ 
              marginBottom: '12px', 
              color: '#d4af37', 
              fontWeight: '600',
              fontSize: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              '@media (max-width: 767px)': {
                fontSize: '15px', // Police plus petite
                marginBottom: '10px', // Moins d'espace
                gap: '8px', // Moins d'espace entre l'icône et le texte
              }
            }}>
              <Box
                component="span"
                sx={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  backgroundColor: '#d4af37',
                  display: 'inline-block',
                  '@media (max-width: 767px)': {
                    width: '6px', // Point plus petit
                    height: '6px',
                  }
                }}
              />
              Email
            </Typography>
            <TextField
              fullWidth
              variant="outlined"
              placeholder="votre@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              required
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '10px',
                  backgroundColor: 'rgba(0, 0, 0, 0.3)',
                  '& fieldset': { 
                    borderColor: 'rgba(212, 175, 55, 0.3)',
                    borderWidth: '2px'
                  },
                  '&:hover fieldset': { 
                    borderColor: '#d4af37',
                    borderWidth: '2px'
                  },
                  '&.Mui-focused fieldset': { 
                    borderColor: '#d4af37',
                    borderWidth: '2px',
                    boxShadow: '0 0 15px rgba(212, 175, 55, 0.3)'
                  },
                  '@media (max-width: 767px)': {
                    borderRadius: '8px', // Bords moins arrondis
                  }
                },
                '& .MuiInputBase-input': {
                  color: '#ffffff',
                  padding: '16px',
                  fontSize: '16px',
                  '&::placeholder': {
                    color: 'rgba(255, 255, 255, 0.5)',
                  },
                  '@media (max-width: 767px)': {
                    padding: '14px', // Moins de padding
                    fontSize: '15px', // Police plus petite
                  }
                },
              }}
            />
          </Box>

          <Box sx={{ marginBottom: '25px',
            '@media (max-width: 767px)': {
              marginBottom: '20px', // Moins d'espace
            }
          }}>
            <Typography variant="body1" sx={{ 
              marginBottom: '12px', 
              color: '#d4af37', 
              fontWeight: '600',
              fontSize: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              '@media (max-width: 767px)': {
                fontSize: '15px', // Police plus petite
                marginBottom: '10px', // Moins d'espace
                gap: '8px', // Moins d'espace
              }
            }}>
              <Box
                component="span"
                sx={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  backgroundColor: '#d4af37',
                  display: 'inline-block',
                  '@media (max-width: 767px)': {
                    width: '6px', // Point plus petit
                    height: '6px',
                  }
                }}
              />
              Mot de passe
            </Typography>
            <TextField
              fullWidth
              variant="outlined"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type={showPassword ? 'text' : 'password'}
              required
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '10px',
                  backgroundColor: 'rgba(0, 0, 0, 0.3)',
                  '& fieldset': { 
                    borderColor: 'rgba(212, 175, 55, 0.3)',
                    borderWidth: '2px'
                  },
                  '&:hover fieldset': { 
                    borderColor: '#d4af37',
                    borderWidth: '2px'
                  },
                  '&.Mui-focused fieldset': { 
                    borderColor: '#d4af37',
                    borderWidth: '2px',
                    boxShadow: '0 0 15px rgba(212, 175, 55, 0.3)'
                  },
                  '@media (max-width: 767px)': {
                    borderRadius: '8px', // Bords moins arrondis
                  }
                },
                '& .MuiInputBase-input': {
                  color: '#ffffff',
                  padding: '16px',
                  fontSize: '16px',
                  letterSpacing: showPassword ? 'normal' : '2px',
                  '&::placeholder': {
                    color: 'rgba(255, 255, 255, 0.5)',
                  },
                  '@media (max-width: 767px)': {
                    padding: '14px', // Moins de padding
                    fontSize: '15px', // Police plus petite
                  }
                },
              }}
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={showPassword}
                  onChange={(e) => setShowPassword(e.target.checked)}
                  sx={{
                    color: '#d4af37',
                    '&.Mui-checked': {
                      color: '#d4af37',
                    },
                    '&:hover': {
                      backgroundColor: 'rgba(212, 175, 55, 0.1)'
                    },
                    '@media (max-width: 767px)': {
                      transform: 'scale(0.9)', // Checkbox plus petite
                    }
                  }}
                />
              }
              label={
                <Typography sx={{ 
                  color: 'rgba(255, 255, 255, 0.7)', 
                  fontSize: '14px',
                  '@media (max-width: 767px)': {
                    fontSize: '13px', // Police plus petite
                  }
                }}>
                  Afficher le mot de passe
                </Typography>
              }
              sx={{ 
                marginTop: '12px',
                '@media (max-width: 767px)': {
                  marginTop: '10px', // Moins d'espace
                }
              }}
            />
          </Box>

          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{
              background: 'linear-gradient(135deg, #000000 0%, #1a1a1a 100%)',
              color: '#d4af37',
              padding: '18px',
              borderRadius: '10px',
              fontWeight: 'bold',
              fontSize: '18px',
              marginTop: '20px',
              border: '2px solid #d4af37',
              textTransform: 'uppercase',
              letterSpacing: '2px',
              position: 'relative',
              overflow: 'hidden',
              zIndex: 1,
              '&::before': {
                content: '""',
                position: 'absolute',
                top: 0,
                left: '-100%',
                width: '100%',
                height: '100%',
                background: 'linear-gradient(90deg, transparent, rgba(212, 175, 55, 0.4), transparent)',
                transition: 'left 0.7s',
                zIndex: -1,
              },
              '&:hover': { 
                background: 'linear-gradient(135deg, #d4af37 0%, #c19b2c 100%)',
                color: '#000000',
                borderColor: '#000000',
                transform: 'translateY(-3px)',
                boxShadow: '0 15px 30px rgba(212, 175, 55, 0.4)'
              },
              '&:hover::before': {
                left: '100%',
              },
              transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
              '@media (max-width: 767px)': {
                padding: '16px', // Moins de padding
                fontSize: '16px', // Police plus petite
                borderRadius: '8px', // Bords moins arrondis
                letterSpacing: '1px', // Moins d'espacement
                marginTop: '15px', // Moins d'espace
              }
            }}
          >
            Se Connecter
          </Button>
        </form>

        <Box sx={{ 
          marginTop: '35px', 
          textAlign: 'center',
          paddingTop: '25px',
          borderTop: '1px solid rgba(212, 175, 55, 0.2)',
          '@media (max-width: 767px)': {
            marginTop: '25px', // Moins d'espace
            paddingTop: '20px', // Moins de padding
          }
        }}>
          <Typography variant="body2" sx={{ 
            color: 'rgba(255, 255, 255, 0.6)',
            fontSize: '14px',
            '& span': {
              color: '#d4af37',
              fontWeight: 'bold',
              textShadow: '0 0 10px rgba(212, 175, 55, 0.3)'
            },
            '@media (max-width: 767px)': {
              fontSize: '13px', // Police plus petite
            }
          }}>
            © 2026 <span>VAMOS SFAX</span> - Tous droits réservés
          </Typography>
        </Box>
      </Box>

      {/* Styles d'animation */}
      <style jsx="true">{`
        @keyframes pulse {
          0% {
            opacity: 0.3;
            transform: scale(1);
          }
          100% {
            opacity: 0.5;
            transform: scale(1.1);
          }
        }
      `}</style>
    </Box>
  );
};

export default Login;