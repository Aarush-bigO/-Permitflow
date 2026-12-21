export type AppView = 'landing' | 'workspace' | 'project' | 'results';
export type PerspectiveMode = 'contractor' | 'city';
export type ProjectSubTab = 'gate' | 'calculators' | 'security' | 'dossier';
export type DossierDocTab = 'letter' | 'scope' | 'report' | 'proof';

export interface CheckFinding {
  code: string;
  severity: 'PASS' | 'WARN' | 'BLOCKER';
  citation: string;
  message: string;
}

export interface CornerResult {
  corner: 'NE' | 'NW' | 'SE' | 'SW';
  surface: 'landscape' | 'hardscape';
  dropFt: number;
  dropInches: number;
  slopePct: number;
  requiredMinSlopePct: number;
  passed: boolean;
}

export interface AuditEvent {
  seq: number;
  timestamp: string;
  actor: string;
  action: string;
  detail: string;
  prevHash: string;
  hash: string;
}

export interface CorrectionItem {
  itemNumber: string;
  title: string;
  originalWording: string;
  category: string;
  status: 'OPEN' | 'AWAITING_INPUT' | 'VERIFIED' | 'CLOSED';
  assignedRole: string;
  affectedSheets: string[];
  citedCodes: string[];
  resolutionNotes: string;
  jiraSubtaskKey?: string;
}

export interface SheetEntry {
  sheetId: string;
  pageNumber: number;
  title: string;
  discipline: string;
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
  plumbing: {
    existingDrainSizeInches: 3 | 4 | 6;
    existingDrainSlopePct: number;
    existingDfuLoad: number;
    aduFixtures: Record<string, number>;
    waterMeterInches: '5/8' | '3/4' | '1' | '1.5';
    supplyLineInches: string;
    aduEstimatedPeakGpm: number;
    isConversionFromExistingSpace: boolean;
    utilityRoutingShownOnPlan: boolean;
    pointOfConnectionShown: boolean;
  };
  grading: {
    finishedFloorElevationFt: number;
    corners: Array<{
      corner: 'NE' | 'NW' | 'SE' | 'SW';
      gradeElevationFt: number;
      surface: 'landscape' | 'hardscape';
      runDistanceFt: number;
    }>;
    overallDrainageDirection: string;
    forReferenceOnlyStated: boolean;
    gradingShownOnPlan: boolean;
  };
  fire: {
    wallDistanceToPropertyLineFt: number;
    hasPatioOrEaveProjection: boolean;
    projectionDistanceToLineFt: number;
    exteriorWall1HrRated: boolean;
    projectionUnderside1HrRated: boolean;
    undersideAssemblySpec: string;
    openingPct: number;
    openingsFireRated: boolean;
    primaryHasFireSprinklers: boolean;
  };
  corrections: CorrectionItem[];
  auditChain: AuditEvent[];
}

export interface ReadinessReport {
  readinessScore: number;
  canResubmit: boolean;
  blockerCount: number;
  warningCount: number;
  unresolvedCorrections: number;
  blockers: string[];
  warnings: string[];
  auditChainValid: boolean;
  plumbing: {
    passed: boolean;
    existingDfu: number;
    aduDfu: number;
    totalDfu: number;
    drainCapacityDfu: number;
    utilizationPct: number;
    meterCapacityGpm: number;
    separateConnectionRule: string;
    findings: CheckFinding[];
  };
  grading: {
    passed: boolean;
    minStepDownInches: number;
    cornerResults: CornerResult[];
    findings: CheckFinding[];
  };
  fire: {
    passed: boolean;
    zone: string;
    requires1HrWall: boolean;
    requires1HrProjectionUnderside: boolean;
    maxOpeningPctAllowed: number;
    sprinklersExemptPer66314: boolean;
    findings: CheckFinding[];
  };
  preemption: {
    impactFeeExempt: boolean;
    under66323Floor: boolean;
    maxAllowedHeightFt: number;
    completenessClockDaysRemaining: number;
    approvalClockDaysRemaining: number;
    findings: CheckFinding[];
  };
}

export interface TeamworkGraphSnapshot {
  available: boolean;
  source: 'TEAMWORK_GRAPH' | 'JIRA_JQL_FALLBACK';
  spaceAri?: string;
  resolvedProjectKey?: string;
  issueKey?: string;
  items: Array<{ id: string; key?: string; title: string; status: string }>;
  teams: string[];
  note: string;
}

export interface BootstrapPayload {
  project: PermitProject;
  readiness: ReadinessReport;
  realtime: { channel: string; token: string | null };
  teamworkGraph: TeamworkGraphSnapshot;
  issueKey: string | null;
  appId: string | null;
}

export interface DossierBundle {
  responseLetterMd: string;
  professionalScopeMd: string;
  correctionsReportMd: string;
  revisionDiff?: {
    patch: string;
    addedLines: number;
    removedLines: number;
  };
  policy?: {
    outcomes: Array<{
      ruleName: string;
      type: string;
      citation: string;
      message: string;
    }>;
    blockers: Array<{
      ruleName: string;
      type: string;
      citation: string;
      message: string;
    }>;
    gateUnlocked: boolean;
  };
  attestation?: {
    _type: string;
    subject: Array<{ name: string; digest: { sha256: string } }>;
    predicateType: string;
    predicate: {
      permitNumber: string;
      readinessScore: number;
      canResubmit: boolean;
      blockerCount: number;
      auditChainLength: number;
      auditChainValid: boolean;
      auditChainHeadHash: string;
      generatedAt: string;
    };
    signature: {
      algorithm: string;
      value: string;
    };
  };
}
