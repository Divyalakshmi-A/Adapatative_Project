import { Handle, NodeProps, Position } from 'reactflow';
import { Box, Chip, Typography } from '@mui/material';
import PlayArrowOutlinedIcon from '@mui/icons-material/PlayArrowOutlined';
import QuizOutlinedIcon from '@mui/icons-material/QuizOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import FolderOutlinedIcon from '@mui/icons-material/FolderOutlined';
import FlagOutlinedIcon from '@mui/icons-material/FlagOutlined';
import { LearningNodeData, LearningNodeType } from '../../types/LearningPath';

const NODE_PRESENTATION: Record<
  LearningNodeType,
  { accent: string; border: string; icon: React.ReactNode; badge?: string }
> = {
  start: {
    accent: '#059669',
    border: '#86efac',
    icon: <PlayArrowOutlinedIcon sx={{ fontSize: 18 }} />,
  },
  assessment: {
    accent: '#2563eb',
    border: '#93c5fd',
    icon: <QuizOutlinedIcon sx={{ fontSize: 18 }} />,
    badge: 'Assessment',
  },
  unit: {
    accent: '#2563eb',
    border: '#93c5fd',
    icon: <MenuBookOutlinedIcon sx={{ fontSize: 18 }} />,
    badge: 'Unit',
  },
  group: {
    accent: '#9333ea',
    border: '#c084fc',
    icon: <FolderOutlinedIcon sx={{ fontSize: 18 }} />,
    badge: 'Group',
  },
  end: {
    accent: '#64748b',
    border: '#cbd5e1',
    icon: <FlagOutlinedIcon sx={{ fontSize: 18 }} />,
  },
};

const getSubtitle = (data: LearningNodeData) => {
  const duration = data.config?.approximateDurationMinutes;
  const questions = data.config?.questionCount;

  if (data.nodeType === 'assessment' || data.nodeType === 'unit') {
    return [questions ? `${questions} questions` : null, duration ? `${duration} minutes` : null]
      .filter(Boolean)
      .join(' • ');
  }

  if (data.nodeType === 'group') {
    return data.description ?? 'Adaptive based on previous section performance';
  }

  return data.description ?? '';
};

export const LearningNode = ({ data, selected }: NodeProps<LearningNodeData>) => {
  const presentation = NODE_PRESENTATION[data.nodeType] ?? NODE_PRESENTATION.unit;
  const subtitle = getSubtitle(data);
  const isCompact = data.nodeType === 'start' || data.nodeType === 'end';

  return (
    <Box
      sx={{
        minWidth: isCompact ? 170 : 230,
        maxWidth: isCompact ? 190 : 260,
        px: 1.5,
        py: 1.25,
        borderRadius: 2,
        backgroundColor: '#ffffff',
        border: `2px solid ${selected ? presentation.accent : presentation.border}`,
        boxShadow: selected
          ? '0 8px 24px rgba(15, 23, 42, 0.12)'
          : '0 2px 10px rgba(15, 23, 42, 0.08)',
        position: 'relative',
      }}
    >
      {data.nodeType !== 'start' && (
        <Handle
          type="target"
          position={Position.Top}
          style={{ background: presentation.accent, width: 8, height: 8, border: '2px solid #fff' }}
        />
      )}

      {presentation.badge && (
        <Chip
          label={presentation.badge}
          size="small"
          sx={{
            position: 'absolute',
            top: 8,
            right: 8,
            height: 20,
            fontSize: '0.65rem',
            fontWeight: 700,
            bgcolor: data.nodeType === 'group' ? '#f3e8ff' : '#eff6ff',
            color: presentation.accent,
          }}
        />
      )}

      <Box sx={{ display: 'flex', gap: 1.25, alignItems: 'flex-start' }}>
        <Box
          sx={{
            width: 34,
            height: 34,
            borderRadius: 1.5,
            display: 'grid',
            placeItems: 'center',
            bgcolor:
              data.nodeType === 'start'
                ? '#ecfdf5'
                : data.nodeType === 'group'
                  ? '#f3e8ff'
                  : data.nodeType === 'end'
                    ? '#f8fafc'
                    : '#eff6ff',
            color: presentation.accent,
            flexShrink: 0,
          }}
        >
          {presentation.icon}
        </Box>

        <Box sx={{ minWidth: 0, pr: presentation.badge ? 3.5 : 0 }}>
          <Typography variant="subtitle2" fontWeight={700} color="#111827" lineHeight={1.25}>
            {data.label}
          </Typography>

          {subtitle && (
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5, lineHeight: 1.4 }}>
              {subtitle}
            </Typography>
          )}
        </Box>
      </Box>

      {data.nodeType !== 'end' && (
        <Handle
          type="source"
          position={Position.Bottom}
          style={{ background: presentation.accent, width: 8, height: 8, border: '2px solid #fff' }}
        />
      )}
    </Box>
  );
};
