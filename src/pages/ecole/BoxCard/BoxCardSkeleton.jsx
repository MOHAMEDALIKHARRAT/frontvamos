import React from 'react';
import {
    Card,
    CardContent,
    CardHeader,
    Divider,
    Skeleton,
    Grid
} from '@mui/material';

export const BoxCardSkeleton = () => {
    return (
        <Grid container spacing={3}>
            {[...Array(6)].map((_, index) => (
                <Grid item xs={12} sm={6} md={4} lg={3} key={index}>
                    <Card elevation={2} sx={{ borderRadius: 3, height: 280 }}>
                        <CardHeader
                            avatar={<Skeleton variant="circular" width={48} height={48} />}
                            action={<Skeleton variant="circular" width={32} height={32} />}
                            title={<Skeleton variant="text" height={32} />}
                            subheader={<Skeleton variant="text" height={20} />}
                        />
                        <Divider />
                        <CardContent>
                            {[...Array(3)].map((_, i) => (
                                <Skeleton key={i} variant="rounded" height={48} sx={{ mb: 1 }} />
                            ))}
                        </CardContent>
                    </Card>
                </Grid>
            ))}
        </Grid>
    );
};

export default BoxCardSkeleton;