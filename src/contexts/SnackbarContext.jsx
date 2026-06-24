import React, { createContext, useState, useCallback } from 'react';
import { Snackbar, Alert } from '@mui/material';

export const SnackbarContext = createContext();

export const SnackbarProvider = ({ children }) => {
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: '',
        severity: 'info', // 'success', 'error', 'warning', 'info'
        duration: 6000
    });

    const showSnackbar = useCallback((message, severity = 'info', duration = 6000) => {
        setSnackbar({
            open: true,
            message,
            severity,
            duration
        });
    }, []);

    const hideSnackbar = useCallback((event, reason) => {
        if (reason === 'clickaway') {
            return;
        }
        setSnackbar(prev => ({ ...prev, open: false }));
    }, []);

    return (
        <SnackbarContext.Provider value={{ showSnackbar }}>
            {children}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={snackbar.duration}
                onClose={hideSnackbar}
                anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
            >
                <Alert
                    onClose={hideSnackbar}
                    severity={snackbar.severity}
                    sx={{
                        width: '100%',
                        ...(snackbar.severity === 'success' && {
                            backgroundColor: '#4caf50',
                            color: '#ffffff',
                            '& .MuiAlert-icon': {
                                color: '#ffffff'
                            }
                        }),
                        ...(snackbar.severity === 'error' && {
                            backgroundColor: '#f44336',
                            color: '#ffffff',
                            '& .MuiAlert-icon': {
                                color: '#ffffff'
                            }
                        }),
                        ...(snackbar.severity === 'warning' && {
                            backgroundColor: '#ff9800',
                            color: '#ffffff',
                            '& .MuiAlert-icon': {
                                color: '#ffffff'
                            }
                        }),
                        ...(snackbar.severity === 'info' && {
                            backgroundColor: '#2196f3',
                            color: '#ffffff',
                            '& .MuiAlert-icon': {
                                color: '#ffffff'
                            }
                        })
                    }}
                    variant="filled"
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </SnackbarContext.Provider>
    );
};
