import { Box } from '@mui/material';
import { ReactFlowCanvas } from './ReactFlowCanvas';
import { FlowViewport, LearningFlowEdge, LearningFlowNode } from '../../types/LearningPath';

interface CanvasProps {
  nodes: LearningFlowNode[];
  edges: LearningFlowEdge[];
  selectedNodeId: string | null;
  selectedEdgeId: string | null;
  isInteractive: boolean;
  viewport?: FlowViewport | null;
  loadVersion?: number;
  onNodesChange: (nodes: LearningFlowNode[]) => void;
  onEdgesChange: (edges: LearningFlowEdge[]) => void;
  onSelectNode: (nodeId: string | null) => void;
  onSelectEdge: (edgeId: string | null) => void;
  onRegisterViewport?: (getViewport: () => FlowViewport) => void;
}

export const Canvas = (props: CanvasProps) => {
  return (
    <Box
      sx={{
        flex: 1,
        minHeight: 520,
        bgcolor: '#f3f4f6',
        p: 2,
        overflow: 'hidden',
      }}
    >
      <Box
        sx={{
          width: '100%',
          height: '100%',
          borderRadius: 2,
          overflow: 'hidden',
          bgcolor: '#ffffff',
          border: '1px solid #e5e7eb',
          boxShadow: '0 1px 3px rgba(15, 23, 42, 0.06)',
        }}
      >
        <ReactFlowCanvas {...props} />
      </Box>
    </Box>
  );
};
