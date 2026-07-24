export interface LearningComponent {
  id: string;
  title: string;
  shortDescription: string;
  type: string;
  approximateDurationMinutes: number;
  metadata?: {
    assessment?: {
      maxScore: number;
      passingScore: number;
    };
    unit?: {
      recommendedMinutes?: number;
    };
  };
}
