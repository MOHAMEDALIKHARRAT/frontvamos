import React, { useState } from 'react';
import { TextField, Button, MenuItem, Select, FormControl, InputLabel, Box, Typography, Link } from '@mui/material';

const Register = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('recepcioniste');
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/users/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password, role })
      });

      const data = await response.json();
      if (response.ok) {
        window.location.href = '/';
      } else {
        setError(data.error || 'Registration failed');
      }
    } catch (err) {
      console.error('Fetch error:', err);
      setError('An error occurred. Please check your network or server.');
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        backgroundColor: '#4682b4',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <Box
        sx={{
          backgroundColor: 'white',
          padding: '24px',
          borderRadius: '8px',
          boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
          width: '100%',
          maxWidth: '400px',
        }}
      >
        <Typography variant="h5" align="center" sx={{ marginBottom: '16px', fontWeight: 'bold' }}>
          Inscription
        </Typography>

        {error && (
          <Box
            sx={{
              backgroundColor: '#ffe6e6',
              border: '1px solid #ff3333',
              color: '#ff3333',
              padding: '8px 16px',
              borderRadius: '4px',
              marginBottom: '16px',
              textAlign: 'center',
            }}
          >
            {error}
          </Box>
        )}

        <form onSubmit={handleSubmit}>
          <Box sx={{ marginBottom: '16px' }}>
            <Typography variant="body2" sx={{ marginBottom: '4px', color: '#333' }}>
              Email:
            </Typography>
            <TextField
              fullWidth
              variant="outlined"
              placeholder="Enter email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '4px',
                  '& fieldset': { borderColor: '#ccc' },
                  '&:hover fieldset': { borderColor: '#aaa' },
                },
              }}
            />
          </Box>

          <Box sx={{ marginBottom: '16px' }}>
            <Typography variant="body2" sx={{ marginBottom: '4px', color: '#333' }}>
              Password:
            </Typography>
            <TextField
              fullWidth
              variant="outlined"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '4px',
                  '& fieldset': { borderColor: '#ccc' },
                  '&:hover fieldset': { borderColor: '#aaa' },
                },
              }}
            />
          </Box>

          <Box sx={{ marginBottom: '16px' }}>
            <Typography variant="body2" sx={{ marginBottom: '4px', color: '#333' }}>
              Rôle:
            </Typography>
            <FormControl fullWidth variant="outlined">
              <Select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                label="Rôle"
                sx={{
                  borderRadius: '4px',
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: '#ccc' },
                  '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#aaa' },
                }}
              >
                <MenuItem value="admin">Admin</MenuItem>
                <MenuItem value="recepcioniste">Réceptionniste</MenuItem>
                <MenuItem value="coach">Coach</MenuItem>
              </Select>
            </FormControl>
          </Box>

          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{
              backgroundColor: '#2f4f4f',
              color: 'white',
              padding: '12px',
              borderRadius: '4px',
              '&:hover': { backgroundColor: '#1e3a3a' },
            }}
          >
            S'INSCRIRE
          </Button>
        </form>

        <Box sx={{ marginTop: '16px', textAlign: 'center' }}>
          <Typography variant="body2">
            Déjà un compte?{' '}
            <Link href="/" sx={{ color: '#4682b4' }}>
              Se connecter
            </Link>
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default Register;