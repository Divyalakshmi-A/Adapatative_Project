import { useCallback, useEffect, useMemo, useRef } from 'react';
import ReactFlow, {
  Background,
  BackgroundVariant,
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  Connection,
  Edge,
  EdgeChange,
  Node,
  NodeChange,
  NodeTypes,
  OnConnect,
  OnEdgesChange,
  OnNodesChange,
  ReactFlowProvider,
  useReactFlow,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { LearningComponent } from '../../types/LearningComponent';
import { FlowViewport, LearningFlowEdge, LearningFlowNode } from '../../types/LearningPath';
import { createEdgeData, createNodeFromComponent, buildEdgeLabel } from '../../utils/learningPathMapper';
import { CanvasZoomControls } from './CanvasZoomControls';
import { LearningNode } from './LearningNode';

const nodeTypes: NodeTypes = {
  learningNode: LearningNode,
};

interface ReactFlowCanvasProps {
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

const FlowCanvas = ({
  nodes,
  edges,
  selectedNodeId,
  selectedEdgeId,
  isInteractive,
  viewport,
  loadVersion = 0,
  onNodesChange,
  onEdgesChange,
  onSelectNode,
  onSelectEdge,
  onRegisterViewport,
}: ReactFlowCanvasProps) => {
  const reactFlowInstance = useReactFlow();
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const initialFitDone = useRef(false);

  useEffect(() => {
    onRegisterViewport?.(() => reactFlowInstance.getViewport());
  }, [onRegisterViewport, reactFlowInstance]);

  useEffect(() => {
    if (!viewport) {
      if (!initialFitDone.current) {
        reactFlowInstance.fitView({ padding: 0.2 });
        initialFitDone.current = true;
      }
      return;
    }

    const frameId = requestAnimationFrame(() => {
      reactFlowInstance.setViewport(viewport, { duration: 200 });
    });

    return () => cancelAnimationFrame(frameId);
  }, [viewport, loadVersion, nodes.length, reactFlowInstance]);

  const displayNodes = useMemo(
    () =>
      nodes.map((node) => ({
        ...node,
        type: 'learningNode',
        selected: isInteractive && node.id === selectedNodeId,
        draggable: isInteractive,
        selectable: isInteractive,
        connectable: isInteractive,
      })),
    [nodes, selectedNodeId, isInteractive]
  );

  const displayEdges = useMemo(
    () =>
      edges.map((edge) => {
        const hasConditions = (edge.data?.conditions.rules.length ?? 0) > 0;
        const isSelected = isInteractive && edge.id === selectedEdgeId;

        return {
          ...edge,
          selected: isSelected,
          selectable: isInteractive,
          type: 'smoothstep',
          style: {
            stroke: isSelected ? '#2563eb' : '#94a3b8',
            strokeWidth: isSelected ? 2.5 : 1.75,
            strokeDasharray: hasConditions ? '6 4' : undefined,
          },
          labelStyle: {
            fill: '#374151',
            fontWeight: 600,
            fontSize: 11,
          },
          labelBgStyle: {
            fill: '#ffffff',
            fillOpacity: 0.96,
          },
          labelBgPadding: [8, 4] as [number, number],
          labelBgBorderRadius: 6,
        };
      }),
    [edges, selectedEdgeId, isInteractive]
  );

  const onConnect: OnConnect = useCallback(
    (connection: Connection) => {
      if (!isInteractive) return;

      const sourceNode = nodes.find((node) => node.id === connection.source);
      const edgeData = createEdgeData(sourceNode);
      const draftEdge = {
        id: `edge-${connection.source}-${connection.target}-${Date.now()}`,
        source: connection.source ?? '',
        target: connection.target ?? '',
        label: '',
        data: edgeData,
      } as LearningFlowEdge;

      const nextEdges = addEdge(
        {
          ...connection,
          id: draftEdge.id,
          label: buildEdgeLabel(draftEdge, nodes),
          data: edgeData,
        },
        edges
      ) as LearningFlowEdge[];

      onEdgesChange(nextEdges);
    },
    [edges, isInteractive, nodes, onEdgesChange]
  );

  const handleNodesChange: OnNodesChange = useCallback(
    (changes: NodeChange[]) => {
      if (!isInteractive) return;
      onNodesChange(applyNodeChanges(changes, nodes) as LearningFlowNode[]);
    },
    [isInteractive, nodes, onNodesChange]
  );

  const handleEdgesChange: OnEdgesChange = useCallback(
    (changes: EdgeChange[]) => {
      if (!isInteractive) return;
      onEdgesChange(applyEdgeChanges(changes, edges) as LearningFlowEdge[]);
    },
    [edges, isInteractive, onEdgesChange]
  );

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      if (!isInteractive) return;

      event.preventDefault();

      const droppedData = event.dataTransfer.getData('application/reactflow');
      if (!droppedData) return;

      const component = JSON.parse(droppedData) as LearningComponent;
      const bounds = wrapperRef.current?.getBoundingClientRect();
      const position = reactFlowInstance.project({
        x: event.clientX - (bounds?.left ?? 0),
        y: event.clientY - (bounds?.top ?? 0),
      });

      onNodesChange(nodes.concat(createNodeFromComponent(component, position)));
    },
    [isInteractive, nodes, onNodesChange, reactFlowInstance]
  );

  const onDragOver = useCallback(
    (event: React.DragEvent) => {
      if (!isInteractive) return;

      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
    },
    [isInteractive]
  );

  return (
    <div ref={wrapperRef} style={{ width: '100%', height: '100%' }}>
      <ReactFlow
        nodes={displayNodes}
        edges={displayEdges}
        nodeTypes={nodeTypes}
        onNodesChange={handleNodesChange}
        onEdgesChange={handleEdgesChange}
        onConnect={onConnect}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onNodeClick={(_, node: Node) => {
          if (!isInteractive) return;
          onSelectNode(node.id);
          onSelectEdge(null);
        }}
        onEdgeClick={(_, edge: Edge) => {
          if (!isInteractive) return;
          onSelectEdge(edge.id);
          onSelectNode(null);
        }}
        onPaneClick={() => {
          if (!isInteractive) return;
          onSelectNode(null);
          onSelectEdge(null);
        }}
        nodesDraggable={isInteractive}
        nodesConnectable={isInteractive}
        elementsSelectable={isInteractive}
        minZoom={0.4}
        maxZoom={1.4}
        defaultEdgeOptions={{ type: 'smoothstep' }}
      >
        <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#d1d5db" />
        <CanvasZoomControls />
      </ReactFlow>
    </div>
  );
};

export const ReactFlowCanvas = (props: ReactFlowCanvasProps) => {
  return (
    <ReactFlowProvider>
      <FlowCanvas {...props} />
    </ReactFlowProvider>
  );
};
