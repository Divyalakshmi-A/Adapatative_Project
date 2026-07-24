import { Edge, Node } from 'reactflow';

export type LearningNodeType = 'start' | 'unit' | 'assessment' | 'group' | 'end';
export type ConditionOperator = 'AND' | 'OR';
export type RuleMetric = 'completion' | 'passed' | 'score' | 'score_range' | 'time_spent_minutes' | 'percentage_completion';
export type RuleOperator = 'eq' | 'ne' | 'gt' | 'gte' | 'lt' | 'lte' | 'between';

export interface RuleRange {
  min: number;
  max: number;
  minInclusive?: boolean;
  maxInclusive?: boolean;
}

export interface LearningRule {
  id: string;
  sourceType: 'assessment' | 'unit';
  sourceNodeId: string;
  metric: RuleMetric;
  operator: RuleOperator;
  value?: boolean | number | string;
  range?: RuleRange;
}

export interface LearningConditions {
  operator: ConditionOperator;
  rules: LearningRule[];
}

export interface LearningNodeConfig {
  approximateDurationMinutes?: number;
  difficulty?: string;
  questionCount?: number;
  assessment?: {
    maxScore: number;
    passingScore: number;
  };
}

export interface LearningNodeData {
  label: string;
  componentId: string;
  nodeType: LearningNodeType;
  description?: string;
  config?: LearningNodeConfig;
}

export interface LearningEdgeData {
  conditions: LearningConditions;
  priority: number;
  isDefault: boolean;
}

export interface LearningPathNode {
  id: string;
  componentId: string;
  type: LearningNodeType;
  label: string;
  description?: string;
  position: {
    x: number;
    y: number;
  };
  config?: LearningNodeConfig;
}

export interface LearningPathEdge {
  id: string;
  sourceNodeId: string;
  targetNodeId: string;
  label?: string;
  priority: number;
  isDefault: boolean;
  conditions: LearningConditions;
}

export interface LearningPathCanvas {
  zoom: number;
  offsetX: number;
  offsetY: number;
}

export interface LearningPathDocument {
  id?: string;
  name: string;
  description?: string;
  status: 'draft' | 'published';
  version: number;
  nodes: LearningPathNode[];
  edges: LearningPathEdge[];
  canvas?: LearningPathCanvas;
}

export interface FlowViewport {
  x: number;
  y: number;
  zoom: number;
}

export type LearningFlowNode = Node<LearningNodeData>;
export type LearningFlowEdge = Edge<LearningEdgeData>;

export interface LearningPathRecord {
  id: number;
  name: string;
  document: LearningPathDocument;
}
