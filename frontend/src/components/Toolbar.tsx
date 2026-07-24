import { Box, Button, CircularProgress, Stack, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';
import FolderOpenOutlinedIcon from '@mui/icons-material/FolderOpenOutlined';

export type BuilderMode = 'builder' | 'preview';

interface ToolbarProps {
  mode: BuilderMode;
  onModeChange: (mode: BuilderMode) => void;
  onSave?: () => void;
  onLoad?: () => void;
  saving?: boolean;
  loading?: boolean;
}

export const Toolbar = ({
  mode,
  onModeChange,
  onSave,
  onLoad,
  saving = false,
  loading = false,
}: ToolbarProps) => {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        px: 3,
        py: 1.75,
        borderBottom: '1px solid #e5e7eb',
        bgcolor: '#ffffff',
      }}
    >
      <Stack direction="row" spacing={1.5} alignItems="center">
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: 2,
            display: 'grid',
            placeItems: 'center',
            bgcolor: '#ecfdf5',
            color: '#059669',
          }}
        >
          <MenuBookOutlinedIcon />
        </Box>

        <Box>
          <Typography variant="h6" fontWeight={700} color="#111827" sx={{ lineHeight: 1.2 }}>
            Adaptive Learning Path Builder
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
            Create conditional quiz flows with adaptive sections
          </Typography>
        </Box>
      </Stack>

      <Stack direction="row" spacing={1.25} alignItems="center">
        <ToggleButtonGroup
          exclusive
          size="small"
          value={mode}
          onChange={(_, value: BuilderMode | null) => value && onModeChange(value)}
          sx={{
            bgcolor: '#f3f4f6',
            borderRadius: 2,
            p: 0.4,
            '& .MuiToggleButton-root': {
              border: 0,
              borderRadius: '8px !important',
              px: 1.75,
              py: 0.75,
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '0.875rem',
            },
            '& .Mui-selected': {
              bgcolor: '#111827 !important',
              color: '#ffffff !important',
            },
          }}
        >
          <ToggleButton value="builder">Builder</ToggleButton>
          <ToggleButton value="preview">
            <VisibilityOutlinedIcon sx={{ fontSize: 16, mr: 0.75 }} />
            Preview
          </ToggleButton>
        </ToggleButtonGroup>

        <Button
          variant="outlined"
          startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <SaveOutlinedIcon />}
          onClick={onSave}
          disabled={saving || loading}
          sx={{
            borderColor: '#d1d5db',
            color: '#111827',
            bgcolor: '#ffffff',
            px: 2,
          }}
        >
          {saving ? 'Saving...' : 'Save Draft'}
        </Button>

        <Button
          variant="contained"
          startIcon={loading ? <CircularProgress size={16} color="inherit" /> : <FolderOpenOutlinedIcon />}
          onClick={onLoad}
          disabled={saving || loading}
          sx={{
            bgcolor: '#111827',
            color: '#ffffff',
            px: 2.25,
            '&:hover': { bgcolor: '#1f2937' },
          }}
        >
          {loading ? 'Loading...' : 'Load'}
        </Button>
      </Stack>
    </Box>
  );
};
