import { IconButton, Paper, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import CenterFocusStrongOutlinedIcon from '@mui/icons-material/CenterFocusStrongOutlined';
import { Panel, useReactFlow, useStore } from 'reactflow';

export const CanvasZoomControls = () => {
  const { zoomIn, zoomOut, fitView } = useReactFlow();
  const zoom = useStore((state) => state.transform[2]);
  const zoomPercent = Math.round(zoom * 100);

  return (
    <Panel position="top-right">
      <Paper
        elevation={0}
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.5,
          px: 1,
          py: 0.5,
          borderRadius: 2,
          border: '1px solid #e2e8f0',
          bgcolor: '#ffffff',
          boxShadow: '0 2px 8px rgba(15, 23, 42, 0.08)',
        }}
      >
        <Typography variant="caption" fontWeight={700} sx={{ px: 0.75, minWidth: 36, textAlign: 'center' }}>
          {zoomPercent}%
        </Typography>
        <IconButton size="small" onClick={() => zoomOut()} aria-label="Zoom out">
          <RemoveIcon fontSize="small" />
        </IconButton>
        <IconButton size="small" onClick={() => zoomIn()} aria-label="Zoom in">
          <AddIcon fontSize="small" />
        </IconButton>
        <IconButton size="small" onClick={() => fitView({ padding: 0.2 })} aria-label="Fit view">
          <CenterFocusStrongOutlinedIcon fontSize="small" />
        </IconButton>
      </Paper>
    </Panel>
  );
};
