import { z } from "zod";

export const ParsedQuestionSchema = z.object({
  parsedQuestion: z.string().min(10).max(280),
  marketType: z.enum(["binary", "threshold", "deadline_event"]),
  resolutionEntity: z.string().min(3).max(200),
  suggestedSources: z.array(z.string()).min(1).max(5),
  edgeCases: z.array(z.string()).max(5),
  confidenceScore: z.number().min(0).max(1),
});

export const ResolutionCriteriaSchema = z.object({
  resolutionCriteria: z.string().min(20).max(1000),
  resolvesYesWhen: z.string().min(10).max(300),
  resolvesNoWhen: z.string().min(10).max(300),
  invalidWhen: z.string().min(10).max(300),
  timeOfRecord: z.string().min(5).max(200),
});

export const MarketMetadataSchema = z.object({
  title: z.string().min(10).max(60),
  shortDescription: z.string().min(20).max(200),
  shareText: z.string().min(20).max(280),
  frameYesButton: z.string().min(2).max(20),
  frameNoButton: z.string().min(2).max(20),
  outcomeBadges: z.tuple([z.string().max(20), z.string().max(20)]),
});

export const GenerateResponseSchema = z.object({
  marketId: z.string(),
  parsed: ParsedQuestionSchema,
  resolution: ResolutionCriteriaSchema,
  metadata: MarketMetadataSchema,
  confidence: z.number(),
  warnings: z.array(z.string()),
});

export type ParsedQuestion = z.infer<typeof ParsedQuestionSchema>;
export type ResolutionCriteria = z.infer<typeof ResolutionCriteriaSchema>;
export type MarketMetadata = z.infer<typeof MarketMetadataSchema>;
export type GenerateResponse = z.infer<typeof GenerateResponseSchema>;
