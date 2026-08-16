import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Alert, Box, Chip, CircularProgress, Paper, Stack, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import { api } from '../services/api';

export default function FranchiseRequests() {
  const { id } = useParams();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true); setErr('');
      try {
        const { data } = await api.get(`/requests/franchise/${id}`);
        if (active) setRows(data);
      } catch (e) {
        if (active) setErr(e.response?.data?.message || e.message || 'Unable to load requests');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [id]);

  return <Stack spacing={3}>
    <Paper sx={{ p: 3 }}>
      <Typography variant="h5" fontWeight={700}>Franchise Request Details</Typography>
      <Typography color="text.secondary">View request history with status progress for the selected franchise.</Typography>
    </Paper>
    <Paper sx={{ p: 3 }}>
      {loading ? <Box sx={{ py: 4, textAlign: 'center' }}><CircularProgress /></Box> : err ? <Alert severity="error">{err}</Alert> : !rows.length ? <Typography color="text.secondary">No requests found.</Typography> : <Table size="small"><TableHead><TableRow><TableCell>Product</TableCell><TableCell>Model</TableCell><TableCell>Qty</TableCell><TableCell>Status</TableCell><TableCell>Remarks</TableCell><TableCell>Date</TableCell></TableRow></TableHead><TableBody>{rows.map((row) => <TableRow key={row.id}><TableCell>{row.product_name}</TableCell><TableCell>{row.model_name}</TableCell><TableCell>{row.qty}</TableCell><TableCell><Chip label={row.status} size="small" color={row.status === 'Approved' ? 'success' : row.status === 'Rejected' ? 'error' : 'default'} /></TableCell><TableCell>{row.remarks || '—'}</TableCell><TableCell>{new Date(row.created_at).toLocaleDateString()}</TableCell></TableRow>)}</TableBody></Table>}
    </Paper>
  </Stack>;
}
