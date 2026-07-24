import { fromLearningPathDocument } from './learningPathMapper';
import { LearningPathDocument } from '../models/LearningPath';

const demoDocument: LearningPathDocument = {
  name: 'SAT Adaptive Path',
  status: 'draft',
  version: 1,
  nodes: [
    {
      id: 'node-start',
      componentId: 'system-start',
      type: 'start',
      label: 'Start Assessment',
      position: { x: 280, y: 20 },
    },
    {
      id: 'node-math-1',
      componentId: 'cmp-assess-math-1',
      type: 'assessment',
      label: 'Math Module 1',
      description: 'Baseline math diagnostic used to route learners.',
      position: { x: 250, y: 120 },
      config: {
        approximateDurationMinutes: 35,
        questionCount: 22,
        difficulty: 'Medium',
        assessment: { maxScore: 100, passingScore: 50 },
      },
    },
    {
      id: 'node-math-2-group',
      componentId: 'group-math-2',
      type: 'unit',
      label: 'Math Module 2',
      description: 'Adaptive based on Module 1 performance',
      position: { x: 250, y: 280 },
      config: { approximateDurationMinutes: 35 },
    },
    {
      id: 'node-math-2-easy',
      componentId: 'cmp-unit-math-2-easy',
      type: 'unit',
      label: 'Math Module 2 - Easy',
      position: { x: 80, y: 430 },
      config: { approximateDurationMinutes: 35, questionCount: 22, difficulty: 'Easy' },
    },
    {
      id: 'node-math-2-advanced',
      componentId: 'cmp-unit-math-2-advanced',
      type: 'unit',
      label: 'Math Module 2 - Advanced',
      position: { x: 420, y: 430 },
      config: { approximateDurationMinutes: 35, questionCount: 22, difficulty: 'Hard' },
    },
    {
      id: 'node-end',
      componentId: 'system-end',
      type: 'end',
      label: 'Complete Assessment',
      position: { x: 250, y: 580 },
    },
  ],
  edges: [
    {
      id: 'edge-start-math1',
      sourceNodeId: 'node-start',
      targetNodeId: 'node-math-1',
      label: 'Start assessment',
      priority: 1,
      isDefault: true,
      conditions: { operator: 'AND', rules: [] },
    },
    {
      id: 'edge-math1-group',
      sourceNodeId: 'node-math-1',
      targetNodeId: 'node-math-2-group',
      priority: 1,
      isDefault: true,
      conditions: { operator: 'AND', rules: [] },
    },
    {
      id: 'edge-group-easy',
      sourceNodeId: 'node-math-2-group',
      targetNodeId: 'node-math-2-easy',
      label: 'Score below passing',
      priority: 1,
      isDefault: false,
      conditions: {
        operator: 'AND',
        rules: [
          {
            id: 'rule-easy',
            sourceType: 'assessment',
            sourceNodeId: 'node-math-1',
            metric: 'score',
            operator: 'lt',
            value: 50,
          },
        ],
      },
    },
    {
      id: 'edge-group-advanced',
      sourceNodeId: 'node-math-2-group',
      targetNodeId: 'node-math-2-advanced',
      label: 'Passed assessment',
      priority: 2,
      isDefault: false,
      conditions: {
        operator: 'AND',
        rules: [
          {
            id: 'rule-advanced',
            sourceType: 'assessment',
            sourceNodeId: 'node-math-1',
            metric: 'passed',
            operator: 'eq',
            value: true,
          },
        ],
      },
    },
    {
      id: 'edge-easy-end',
      sourceNodeId: 'node-math-2-easy',
      targetNodeId: 'node-end',
      priority: 1,
      isDefault: true,
      conditions: { operator: 'AND', rules: [] },
    },
    {
      id: 'edge-advanced-end',
      sourceNodeId: 'node-math-2-advanced',
      targetNodeId: 'node-end',
      priority: 1,
      isDefault: true,
      conditions: { operator: 'AND', rules: [] },
    },
  ],
};

export const createDemoGraph = () => fromLearningPathDocument(demoDocument);
