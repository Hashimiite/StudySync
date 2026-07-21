// Fixed vocabularies mirrored from the check constraints in
// supabase/migrations/0001_schema.sql — kept in sync manually since there's no
// generated-types pipeline connected to a live project yet.

export const STUDY_TIME_OPTIONS = [
  { value: "morning", label: "Morning" },
  { value: "afternoon", label: "Afternoon" },
  { value: "evening", label: "Evening" },
  { value: "night", label: "Night" },
  { value: "weekday", label: "Weekdays" },
  { value: "weekend", label: "Weekends" },
] as const;

export type StudyTime = (typeof STUDY_TIME_OPTIONS)[number]["value"];

export const LEARNING_STYLE_OPTIONS = [
  { value: "visual", label: "Visual" },
  { value: "auditory", label: "Auditory" },
  { value: "kinesthetic", label: "Kinesthetic" },
  { value: "reading_writing", label: "Reading / Writing" },
] as const;

export type LearningStyle = (typeof LEARNING_STYLE_OPTIONS)[number]["value"];
