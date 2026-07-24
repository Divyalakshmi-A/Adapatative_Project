import { LearningComponent } from '../models/LearningComponent';
import {
  LearningConditions,
  LearningEdgeData,
  LearningFlowEdge,
  LearningFlowNode,
  LearningNodeData,
  LearningNodeType,
  LearningPathDocument,
  LearningPathNode,
} from '../models/LearningPath';

const defaultConditions = (): LearningConditions => ({
  operator: 'AND',
  rules: [],
});

const isGroupComponent = (component: LearningComponent) =>
  component.id.startsWith('template-group') || component.id.startsWith('group-');

export const resolveNodeType = (component: LearningComponent): LearningNodeType => {
  if (component.id === 'system-start') return 'start';
  if (component.id === 'system-end') return 'end';
  if (isGroupComponent(component)) return 'group';
  if (component.type === 'assessment') return 'assessment';
  return 'unit';
};

const toStoredNodeType = (nodeType: LearningNodeType): LearningPathNode['type'] =>
  nodeType === 'group' ? 'unit' : nodeType;

const fromStoredNodeType = (type: LearningPathNode['type'], componentId: string): LearningNodeType => {
  if (componentId.startsWith('group-')) return 'group';
  return type;
};

export const buildEdgeLabel = (edge: LearningFlowEdge, nodes: LearningFlowNode[]): string => {
  const rule = edge.data?.conditions.rules[0];
  if (!rule) return typeof edge.label === 'string' ? edge.label : '';

  if (rule.metric === 'passed') return 'Passed assessment';
  if (rule.operator === 'lt' || rule.operator === 'lte') return 'Score below passing';
  if (rule.operator === 'gt' || rule.operator === 'gte') return 'Score above passing';

  const sourceLabel = nodes.find((node) => node.id === rule.sourceNodeId)?.data.label ?? 'section';
  return `Route from ${sourceLabel}`;
};

export const createNodeFromComponent = (
  component: LearningComponent,
  position: { x: number; y: number }
): LearningFlowNode => {
  const nodeType = resolveNodeType(component);
  const componentId =
    nodeType === 'group' && !component.id.startsWith('group-')
      ? `group-${Date.now()}`
      : component.id;

  return {
    id: `node-${componentId}-${Date.now()}`,
    position,
    data: {
      label:
        nodeType === 'start'
          ? 'Start Assessment'
          : nodeType === 'end'
            ? 'Complete Assessment'
            : component.title,
      componentId,
      nodeType,
      description:
        nodeType === 'group'
          ? component.shortDescription || 'Adaptive based on previous section performance'
          : component.shortDescription,
      config: {
        approximateDurationMinutes: component.approximateDurationMinutes,
        assessment: component.metadata?.assessment,
        questionCount: nodeType === 'assessment' ? 22 : undefined,
      },
    },
  };
};

export const createEdgeData = (sourceNode?: LearningFlowNode): LearningEdgeData => ({
  priority: 1,
  isDefault: false,
  conditions: {
    operator: 'AND',
    rules:
      sourceNode?.data.nodeType === 'assessment' || sourceNode?.data.nodeType === 'group'
        ? [
            {
              id: `rule-${Date.now()}`,
              sourceType: 'assessment',
              sourceNodeId: sourceNode.id,
              metric: sourceNode.data.nodeType === 'assessment' ? 'passed' : 'score',
              operator: sourceNode.data.nodeType === 'assessment' ? 'eq' : 'lt',
              value: sourceNode.data.nodeType === 'assessment' ? true : 50,
            },
          ]
        : [],
  },
});

export const toLearningPathDocument = (
  name: string,
  nodes: LearningFlowNode[],
  edges: LearningFlowEdge[],
  viewport?: { x: number; y: number; zoom: number }
): LearningPathDocument => ({
  name,
  status: 'draft',
  version: 1,
  ...(viewport
    ? {
        canvas: {
          zoom: viewport.zoom,
          offsetX: viewport.x,
          offsetY: viewport.y,
        },
      }
    : {}),
  nodes: nodes.map((node) => ({
    id: node.id,
    componentId: node.data.componentId,
    type: toStoredNodeType(node.data.nodeType),
    label: node.data.label,
    description: node.data.description,
    position: node.position,
    config: node.data.config,
  })),
  edges: edges.map((edge, index) => ({
    id: edge.id,
    sourceNodeId: edge.source,
    targetNodeId: edge.target,
    label: typeof edge.label === 'string' ? edge.label : undefined,
    priority: edge.data?.priority ?? index + 1,
    isDefault: edge.data?.isDefault ?? false,
    conditions: edge.data?.conditions ?? defaultConditions(),
  })),
});

export const fromLearningPathDocument = (
  document: LearningPathDocument
): {
  nodes: LearningFlowNode[];
  edges: LearningFlowEdge[];
  viewport?: { x: number; y: number; zoom: number };
} => ({
  nodes: document.nodes.map((node) => ({
    id: node.id,
    type: node.type === 'start' ? 'input' : node.type === 'end' ? 'output' : undefined,
    position: node.position,
    data: {
      label: node.label,
      componentId: node.componentId,
      nodeType: fromStoredNodeType(node.type, node.componentId),
      description: node.description,
      config: node.config,
    } satisfies LearningNodeData,
  })),
  edges: document.edges.map((edge) => ({
    id: edge.id,
    source: edge.sourceNodeId,
    target: edge.targetNodeId,
    label: edge.label,
    data: {
      priority: edge.priority,
      isDefault: edge.isDefault,
      conditions: edge.conditions,
    },
  })),
  viewport: document.canvas
    ? {
        x: document.canvas.offsetX,
        y: document.canvas.offsetY,
        zoom: document.canvas.zoom,
      }
    : undefined,
});

export const parseLearningPathDocument = (jsonData: string): LearningPathDocument => {
  const parsed = JSON.parse(jsonData) as LearningPathDocument;

  if (!parsed.nodes || !parsed.edges) {
    throw new Error('Saved learning path is missing nodes or edges.');
  }

  return parsed;
};

export const createInitialNodes = (): LearningFlowNode[] => [
  createNodeFromComponent(
    {
      id: 'system-start',
      title: 'Start Assessment',
      shortDescription: 'Begin the learning path',
      type: 'assessment',
      approximateDurationMinutes: 0,
    },
    { x: 280, y: 40 }
  ),
];

export const createInitialEdges = (): LearningFlowEdge[] => [];
