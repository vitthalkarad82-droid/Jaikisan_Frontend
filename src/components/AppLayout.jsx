import { useState } from 'react';
import { AppBar, Avatar, Box, Chip, CssBaseline, Divider, Drawer, IconButton, List, ListItemButton, ListItemIcon, ListItemText, Stack, Toolbar, Tooltip, Typography, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { DashboardRounded, Inventory2Rounded, ReceiptLongRounded, AssignmentRounded, SwapHorizRounded, AssessmentRounded, StorefrontRounded, MenuRounded, LogoutRounded, AgricultureRounded } from '@mui/icons-material';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/authSlice';
import { api } from '../services/api';

const drawerWidth = 272;
const links = [
  ['/', 'Dashboard', DashboardRounded, false],
  ['inventory', 'Inventory', Inventory2Rounded, false],
  ['sales', 'Sales', ReceiptLongRounded, false],
  ['requests', 'Requests', AssignmentRounded, false],
  ['transfers', 'Transfers', SwapHorizRounded, true],
  ['reports', 'Reports', AssessmentRounded, true],
  ['franchises', 'Franchises', StorefrontRounded, true],
];

export default function AppLayout() {
  const nav = useNavigate();
  const loc = useLocation();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const theme = useTheme();
  const mobile = useMediaQuery(theme.breakpoints.down('md'));
  const [open, setOpen] = useState(false);
  const isAdmin = user?.role_name === 'Super Admin' || user?.role_name === 'Company Admin';
  const visibleLinks = links.filter(([, , , adminOnly]) => isAdmin || !adminOnly);
  const initials = (user?.name || 'J K').split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase();
  const closeAndNavigate = (path) => { nav(path); setOpen(false); };
  const handleLogout = async () => {
    try { await api.post('/auth/logout'); } catch (_) { /* Local logout still protects the client if the network is unavailable. */ }
    dispatch(logout());
    nav('/login');
  };

  const navigation = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', p: 1.5 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, px: 1.25, pt: 1, pb: 3 }}>
        <Box sx={{ width: 38, height: 38, display: 'grid', placeItems: 'center', borderRadius: 2.5, bgcolor: 'primary.main', color: '#fff', boxShadow: '0 8px 18px rgba(13, 92, 69, .22)' }}><AgricultureRounded /></Box>
        <Box><Typography sx={{ fontWeight: 800, fontSize: 18, letterSpacing: '-.4px' }}>JayKisan</Typography><Typography sx={{ fontSize: 10, letterSpacing: 1.1, color: 'text.secondary', fontWeight: 700 }}>OPERATIONS</Typography></Box>
      </Box>
      <Typography variant="overline" sx={{ px: 1.25, pb: 1, color: 'text.secondary', fontSize: 10, letterSpacing: 1.1 }}>Workspace</Typography>
      <List disablePadding>
        {visibleLinks.map(([path, label, Icon]) => {
          const to = path === '/' ? '/' : `/${path}`;
          const selected = loc.pathname === to || (path !== '/' && loc.pathname.startsWith(`${to}/`));
          return <ListItemButton key={label} selected={selected} onClick={() => closeAndNavigate(to)} aria-current={selected ? 'page' : undefined}>
            <ListItemIcon><Icon fontSize="small" /></ListItemIcon><ListItemText primary={label} primaryTypographyProps={{ fontSize: 14, fontWeight: selected ? 750 : 600 }} />
          </ListItemButton>;
        })}
      </List>
      <Box sx={{ mt: 'auto', p: 1.5, borderRadius: 3, bgcolor: 'rgba(13,92,69,.055)' }}>
        <Typography sx={{ fontSize: 12, fontWeight: 750, color: 'primary.dark' }}>Need help?</Typography>
        <Typography sx={{ mt: .35, fontSize: 11.5, lineHeight: 1.5, color: 'text.secondary' }}>Your workspace keeps stock, requests, transfers, and sales in sync.</Typography>
      </Box>
    </Box>
  );

  return <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }} className="app-shell">
    <CssBaseline />
    <AppBar position="fixed" elevation={0} color="transparent" sx={{ zIndex: (value) => value.zIndex.drawer + 1, bgcolor: 'rgba(255,255,255,.88)', backdropFilter: 'blur(14px)', borderBottom: '1px solid', borderColor: 'divider' }}>
      <Toolbar sx={{ minHeight: { xs: 64, md: 72 }, px: { xs: 1.5, md: 3 } }}>
        {mobile && <IconButton onClick={() => setOpen(true)} aria-label="Open navigation" sx={{ mr: 1 }}><MenuRounded /></IconButton>}
        <Box sx={{ flexGrow: 1 }}><Typography sx={{ fontSize: 14, fontWeight: 750, color: 'text.primary' }}>{loc.pathname === '/' ? 'Overview' : loc.pathname.split('/').filter(Boolean)[0]?.replace(/^./, (v) => v.toUpperCase())}</Typography><Typography sx={{ display: { xs: 'none', sm: 'block' }, fontSize: 12, color: 'text.secondary' }}>JayKisan franchise operations platform</Typography></Box>
        {user && <Stack direction="row" spacing={1.25} alignItems="center"><Chip label={user.role_name || 'Team member'} size="small" variant="outlined" sx={{ display: { xs: 'none', sm: 'flex' } }} /><Tooltip title={`${user.name || 'User'} — Sign out`}><IconButton onClick={handleLogout} aria-label="Logout"><Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main', fontSize: 12, fontWeight: 800 }}>{initials}</Avatar></IconButton></Tooltip></Stack>}
      </Toolbar>
    </AppBar>
    <Drawer variant={mobile ? 'temporary' : 'permanent'} open={mobile ? open : true} onClose={() => setOpen(false)} ModalProps={{ keepMounted: true }} sx={{ width: { md: drawerWidth }, flexShrink: 0, '& .MuiDrawer-paper': { width: drawerWidth, boxSizing: 'border-box' } }}>{navigation}</Drawer>
    <Box component="main" className="content-shell" sx={{ flexGrow: 1, minWidth: 0, mt: { xs: '64px', md: '72px' }, p: { xs: 2, sm: 3, lg: 4 } }}><Outlet /></Box>
  </Box>;
}
