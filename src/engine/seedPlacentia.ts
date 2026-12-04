import { appendAuditEvent } from './security';
import type { CorrectionItem, PermitProject, SheetEntry } from './types';

/**
 * 15-sheet architectural, structural, CalGreen, and Title 24 manifest matching
 * the real public City of Placentia 1232 N Jefferson St test binder (MIT).
 */
export const PLACENTIA_SHEETS: SheetEntry[] = [
  { sheetId: 'CS', pageNumber: 1, title: 'Cover Sheet & Sheet Index', discipline: 'Cover' },
  { sheetId: 'AIA.1', pageNumber: 2, title: 'CalGreen Checklist p.1', discipline: 'CalGreen' },
  { sheetId: 'AIA.2', pageNumber: 3, title: 'CalGreen Checklist p.2', discipline: 'CalGreen' },
  { sheetId: 'A1', pageNumber: 4, title: 'Site Plan (Utility & Grading)', discipline: 'Architectural' },
  { sheetId: 'A1.1', pageNumber: 5, title: 'Demolition / Grading Reference', discipline: 'Architectural' },
  { sheetId: 'A2', pageNumber: 6, title: 'ADU Floor Plan & Plumbing Notes', discipline: 'Architectural' },
  { sheetId: 'A3', pageNumber: 7, title: 'Sections, Elevations & Detail 2/A3', discipline: 'Architectural' },
  { sheetId: 'SN1', pageNumber: 8, title: 'Structural Notes p.1 (Job #25109)', discipline: 'Structural' },
  { sheetId: 'SN2', pageNumber: 9, title: 'Structural Notes p.2', discipline: 'Structural' },
  { sheetId: 'S1', pageNumber: 10, title: 'Foundation & Framing Plan', discipline: 'Structural' },
  { sheetId: 'S2', pageNumber: 11, title: 'Foundation Details', discipline: 'Structural' },
  { sheetId: 'S3', pageNumber: 12, title: 'Structural Details (Patio Braces & Clips)', discipline: 'Structural' },
  { sheetId: 'T-1', pageNumber: 13, title: 'Title 24 Energy CF1R', discipline: 'Energy' },
  { sheetId: 'T-2', pageNumber: 14, title: 'Title 24 Energy HVAC', discipline: 'Energy' },
  { sheetId: 'T-3', pageNumber: 15, title: 'Title 24 Energy p.3', discipline: 'Energy' },
];

/**
 * Creates either the initial blocked 2nd-review municipal plan-check state or the
 * fully reconciled engineering state using Cameron's field measurements & PE stamps.
 */
export function createPlacentiaProject(
  mode: 'blocked' | 'reconciled' = 'blocked',
  jiraIssueKey?: string,
): PermitProject {
  const isReconciled = mode === 'reconciled';
  const now = '2026-02-11T10:00:00.000Z';

  const baseCorrections: CorrectionItem[] = [
    {
      itemNumber: '3a',
      title: 'Licensed Professional Stamps & Signing Dates',
      originalWording:
        'Final drawings and calculations shall be stamped and signed by Registered Design Professionals with date below stamp (B&P Code 5536.1, 5802, 6735).',
      category: 'NEEDS_PROFESSIONAL',
      status: isReconciled ? 'VERIFIED' : 'OPEN',
      assignedRole: 'Architect (C. Sanchez) + Structural PE (J. Gonzalez)',
      affectedSheets: ['CS', 'A1', 'A3', 'S1', 'S3'],
      citedCodes: ['B&P Code 5536.1', 'B&P Code 5802', 'B&P Code 6735'],
      resolutionNotes: isReconciled
        ? 'Architectural sheets stamped & dated by C. Sanchez; structural sheets SN1 through S3 stamped & dated by J. Gonzalez, PE (#25109).'
        : 'Pending final design professional stamps and signing dates across revised sheets.',
      verifiedBy: isReconciled ? 'J. Gonzalez, PE / C. Sanchez' : undefined,
      verifiedAt: isReconciled ? now : undefined,
    },
    {
      itemNumber: '3b',
      title: 'Designer Wet Signatures Across Plan Set',
      originalWording:
        'Designer wet signature is required on all sheets (Business & Professions Code 5536.1).',
      category: 'NEEDS_PROFESSIONAL',
      status: isReconciled ? 'VERIFIED' : 'OPEN',
      assignedRole: 'Architect (C. Sanchez)',
      affectedSheets: ['CS', 'A1', 'A1.1', 'A2', 'A3'],
      citedCodes: ['B&P Code 5536.1'],
      resolutionNotes: isReconciled
        ? 'Original ink wet signatures verified on architectural sheets CS through A3.'
        : 'Pending original ink wet signature sign-off on revised plan sheets.',
      verifiedBy: isReconciled ? 'C. Sanchez' : undefined,
      verifiedAt: isReconciled ? now : undefined,
    },
    {
      itemNumber: '4',
      title: 'Utility Routing & DFU / Meter Capacity Justification',
      originalWording:
        'Sheet A1: Provide water, sewer, gas, electrical routing & point of connection; justify waste line & water meter adequacy per CPC Table 702.1.',
      category: 'NEEDS_CONTRACTOR_INPUT',
      status: isReconciled ? 'VERIFIED' : 'AWAITING_INPUT',
      assignedRole: 'General Contractor (Cameron)',
      affectedSheets: ['A1', 'A2'],
      citedCodes: ['CPC Table 702.1', 'Gov. Code § 66324(e)'],
      resolutionNotes: isReconciled
        ? '4" ABS lateral (22 existing + 12 ADU = 34 DFU vs 216 max) wye 15\' N of cleanout @ 2% slope; 3/4" Cu water tee @ N hose bib on 3/4" (~30 GPM) meter.'
        : 'Awaiting GC confirmation of lateral size, existing DFU count, meter size, and point of connection.',
      verifiedBy: isReconciled ? 'Cameron (GC)' : undefined,
      verifiedAt: isReconciled ? now : undefined,
    },
    {
      itemNumber: '5',
      title: 'Covered Landing Patio Framing, Braces & ASCE 7-16 Wind Calcs',
      originalWording:
        'Show covered landing patio braces, lag screw connection details, 4x4 posts on Sheet S1/S3 and updated C&C wind calculations per ASCE 7-16 §30.11.',
      category: 'NEEDS_PROFESSIONAL',
      status: isReconciled ? 'VERIFIED' : 'OPEN',
      assignedRole: 'Structural PE (J. Gonzalez)',
      affectedSheets: ['S1', 'S3'],
      citedCodes: ['ASCE 7-16 §30.11', 'Gov. Code § 66314(d)(8)'],
      resolutionNotes: isReconciled
        ? 'Added two 4x4 posts on pier footings (S1), brace angle + lag screw schedule (S3), and C&C wind calc (Calc Sheet 3, 95 mph Exposure B).'
        : 'Covered landing patio framing, braces, and ASCE 7-16 wind calcs missing from Sheets S1/S3.',
      verifiedBy: isReconciled ? 'J. Gonzalez, PE' : undefined,
      verifiedAt: isReconciled ? now : undefined,
    },
    {
      itemNumber: '9',
      title: 'Add City of Placentia Municipal Code to Cover Sheet',
      originalWording:
        'Include City of Placentia Municipal Code alongside state building codes on Sheet CS.',
      category: 'AUTO_FIXABLE',
      status: isReconciled ? 'VERIFIED' : 'OPEN',
      assignedRole: 'Designer (C. Sanchez)',
      affectedSheets: ['CS'],
      citedCodes: ['Placentia Title 20'],
      resolutionNotes: isReconciled
        ? 'Added City of Placentia Municipal Code (Ord. O-2025-05) to Sheet CS Governing Codes list.'
        : 'Cover Sheet CS lists state codes only; Placentia Municipal Code missing.',
    },
    {
      itemNumber: '10',
      title: '"FOR REFERENCE ONLY" Notation on Grading Plan',
      originalWording:
        'Add "For Reference Only" notation on sheets displaying architectural grading.',
      category: 'AUTO_FIXABLE',
      status: isReconciled ? 'VERIFIED' : 'OPEN',
      assignedRole: 'Designer (C. Sanchez)',
      affectedSheets: ['A1', 'A1.1'],
      citedCodes: ['Placentia Title 20.40'],
      resolutionNotes: isReconciled
        ? 'Added "FOR REFERENCE ONLY" stamp to Sheets A1 and A1.1.'
        : 'Missing "FOR REFERENCE ONLY" grading note on Sheets A1 and A1.1.',
    },
    {
      itemNumber: '11',
      title: 'Corner Elevations & Positive Drainage Slope Percentages',
      originalWording:
        'Show finished floor elevation, corner grades, flow arrows, and 5% landscape / 2% hardscape drainage slopes away from ADU (CRC R401.3).',
      category: 'NEEDS_CONTRACTOR_INPUT',
      status: isReconciled ? 'VERIFIED' : 'AWAITING_INPUT',
      assignedRole: 'General Contractor (Cameron)',
      affectedSheets: ['A1', 'A1.1'],
      citedCodes: ['CRC R401.3'],
      resolutionNotes: isReconciled
        ? 'FFE=103.10\'; corners NE=102.60\', NW=102.60\', SE=102.50\' (hardscape 6%), SW=102.30\' draining SW toward alley swale.'
        : 'Awaiting corner spot elevations and FFE to verify >=2% hardscape / >=5% landscape fall.',
      verifiedBy: isReconciled ? 'Cameron (GC)' : undefined,
      verifiedAt: isReconciled ? now : undefined,
    },
    {
      itemNumber: '12',
      title: 'Coordinate Elevation Labels with Roof Ridge Orientation',
      originalWording:
        'Gable ends and eaves appear reversed on Sheet A3 elevations vs Site Plan A1 orientation.',
      category: 'NEEDS_PROFESSIONAL',
      status: isReconciled ? 'VERIFIED' : 'OPEN',
      assignedRole: 'Designer (C. Sanchez)',
      affectedSheets: ['A1', 'A3'],
      citedCodes: ['Submittal Clarity'],
      resolutionNotes: isReconciled
        ? 'Corrected N/S/E/W elevation labels on Sheet A3 to match east-west gable ridge orientation on Sheet A1.'
        : 'Sheet A3 elevation callouts require orientation reconciliation against Sheet A1.',
    },
    {
      itemNumber: '13',
      title: 'Separate Lower Roof Covered Patio on Roof Plan',
      originalWording:
        'Show covered landing patio (6\'x4\') as distinct lower shed roof element on Sheet A3 roof plan.',
      category: 'NEEDS_PROFESSIONAL',
      status: isReconciled ? 'VERIFIED' : 'OPEN',
      assignedRole: 'Designer (C. Sanchez)',
      affectedSheets: ['A3', 'S1'],
      citedCodes: ['CRC Framing Coordination'],
      resolutionNotes: isReconciled
        ? 'Revised Sheet A3 roof plan showing distinct 6\'x4\' lower shed patio roof (8\' post to 9\'-2" ledger).'
        : 'Roof plan does not separate lower patio shed roof from main ADU rafters.',
    },
    {
      itemNumber: '14',
      title: '1-Hour Fire-Rated Patio Soffit Within 5 ft Property Line',
      originalWording:
        'Detail 2/A3 does not match <5 ft property-line fire condition; provide 1-hour fire protection detail on underside of covered landing patio (CRC R302.1).',
      category: 'NEEDS_PROFESSIONAL',
      status: isReconciled ? 'VERIFIED' : 'OPEN',
      assignedRole: 'Designer (C. Sanchez)',
      affectedSheets: ['A3'],
      citedCodes: ['CRC R302.1 Table R302.1(1)', 'Gov. Code § 66314(d)(12)'],
      resolutionNotes: isReconciled
        ? 'Replaced Detail 2/A3 with new 1-hr assembly: 5/8" Type X gypsum on underside of 2x rafters w/ 1-5/8" Type S screws @ 12" O.C.'
        : 'Detail 2/A3 shows non-fire-rated assembly inside <5 ft fire separation zone.',
      verifiedBy: isReconciled ? 'C. Sanchez' : undefined,
      verifiedAt: isReconciled ? now : undefined,
    },
  ];

  let chain = appendAuditEvent([], {
    actor: 'PermitFlow Seeder',
    action: 'PROJECT_SEEDED',
    detail: `Seeded Placentia Permit J25-434 (1232 N Jefferson St) in ${mode.toUpperCase()} state.`,
    timestamp: now,
  });

  if (isReconciled) {
    chain = appendAuditEvent(chain, {
      actor: 'Cameron (GC) + Design Team',
      action: 'ALL_GATES_RECONCILED',
      detail:
        'Verified 34 DFU (4" ABS), positive CRC R401.3 fall, CRC R302.1 5/8" Type X soffit, ASCE 7-16 bracing, and B&P stamps.',
      timestamp: now,
    });
  }

  return {
    projectId: 'placentia-j25-434',
    permitNumber: 'J25-434',
    address: '1232 N Jefferson St',
    city: 'Placentia',
    jurisdictionCode: 'CA-PLACENTIA-O-2025-05',
    reviewCycle: 2,
    planChecker: 'Gabriel Linares, 1st (CSG Consultants)',
    contractor: 'Cameron (GC)',
    architect: 'C. Sanchez (Ideal ADU Design)',
    structuralEngineer: 'J. Gonzalez, PE (Job #25109)',
    aduSummary: 'New Detached ADU (600 sq ft, 1 BR) + 6x4 ft Covered Landing Patio',
    jiraIssueKey,
    sheets: PLACENTIA_SHEETS,
    plumbing: isReconciled
      ? {
          existingDrainSizeInches: 4,
          existingDrainSlopePct: 2.0,
          existingDfuLoad: 22,
          aduFixtures: {
            water_closet: 1,
            shower: 1,
            lavatory: 1,
            kitchen_sink: 1,
            clothes_washer: 1,
          },
          waterMeterInches: '3/4',
          supplyLineInches: '3/4"',
          aduEstimatedPeakGpm: 6,
          isConversionFromExistingSpace: false,
          utilityRoutingShownOnPlan: true,
          pointOfConnectionShown: true,
        }
      : {
          existingDrainSizeInches: 3,
          existingDrainSlopePct: 1.5,
          existingDfuLoad: 22,
          aduFixtures: {
            water_closet: 1,
            shower: 1,
            lavatory: 1,
            kitchen_sink: 1,
            clothes_washer: 1,
          },
          waterMeterInches: '5/8',
          supplyLineInches: '3/4"',
          aduEstimatedPeakGpm: 6,
          isConversionFromExistingSpace: false,
          utilityRoutingShownOnPlan: false,
          pointOfConnectionShown: false,
        },
    grading: isReconciled
      ? {
          finishedFloorElevationFt: 103.1,
          corners: [
            { corner: 'NE', gradeElevationFt: 102.6, surface: 'landscape', runDistanceFt: 10 },
            { corner: 'NW', gradeElevationFt: 102.6, surface: 'landscape', runDistanceFt: 10 },
            { corner: 'SE', gradeElevationFt: 102.5, surface: 'hardscape', runDistanceFt: 10 },
            { corner: 'SW', gradeElevationFt: 102.3, surface: 'landscape', runDistanceFt: 10 },
          ],
          overallDrainageDirection: 'Southwest toward alley via south property-line swale',
          forReferenceOnlyStated: true,
          gradingShownOnPlan: true,
        }
      : {
          finishedFloorElevationFt: 103.1,
          corners: [
            { corner: 'NE', gradeElevationFt: 102.85, surface: 'landscape', runDistanceFt: 10 },
            { corner: 'NW', gradeElevationFt: 102.95, surface: 'landscape', runDistanceFt: 10 },
            { corner: 'SE', gradeElevationFt: 103.15, surface: 'hardscape', runDistanceFt: 10 },
            { corner: 'SW', gradeElevationFt: 102.9, surface: 'landscape', runDistanceFt: 10 },
          ],
          overallDrainageDirection: 'Unverified: Sheet A1.1 only shows demolition roof plan',
          forReferenceOnlyStated: false,
          gradingShownOnPlan: false,
        },
    fire: isReconciled
      ? {
          wallDistanceToPropertyLineFt: 4.0,
          hasPatioOrEaveProjection: true,
          projectionDistanceToLineFt: 3.5,
          exteriorWall1HrRated: true,
          projectionUnderside1HrRated: true,
          undersideAssemblySpec:
            '5/8" Type X gypsum board on underside of 2x rafters, 1-5/8" Type S screws @ 12" O.C.',
          openingPct: 18,
          openingsFireRated: true,
          primaryHasFireSprinklers: false,
        }
      : {
          wallDistanceToPropertyLineFt: 4.0,
          hasPatioOrEaveProjection: true,
          projectionDistanceToLineFt: 3.5,
          exteriorWall1HrRated: false,
          projectionUnderside1HrRated: false,
          undersideAssemblySpec: 'Standard non-rated soffit (Detail 2/A3)',
          openingPct: 18,
          openingsFireRated: false,
          primaryHasFireSprinklers: false,
        },
    zoning: {
      jurisdiction: 'Placentia, CA',
      constructionType: 'new_detached',
      proposedSqFt: 600,
      bedrooms: 1,
      proposedHeightFt: 14.5,
      sideSetbackFt: 4.0,
      rearSetbackFt: 4.0,
      buildingSeparationFt: 12.0,
      nearHighQualityTransit: false,
      multistoryPrimaryDwelling: false,
      requiresOwnerOccupancy: false,
      submittalYear: 2025,
      applicationSubmittedDate: '2025-11-12',
      businessDaysElapsedSinceSubmit: 10,
      daysIn60DayClock: 28,
      entranceVisibleFromStreetFlagged: false,
    },
    structural: {
      architecturalStampedAndDated: isReconciled,
      structuralStampedAndDated: isReconciled,
      wetSignatureApplied: isReconciled,
      patioBraceAndLagDetailsShown: isReconciled,
      asce716WindCalcsProvided: isReconciled,
      basicWindSpeedMph: 95,
      exposureCategory: 'B',
      sheetIndexSynchronized: isReconciled,
      municipalCodeListedOnCover: isReconciled,
    },
    corrections: baseCorrections,
    auditChain: chain,
    updatedAt: now,
  };
}
