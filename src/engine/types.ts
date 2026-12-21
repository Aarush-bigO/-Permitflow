export type CorrectionCategory =
  | 'AUTO_FIXABLE'
  | 'NEEDS_CONTRACTOR_INPUT'
  | 'NEEDS_PROFESSIONAL';

export type CorrectionStatus =
  | 'OPEN'
  | 'AWAITING_INPUT'
  | 'VERIFIED'
  | 'CLOSED';

export type ConstructionType = 'new_detached' | 'attached' | 'conversion' | 'jadu';

export type PerimeterSurface = 'landscape' | 'hardscape';

export type PipeSizeInches = 3 | 4 | 6;

export type WaterMeterInches = '5/8' | '3/4' | '1' | '1.5';

export type FixtureType =
  | 'water_closet'
  | 'shower'
  | 'lavatory'
  | 'kitchen_sink'
  | 'clothes_washer'
  | 'bathtub'
  | 'dishwasher'
  | 'bar_sink'
  | 'floor_drain';

export interface SheetEntry {
  sheetId: string;
  pageNumber: number;
  title: string;
  discipline: 'Cover' | 'CalGreen' | 'Architectural' | 'Structural' | 'Energy';
}

export interface PlumbingSpec {
  existingDrainSizeInches: PipeSizeInches;
  existingDrainSlopePct: number;
  existingDfuLoad: number;
  aduFixtures: Partial<Record<FixtureType, number>>;
  waterMeterInches: WaterMeterInches;
  supplyLineInches: string;
  aduEstimatedPeakGpm: number;
  isConversionFromExistingSpace: boolean;
  utilityRoutingShownOnPlan: boolean;
  pointOfConnectionShown: boolean;
}

export interface GradingCorner {
  corner: 'NE' | 'NW' | 'SE' | 'SW';
  gradeElevationFt: number;
  surface: PerimeterSurface;
  runDistanceFt: number;
}

export interface GradingSpec {
  finishedFloorElevationFt: number;
  corners: GradingCorner[];
  overallDrainageDirection: string;
  forReferenceOnlyStated: boolean;
  gradingShownOnPlan: boolean;
}

export interface FireSeparationSpec {
  wallDistanceToPropertyLineFt: number;
  hasPatioOrEaveProjection: boolean;
  projectionDistanceToLineFt: number;
  exteriorWall1HrRated: boolean;
  projectionUnderside1HrRated: boolean;
  undersideAssemblySpec: string;
  openingPct: number;
  openingsFireRated: boolean;
  primaryHasFireSprinklers: boolean;
}

export interface ZoningPreemptionInput {
  jurisdiction: string;
  constructionType: ConstructionType;
  proposedSqFt: number;
  bedrooms: number;
  proposedHeightFt: number;
  sideSetbackFt: number;
  rearSetbackFt: number;
  buildingSeparationFt: number;
  nearHighQualityTransit: boolean;
  multistoryPrimaryDwelling: boolean;
  requiresOwnerOccupancy: boolean;
  submittalYear: number;
  applicationSubmittedDate: string;
  businessDaysElapsedSinceSubmit: number;
  daysIn60DayClock: number;
  entranceVisibleFromStreetFlagged: boolean;
}

export interface StructuralStampsSpec {
  architecturalStampedAndDated: boolean;
  structuralStampedAndDated: boolean;
  wetSignatureApplied: boolean;
  patioBraceAndLagDetailsShown: boolean;
  asce716WindCalcsProvided: boolean;
  basicWindSpeedMph: number;
  exposureCategory: 'B' | 'C' | 'D';
  sheetIndexSynchronized: boolean;
  municipalCodeListedOnCover: boolean;
}

export interface CorrectionItem {
  itemNumber: string;
  title: string;
  originalWording: string;
  category: CorrectionCategory;
  status: CorrectionStatus;
  assignedRole: string;
  affectedSheets: string[];
  citedCodes: string[];
  resolutionNotes: string;
  verifiedBy?: string;
  verifiedAt?: string;
  jiraSubtaskKey?: string;
}

export interface AuditEvent {
  seq: number;
  timestamp: string;
  actor: string;
  action: string;
  detail: string;
  prevHash: string;
  hash: string;
  nonce?: string;
  hmac?: string;
}

export interface PermitProject {
  projectId: string;
  permitNumber: string;
  address: string;
  city: string;
  jurisdictionCode: string;
  reviewCycle: number;
  planChecker: string;
  contractor: string;
  architect: string;
  structuralEngineer: string;
  aduSummary: string;
  jiraIssueKey?: string;
  sheets: SheetEntry[];
  plumbing: PlumbingSpec;
  grading: GradingSpec;
  fire: FireSeparationSpec;
  zoning: ZoningPreemptionInput;
  structural: StructuralStampsSpec;
  corrections: CorrectionItem[];
  auditChain: AuditEvent[];
  updatedAt: string;
}

export interface CheckFinding {
  code: string;
  severity: 'PASS' | 'WARN' | 'BLOCKER';
  citation: string;
  message: string;
}

export interface PlumbingEvaluation {
  passed: boolean;
  existingDfu: number;
  aduDfu: number;
  totalDfu: number;
  drainCapacityDfu: number;
  utilizationPct: number;
  meterCapacityGpm: number;
  separateConnectionRule: string;
  findings: CheckFinding[];
}

export interface CornerSlopeResult {
  corner: 'NE' | 'NW' | 'SE' | 'SW';
  surface: PerimeterSurface;
  dropFt: number;
  dropInches: number;
  slopePct: number;
  requiredMinSlopePct: number;
  passed: boolean;
}

export interface GradingEvaluation {
  passed: boolean;
  cornerResults: CornerSlopeResult[];
  minStepDownInches: number;
  findings: CheckFinding[];
}

export interface FireSeparationEvaluation {
  passed: boolean;
  zone: 'LT_3FT' | '3FT_TO_5FT' | 'GTE_5FT';
  requires1HrWall: boolean;
  requires1HrProjectionUnderside: boolean;
  maxOpeningPctAllowed: number;
  sprinklersExemptPer66314: boolean;
  findings: CheckFinding[];
}

export interface PreemptionEvaluation {
  impactFeeExempt: boolean;
  under66323Floor: boolean;
  maxAllowedHeightFt: number;
  completenessClockDaysRemaining: number;
  approvalClockDaysRemaining: number;
  findings: CheckFinding[];
}

export interface PermitReadinessReport {
  projectId: string;
  permitNumber: string;
  readinessScore: number;
  canResubmit: boolean;
  blockerCount: number;
  warningCount: number;
  unresolvedCorrections: number;
  invalidSheetReferences: string[];
  blockers: string[];
  warnings: string[];
  plumbing: PlumbingEvaluation;
  grading: GradingEvaluation;
  fire: FireSeparationEvaluation;
  preemption: PreemptionEvaluation;
  auditChainValid: boolean;
}
