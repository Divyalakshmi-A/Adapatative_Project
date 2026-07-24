import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Box, Snackbar } from '@mui/material';
import axios from 'axios';
import { Sidebar } from './Sidebar';
import { Toolbar, BuilderMode } from '../toolbar/Toolbar';
import { Canvas } from '../canvas/Canvas';
import { PropertiesPanel } from '../properties/PropertiesPanel';
import { createLearningPath, loadLatestLearningPath, updateLearningPath } from '../../services/learningPathApi';
import {
  FlowViewport,
  LearningEdgeData,
  LearningFlowEdge,
  LearningFlowNode,
  LearningNodeData,
} from '../../types/LearningPath';
import {
  fromLearningPathDocument,
  parseLearningPathDocument,
  toLearningPathDocument,
  buildEdgeLabel,
} from '../../utils/learningPathMapper';
import { createDemoGraph } from '../../utils/demoGraph';
import { getErrorMessage } from '../../utils/getErrorMessage';

const PATH_NAME = 'SAT Adaptive Path';
const LEARNING_PATH_ID_KEY = 'learningPathId';
const demoGraph = createDemoGraph();

const readLearningPathId = (): number | null => {
  const stored = sessionStorage.getItem(LEARNING_PATH_ID_KEY);
  if (!stored) return null;
  const id = Number(stored);
  return Number.isNaN(id) ? null : id;
};

const storeLearningPathId = (id: number) => {
  sessionStorage.setItem(LEARNING_PATH_ID_KEY, String(id));
};

export const AppLayout = () => {
  const [nodes, setNodes] = useState<LearningFlowNode[]>(demoGraph.nodes);
  const [edges, setEdges] = useState<LearningFlowEdge[]>(demoGraph.edges);
  const [learningPathId, setLearningPathId] = useState<number | null>(readLearningPathId);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>('node-math-2-easy');
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [mode, setMode] = useState<BuilderMode>('builder');
  const [viewport, setViewport] = useState<FlowViewport | null>(null);
  const [loadVersion, setLoadVersion] = useState(0);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error';
  }>({
    open: false,
    message: '',
    severity: 'success',
  });

  const getViewportRef = useRef<(() => FlowViewport) | null>(null);
  const learningPathIdRef = useRef<number | null>(learningPathId);
  const isPreview = mode === 'preview';

  useEffect(() => {
    learningPathIdRef.current = learningPathId;
  }, [learningPathId]);

  useEffect(() => {
    const syncDraftId = async () => {
      try {
        const latest = await loadLatestLearningPath();
        setLearningPathId(latest.id);
        storeLearningPathId(latest.id);
      } catch {
        setLearningPathId(null);
        sessionStorage.removeItem(LEARNING_PATH_ID_KEY);
      }
    };

    syncDraftId();
  }, []);

  const persistLearningPathId = (id: number) => {
    learningPathIdRef.current = id;
    setLearningPathId(id);
    storeLearningPathId(id);
  };

  const isNotFoundError = (error: unknown) =>
    axios.isAxiosError(error) && error.response?.status === 404;

  const showSnackbar = (message: string, severity: 'success' | 'error') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleRegisterViewport = useCallback((getViewport: () => FlowViewport) => {
    getViewportRef.current = getViewport;
  }, []);

  const handleModeChange = (nextMode: BuilderMode) => {
    setMode(nextMode);
    if (nextMode === 'preview') {
      setSelectedNodeId(null);
      setSelectedEdgeId(null);
    }
  };

  const handleNodeUpdate = (nodeId: string, data: LearningNodeData) => {
    setNodes((currentNodes) =>
      currentNodes.map((node) => (node.id === nodeId ? { ...node, data } : node))
    );
  };

  const handleEdgeUpdate = (edgeId: string, data: LearningEdgeData, label?: string) => {
    setEdges((currentEdges) =>
      currentEdges.map((edge) =>
        edge.id === edgeId
          ? {
              ...edge,
              data,
              ...(label !== undefined ? { label } : {}),
            }
          : edge
      )
    );
  };

  const handleDeleteNode = (nodeId: string) => {
    setNodes((currentNodes) => currentNodes.filter((node) => node.id !== nodeId));
    setEdges((currentEdges) =>
      currentEdges.filter((edge) => edge.source !== nodeId && edge.target !== nodeId)
    );
    if (selectedNodeId === nodeId) setSelectedNodeId(null);
    if (selectedEdgeId) setSelectedEdgeId(null);
  };

  const handleDeleteEdge = (edgeId: string) => {
    setEdges((currentEdges) => currentEdges.filter((edge) => edge.id !== edgeId));
    if (selectedEdgeId === edgeId) setSelectedEdgeId(null);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const currentViewport = getViewportRef.current?.();
      const document = toLearningPathDocument(PATH_NAME, nodes, edges, currentViewport);
      const payload = {
        name: document.name,
        jsonData: JSON.stringify(document),
      };

      const currentId = learningPathIdRef.current;
      let response;
      let wasUpdate = currentId !== null;

      try {
        response = currentId
          ? await updateLearningPath(currentId, payload)
          : await createLearningPath(payload);
      } catch (error) {
        if (currentId && isNotFoundError(error)) {
          response = await createLearningPath(payload);
          wasUpdate = false;
        } else {
          throw error;
        }
      }

      persistLearningPathId(response.id);
      showSnackbar(
        wasUpdate ? 'Draft updated successfully' : `Draft saved successfully (ID: ${response.id})`,
        'success'
      );
    } catch (error) {
      showSnackbar(getErrorMessage(error, 'Failed to save learning path'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const restoreLearningPath = (response: { id: number; name: string; jsonData: string }) => {
    const document = parseLearningPathDocument(response.jsonData);
    const { nodes: loadedNodes, edges: loadedEdges, viewport: loadedViewport } =
      fromLearningPathDocument(document);

    const restoredEdges = loadedEdges.map((edge) => ({
      ...edge,
      label: buildEdgeLabel(edge, loadedNodes),
    }));

    setNodes(loadedNodes);
    setEdges(restoredEdges);
    setViewport(loadedViewport ?? null);
    setLoadVersion((current) => current + 1);
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
    persistLearningPathId(response.id);
    showSnackbar(`Loaded "${response.name}" successfully`, 'success');
  };

  const handleLoad = async () => {
    setLoading(true);
    try {
      const response = await loadLatestLearningPath();
      restoreLearningPath(response);
    } catch (error) {
      showSnackbar(getErrorMessage(error, 'Failed to load learning path'), 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh', bgcolor: 'background.default' }}>
      <Toolbar
        mode={mode}
        onModeChange={handleModeChange}
        onSave={handleSave}
        onLoad={handleLoad}
        saving={saving}
        loading={loading}
      />

      <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Sidebar readOnly={isPreview} />

        <Canvas
          nodes={nodes}
          edges={edges}
          selectedNodeId={selectedNodeId}
          selectedEdgeId={selectedEdgeId}
          isInteractive={!isPreview}
          viewport={viewport}
          loadVersion={loadVersion}
          onNodesChange={setNodes}
          onEdgesChange={setEdges}
          onSelectNode={setSelectedNodeId}
          onSelectEdge={setSelectedEdgeId}
          onRegisterViewport={handleRegisterViewport}
        />

        <PropertiesPanel
          selectedNodeId={selectedNodeId}
          selectedEdgeId={selectedEdgeId}
          nodes={nodes}
          edges={edges}
          readOnly={isPreview}
          onNodeUpdate={handleNodeUpdate}
          onEdgeUpdate={handleEdgeUpdate}
          onDeleteNode={handleDeleteNode}
          onDeleteEdge={handleDeleteEdge}
        />
      </Box>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar((current) => ({ ...current, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity={snackbar.severity}
          onClose={() => setSnackbar((current) => ({ ...current, open: false }))}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};
