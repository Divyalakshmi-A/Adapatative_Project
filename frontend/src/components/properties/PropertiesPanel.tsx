import {
  Box,
  Divider,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import {
  LearningEdgeData,
  LearningFlowEdge,
  LearningFlowNode,
  LearningNodeData,
  LearningNodeType,
  RuleMetric,
  RuleOperator,
} from '../../types/LearningPath';
import { buildEdgeLabel } from '../../utils/learningPathMapper';

interface PropertiesPanelProps {
  selectedNodeId: string | null;
  selectedEdgeId: string | null;
  nodes: LearningFlowNode[];
  edges: LearningFlowEdge[];
  readOnly?: boolean;
  onNodeUpdate: (nodeId: string, data: LearningNodeData) => void;
  onEdgeUpdate: (edgeId: string, data: LearningEdgeData, label?: string) => void;
  onDeleteNode: (nodeId: string) => void;
  onDeleteEdge: (edgeId: string) => void;
}

const getSelectedNode = (nodes: LearningFlowNode[], selectedNodeId: string | null) =>
  selectedNodeId ? nodes.find((node) => node.id === selectedNodeId) : undefined;

const getSelectedEdge = (edges: LearningFlowEdge[], selectedEdgeId: string | null) =>
  selectedEdgeId ? edges.find((edge) => edge.id === selectedEdgeId) : undefined;

const getFirstRule = (edge: LearningFlowEdge) => edge.data?.conditions.rules[0];

const getNodeTypeLabel = (nodeType: LearningNodeType) => {
  if (nodeType === 'start') return 'Start';
  if (nodeType === 'end') return 'End';
  if (nodeType === 'group') return 'Group';
  if (nodeType === 'assessment') return 'Assessment';
  return 'Unit';
};

const getParentGroupLabel = (nodeId: string, nodes: LearningFlowNode[], edges: LearningFlowEdge[]) => {
  const incoming = edges.find((edge) => edge.target === nodeId);
  if (!incoming) return '—';
  const parent = nodes.find((node) => node.id === incoming.source);
  return parent?.data.nodeType === 'group' ? parent.data.label : '—';
};

const getThresholdValue = (edge: LearningFlowEdge): string => {
  const rule = getFirstRule(edge);
  if (!rule) return '';
  if (typeof rule.value === 'number') return String(rule.value);
  if (rule.range) return String(rule.range.max);
  return '';
};

const getConditionSummary = (edge: LearningFlowEdge, nodes: LearningFlowNode[]) => {
  const rule = getFirstRule(edge);
  if (!rule) return 'No condition configured';
  const source = nodes.find((node) => node.id === rule.sourceNodeId)?.data.label ?? 'source section';
  const threshold = getThresholdValue(edge);
  if (rule.metric === 'passed') return `Show if ${source} passed`;
  if (rule.operator === 'lt') return `Show if ${source} score < ${threshold}%`;
  if (rule.operator === 'gt') return `Show if ${source} score > ${threshold}%`;
  return `Show when ${source} meets the selected condition`;
};

const RULE_OPERATORS: { value: RuleOperator; label: string }[] = [
  { value: 'lt', label: 'Less than (<)' },
  { value: 'lte', label: 'Less than or equal (≤)' },
  { value: 'gt', label: 'Greater than (>)' },
  { value: 'gte', label: 'Greater than or equal (≥)' },
  { value: 'eq', label: 'Equals (=)' },
];

const RULE_METRICS: { value: RuleMetric; label: string }[] = [
  { value: 'score', label: 'Score' },
  { value: 'passed', label: 'Passed' },
  { value: 'completion', label: 'Completion' },
  { value: 'score_range', label: 'Score range' },
];

export const PropertiesPanel = ({
  selectedNodeId,
  selectedEdgeId,
  nodes,
  edges,
  readOnly = false,
  onNodeUpdate,
  onEdgeUpdate,
  onDeleteNode,
  onDeleteEdge,
}: PropertiesPanelProps) => {
  const selectedNode = getSelectedNode(nodes, selectedNodeId);
  const selectedEdge = getSelectedEdge(edges, selectedEdgeId);

  const updateNodeConfig = (
    node: LearningFlowNode,
    updates: Partial<NonNullable<LearningNodeData['config']>>
  ) => {
    onNodeUpdate(node.id, {
      ...node.data,
      config: { ...node.data.config, ...updates },
    });
  };

  const updateEdgeConditions = (
    edge: LearningFlowEdge,
    updates: {
      sourceNodeId?: string;
      condition?: RuleMetric;
      ruleOperator?: RuleOperator;
      threshold?: string;
    }
  ) => {
    const currentData = edge.data ?? {
      priority: 1,
      isDefault: false,
      conditions: { operator: 'AND' as const, rules: [] },
    };
    const existingRule = currentData.conditions.rules[0];
    const thresholdNumber = updates.threshold !== undefined ? Number(updates.threshold) : undefined;

    const nextRule = existingRule
      ? {
          ...existingRule,
          sourceNodeId: updates.sourceNodeId ?? existingRule.sourceNodeId,
          metric: updates.condition ?? existingRule.metric,
          operator: updates.ruleOperator ?? existingRule.operator,
          value:
            updates.threshold !== undefined && !Number.isNaN(thresholdNumber)
              ? thresholdNumber
              : existingRule.value,
        }
      : {
          id: `rule-${Date.now()}`,
          sourceType: 'assessment' as const,
          sourceNodeId: updates.sourceNodeId ?? edge.source,
          metric: updates.condition ?? 'score',
          operator: updates.ruleOperator ?? 'lt',
          value: !Number.isNaN(thresholdNumber) ? thresholdNumber : 50,
        };

    const nextData: LearningEdgeData = {
      ...currentData,
      conditions: { operator: 'AND', rules: [nextRule] },
    };

    const nextEdge: LearningFlowEdge = { ...edge, data: nextData };
    onEdgeUpdate(edge.id, nextData, buildEdgeLabel(nextEdge, nodes));
  };

  const sectionNodes = nodes.filter(
    (node) => node.data.nodeType === 'assessment' || node.data.nodeType === 'unit'
  );

  const showSectionDetails =
    selectedNode &&
    (selectedNode.data.nodeType === 'assessment' || selectedNode.data.nodeType === 'unit');

  return (
    <Box
      sx={{
        width: 320,
        borderLeft: '1px solid #e5e7eb',
        bgcolor: '#ffffff',
        p: 2.5,
        display: 'flex',
        flexDirection: 'column',
        gap: 1.5,
        overflowY: 'auto',
      }}
    >
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
        <Box>
          <Typography variant="subtitle1" fontWeight={700}>
            Properties
          </Typography>
          {selectedNode && (
            <Typography variant="caption" color="text.secondary">
              {getNodeTypeLabel(selectedNode.data.nodeType)}
            </Typography>
          )}
          {selectedEdge && (
            <Typography variant="caption" color="text.secondary">
              Connection
            </Typography>
          )}
        </Box>
        {selectedNode && !readOnly && (
          <IconButton size="small" sx={{ color: '#ef4444' }} onClick={() => onDeleteNode(selectedNode.id)}>
            <DeleteOutlineIcon fontSize="small" />
          </IconButton>
        )}
        {selectedEdge && !readOnly && (
          <IconButton size="small" sx={{ color: '#ef4444' }} onClick={() => onDeleteEdge(selectedEdge.id)}>
            <DeleteOutlineIcon fontSize="small" />
          </IconButton>
        )}
      </Stack>

      <Divider />

      {selectedNode && (
        <Stack spacing={1.75}>
          <Box>
            <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ mb: 0.75, display: 'block' }}>
              Label
            </Typography>
            <TextField
              size="small"
              fullWidth
              disabled={readOnly}
              value={selectedNode.data.label}
              onChange={(event) =>
                onNodeUpdate(selectedNode.id, { ...selectedNode.data, label: event.target.value })
              }
            />
          </Box>

          <Box>
            <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ mb: 0.75, display: 'block' }}>
              Description
            </Typography>
            <TextField
              size="small"
              fullWidth
              multiline
              minRows={3}
              disabled={readOnly}
              placeholder="Enter description"
              value={selectedNode.data.description ?? ''}
              onChange={(event) =>
                onNodeUpdate(selectedNode.id, { ...selectedNode.data, description: event.target.value })
              }
            />
          </Box>

          {showSectionDetails && (
            <>
              <Box>
                <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ mb: 0.75, display: 'block' }}>
                  Section Details
                </Typography>
                <Stack direction="row" spacing={1}>
                  <TextField
                    size="small"
                    label="Questions"
                    type="number"
                    fullWidth
                    disabled={readOnly}
                    value={selectedNode.data.config?.questionCount ?? ''}
                    onChange={(event) =>
                      updateNodeConfig(selectedNode, {
                        questionCount: Number(event.target.value) || undefined,
                      })
                    }
                  />
                  <TextField
                    size="small"
                    label="Duration (min)"
                    type="number"
                    fullWidth
                    disabled={readOnly}
                    value={selectedNode.data.config?.approximateDurationMinutes ?? ''}
                    onChange={(event) =>
                      updateNodeConfig(selectedNode, {
                        approximateDurationMinutes: Number(event.target.value) || undefined,
                      })
                    }
                  />
                </Stack>
              </Box>

              <Box>
                <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ mb: 0.75, display: 'block' }}>
                  Difficulty
                </Typography>
                <TextField
                  size="small"
                  fullWidth
                  select
                  disabled={readOnly}
                  value={selectedNode.data.config?.difficulty ?? ''}
                  SelectProps={{ displayEmpty: true }}
                  onChange={(event) =>
                    updateNodeConfig(selectedNode, { difficulty: event.target.value })
                  }
                >
                  <MenuItem value="">Select difficulty</MenuItem>
                  <MenuItem value="Easy">Easy</MenuItem>
                  <MenuItem value="Medium">Medium</MenuItem>
                  <MenuItem value="Hard">Hard</MenuItem>
                </TextField>
              </Box>

              <Box>
                <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ mb: 0.75, display: 'block' }}>
                  Parent Group
                </Typography>
                <TextField
                  size="small"
                  fullWidth
                  disabled
                  value={getParentGroupLabel(selectedNode.id, nodes, edges)}
                />
              </Box>
            </>
          )}
        </Stack>
      )}

      {selectedEdge && (
        <Stack spacing={1.5}>
          <Typography variant="subtitle2" fontWeight={700}>
            Assignment Conditions
          </Typography>

          <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2, bgcolor: '#fafafa' }}>
            <Typography variant="caption" fontWeight={700} sx={{ display: 'block', mb: 1.25 }}>
              Condition 1
            </Typography>

            <Stack spacing={1.25}>
              <TextField
                size="small"
                label="Source Section"
                fullWidth
                select
                disabled={readOnly}
                value={getFirstRule(selectedEdge)?.sourceNodeId ?? ''}
                onChange={(event) =>
                  updateEdgeConditions(selectedEdge, { sourceNodeId: event.target.value })
                }
              >
                {sectionNodes.map((node) => (
                  <MenuItem key={node.id} value={node.id}>
                    {node.data.label}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                size="small"
                label="Condition"
                fullWidth
                select
                disabled={readOnly}
                value={getFirstRule(selectedEdge)?.metric ?? 'score'}
                onChange={(event) =>
                  updateEdgeConditions(selectedEdge, { condition: event.target.value as RuleMetric })
                }
              >
                {RULE_METRICS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                size="small"
                label="Operator"
                fullWidth
                select
                disabled={readOnly}
                value={getFirstRule(selectedEdge)?.operator ?? 'lt'}
                onChange={(event) =>
                  updateEdgeConditions(selectedEdge, {
                    ruleOperator: event.target.value as RuleOperator,
                  })
                }
              >
                {RULE_OPERATORS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                size="small"
                label="Threshold"
                fullWidth
                disabled={readOnly}
                value={getThresholdValue(selectedEdge)}
                InputProps={{ endAdornment: <Typography variant="caption">%</Typography> }}
                onChange={(event) =>
                  updateEdgeConditions(selectedEdge, { threshold: event.target.value })
                }
              />

              <Box sx={{ px: 1.25, py: 0.75, borderRadius: 1.5, bgcolor: '#eff6ff', border: '1px solid #bfdbfe' }}>
                <Typography variant="caption" fontWeight={600} color="#1d4ed8">
                  {getConditionSummary(selectedEdge, nodes)}
                </Typography>
              </Box>
            </Stack>
          </Paper>
        </Stack>
      )}

      {!selectedNode && !selectedEdge && (
        <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: '#fafafa' }}>
          <Typography variant="subtitle2" fontWeight={700}>
            Nothing selected
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, lineHeight: 1.5 }}>
            Select a node or connection on the canvas to edit its properties.
          </Typography>
        </Paper>
      )}
    </Box>
  );
};
