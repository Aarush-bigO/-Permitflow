import { z } from 'zod';

/**
 * Runtime schema validation powered by Zod (colinhacks/zod, MIT).
 * Validates untrusted resolver payloads and Rovo/MCP inputs before
 * running deterministic building-code calculations or SQL writes.
 */
export const CorrectionStatusSchema = z.enum([
  'OPEN',
  'AWAITING_INPUT',
  'IN_REVIEW',
  'NEEDS_STAMP',
  'VERIFIED',
  'CLOSED',
]);

export const UpdateCorrectionInputSchema = z.object({
  projectId: z.string().trim().min(1).max(64).default('placentia-j25-434'),
  itemNumber: z.string().trim().min(1).max(16),
  status: CorrectionStatusSchema.default('VERIFIED'),
  resolutionNotes: z.string().max(4000).default(''),
  citedSheets: z.array(z.string().trim().min(1).max(32)).max(30).default([]),
});

export const PlumbingSpecSchema = z.object({
  existingDrainSizeInches: z.union([z.literal(3), z.literal(4), z.literal(6)]),
  existingDrainSlopePct: z.number().finite().min(0).max(25),
  existingDfuLoad: z.number().finite().min(0).max(2000),
  aduFixtures: z.record(z.string(), z.number().finite().min(0).max(100)),
  waterMeterInches: z.enum(['5/8', '3/4', '1', '1.5']),
  supplyLineInches: z.string().trim().min(1).max(16),
  aduEstimatedPeakGpm: z.number().finite().min(0).max(500),
  isConversionFromExistingSpace: z.boolean(),
  utilityRoutingShownOnPlan: z.boolean(),
  pointOfConnectionShown: z.boolean(),
});

export const GradingCornerSchema = z.object({
  corner: z.enum(['NE', 'NW', 'SE', 'SW']),
  gradeElevationFt: z.number().finite().min(-500).max(15000),
  surface: z.enum(['landscape', 'hardscape']),
  runDistanceFt: z.number().finite().positive().max(1000),
});

export const GradingSpecSchema = z.object({
  finishedFloorElevationFt: z.number().finite().min(-500).max(15000),
  corners: z.array(GradingCornerSchema).min(1).max(8),
  overallDrainageDirection: z.string().max(240),
  forReferenceOnlyStated: z.boolean(),
  gradingShownOnPlan: z.boolean(),
});

export const FireSeparationSpecSchema = z.object({
  wallDistanceToPropertyLineFt: z.number().finite().min(0).max(500),
  hasPatioOrEaveProjection: z.boolean(),
  projectionDistanceToLineFt: z.number().finite().min(0).max(500),
  exteriorWall1HrRated: z.boolean(),
  projectionUnderside1HrRated: z.boolean(),
  undersideAssemblySpec: z.string().max(400),
  openingPct: z.number().finite().min(0).max(100),
  openingsFireRated: z.boolean(),
  primaryHasFireSprinklers: z.boolean(),
});

export function formatZodError(error: z.ZodError): string {
  return error.issues
    .map((issue) => `${issue.path.join('.') || 'payload'}: ${issue.message}`)
    .join('; ');
}
