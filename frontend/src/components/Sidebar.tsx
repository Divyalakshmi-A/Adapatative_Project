import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Chip,
  CircularProgress,
  Divider,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import PlayArrowOutlinedIcon from '@mui/icons-material/PlayArrowOutlined';
import QuizOutlinedIcon from '@mui/icons-material/QuizOutlined';
import FolderOutlinedIcon from '@mui/icons-material/FolderOutlined';
import FlagOutlinedIcon from '@mui/icons-material/FlagOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined';
import { fetchComponents } from '../api/componentApi';
import { LearningComponent } from '../models/LearningComponent';

const PALETTE_ITEMS: LearningComponent[] = [
  {
    id: 'system-start',
    title: 'Start',
    shortDescription: 'Begin the adaptive learning path',
    type: 'assessment',
    approximateDurationMinutes: 0,
  },
  {
    id: 'template-section',
    title: 'Section',
    shortDescription: 'Add a quiz/assessment section',
    type: 'assessment',
    approximateDurationMinutes: 35,
    metadata: { assessment: { maxScore: 100, passingScore: 50 } },
  },
  {
    id: 'template-group',
    title: 'Group',
    shortDescription: 'Adaptive based on previous section performance',
    type: 'unit',
    approximateDurationMinutes: 35,
  },
  {
    id: 'system-end',
    title: 'End',
    shortDescription: 'Complete the learning path',
    type: 'unit',
    approximateDurationMinutes: 0,
  },
];

const getPaletteStyle = (component: LearningComponent) => {
  if (component.id === 'system-start') {
    return { accent: '#059669', background: '#ecfdf5', icon: <PlayArrowOutlinedIcon sx={{ fontSize: 18 }} /> };
  }
  if (component.id === 'system-end') {
    return { accent: '#64748b', background: '#f8fafc', icon: <FlagOutlinedIcon sx={{ fontSize: 18 }} /> };
  }
  if (component.id.startsWith('template-group')) {
    return { accent: '#9333ea', background: '#f3e8ff', icon: <FolderOutlinedIcon sx={{ fontSize: 18 }} /> };
  }
  if (component.type === 'assessment') {
    return { accent: '#2563eb', background: '#eff6ff', icon: <QuizOutlinedIcon sx={{ fontSize: 18 }} /> };
  }
  return { accent: '#2563eb', background: '#eff6ff', icon: <MenuBookOutlinedIcon sx={{ fontSize: 18 }} /> };
};

const PaletteCard = ({ component, readOnly }: { component: LearningComponent; readOnly?: boolean }) => {
  const style = getPaletteStyle(component);

  const handleDragStart = (event: React.DragEvent) => {
    if (readOnly) {
      event.preventDefault();
      return;
    }

    event.dataTransfer.setData('application/reactflow', JSON.stringify(component));
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <Paper
      variant="outlined"
      draggable={!readOnly}
      onDragStart={handleDragStart}
      sx={{
        p: 1.5,
        borderRadius: 2,
        bgcolor: '#ffffff',
        border: '1px solid #e5e7eb',
        cursor: readOnly ? 'default' : 'grab',
        boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)',
        '&:hover': { borderColor: style.accent, boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)' },
      }}
    >
      <Stack direction="row" spacing={1.25} alignItems="flex-start">
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: 1.5,
            display: 'grid',
            placeItems: 'center',
            bgcolor: style.background,
            color: style.accent,
          }}
        >
          {style.icon}
        </Box>
        <Box>
          <Typography variant="subtitle2" fontWeight={700}>
            {component.title}
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.25, lineHeight: 1.45 }}>
            {component.shortDescription}
          </Typography>
        </Box>
      </Stack>
    </Paper>
  );
};

export const Sidebar = ({ readOnly = false }: { readOnly?: boolean }) => {
  const [components, setComponents] = useState<LearningComponent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadComponents = async () => {
      try {
        const data = await fetchComponents();
        setComponents(data);
        setError(null);
      } catch (loadError) {
        console.error('Failed to load components', loadError);
        setError('Unable to load components. Start the backend and refresh.');
      } finally {
        setLoading(false);
      }
    };

    loadComponents();
  }, []);

  const handleDragStart = (event: React.DragEvent, component: LearningComponent) => {
    if (readOnly) {
      event.preventDefault();
      return;
    }

    event.dataTransfer.setData('application/reactflow', JSON.stringify(component));
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <Box
      sx={{
        width: 290,
        borderRight: '1px solid #e5e7eb',
        bgcolor: '#ffffff',
        p: 2.5,
        display: 'flex',
        flexDirection: 'column',
        gap: 1.75,
        overflowY: 'auto',
      }}
    >
      <Typography variant="subtitle1" fontWeight={700} color="#111827">
        Add Components
      </Typography>

      <Stack spacing={1.25}>
        {PALETTE_ITEMS.map((component) => (
          <PaletteCard key={component.id} component={component} readOnly={readOnly} />
        ))}
      </Stack>

      <Paper sx={{ p: 1.5, borderRadius: 2, bgcolor: '#eff6ff', border: '1px solid #bfdbfe' }}>
        <Stack direction="row" spacing={1} alignItems="flex-start">
          <InfoOutlinedIcon sx={{ fontSize: 18, color: '#2563eb', mt: 0.15 }} />
          <Box>
            <Typography variant="subtitle2" fontWeight={700} color="#1e40af">
              How it works
            </Typography>
            <Typography variant="caption" color="#1e3a8a" sx={{ display: 'block', mt: 0.5, lineHeight: 1.5 }}>
              Drag components onto the canvas, connect nodes, and click edges to configure branching conditions.
            </Typography>
          </Box>
        </Stack>
      </Paper>

      <Divider />

      <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: '0.04em' }}>
        Content Library
      </Typography>

      {loading && (
        <Box display="flex" justifyContent="center" py={2}>
          <CircularProgress size={22} />
        </Box>
      )}

      {error && <Alert severity="warning">{error}</Alert>}

      {!loading && !error && (
        <Stack spacing={1}>
          {components.map((component) => {
            const style = getPaletteStyle(component);
            return (
              <Paper
                key={component.id}
                variant="outlined"
                draggable={!readOnly}
                onDragStart={(event) => handleDragStart(event, component)}
                sx={{
                  p: 1.25,
                  borderRadius: 2,
                  cursor: readOnly ? 'default' : 'grab',
                  borderLeft: `4px solid ${style.accent}`,
                  '&:hover': { borderColor: style.accent },
                }}
              >
                <Stack direction="row" spacing={1} alignItems="flex-start">
                  <Box
                    sx={{
                      width: 30,
                      height: 30,
                      borderRadius: 1.25,
                      display: 'grid',
                      placeItems: 'center',
                      bgcolor: style.background,
                      color: style.accent,
                      flexShrink: 0,
                    }}
                  >
                    {style.icon}
                  </Box>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 0.25 }}>
                      <Typography variant="body2" fontWeight={700} noWrap>
                        {component.title}
                      </Typography>
                      <Chip
                        label={component.type === 'assessment' ? 'Assessment' : 'Unit'}
                        size="small"
                        sx={{ height: 20, fontSize: '0.65rem', fontWeight: 700 }}
                      />
                    </Stack>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.45 }}>
                      {component.shortDescription}
                    </Typography>
                    <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mt: 0.75 }}>
                      <AccessTimeOutlinedIcon sx={{ fontSize: 14, color: style.accent }} />
                      <Typography variant="caption" fontWeight={600} color={style.accent}>
                        {component.approximateDurationMinutes} min
                      </Typography>
                    </Stack>
                  </Box>
                </Stack>
              </Paper>
            );
          })}
        </Stack>
      )}

      <Divider />

      <Box>
        <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          Example
        </Typography>
        <Paper variant="outlined" sx={{ mt: 1, p: 1.5, borderRadius: 2, bgcolor: '#fafafa' }}>
          <Typography variant="body2" fontWeight={700}>
            SAT Adaptive Test
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.75, lineHeight: 1.6 }}>
            Start → Math Module 1 → Group → Easy / Advanced → Complete
          </Typography>
        </Paper>
      </Box>
    </Box>
  );
};
