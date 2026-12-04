export interface SheetActionAnnotation {
  itemNumber: string;
  area: string;
  action: string;
  specification: string;
  professional: string;
  revisionNote: string;
}

export const PLACENTIA_SHEET_ANNOTATIONS: Record<string, SheetActionAnnotation[]> = {
  CS: [
    {
      itemNumber: '9',
      area: 'Upper-left quadrant — Governing Codes list below California Title 24 entries',
      action: 'Add City of Placentia Municipal Code to governing codes list',
      specification: 'Include line item: "City of Placentia Municipal Code" on Sheet CS.',
      professional: 'Designer (C. Sanchez)',
      revisionNote: 'REV 1: Added City of Placentia Municipal Code per correction Item #9',
    },
    {
      itemNumber: '3d',
      area: 'Right side — Sheet Index table',
      action: 'Reconcile Sheet Index against all 15 revised drawings (CS through T-3)',
      specification: 'Verify all sheet IDs, detail callouts, and stamp blocks match final resubmittal.',
      professional: 'Designer (C. Sanchez)',
      revisionNote: 'REV 1: Updated sheet index & verified detail references per Item #3d',
    },
  ],
  A1: [
    {
      itemNumber: '4',
      area: 'Right half — (N) Site Plan between primary residence and ADU',
      action: 'Add sewer lateral & cleanout connection per City of Placentia standard detail',
      specification:
        '4" ABS wye fitting into existing 4" ABS lateral 15\' north of main house cleanout; new two-way cleanout; 2% min slope; note 34 combined DFU vs 216 max (CPC Table 702.1).',
      professional: 'Designer + Contractor',
      revisionNote: 'REV 1: Added 4" ABS wye sewer connection & DFU adequacy note per Item #4',
    },
    {
      itemNumber: '4',
      area: 'Right half — (N) Site Plan north yard water run',
      action: 'Add domestic water supply point of connection & meter justification',
      specification:
        '3/4" Type L copper tee off north hose bib, 35\' run, isolation valves at tee & ADU entry; document 3/4" meter (~30 GPM) adequacy.',
      professional: 'Designer + Contractor',
      revisionNote: 'REV 1: Added 3/4" Cu water POC & meter adequacy note per Item #4',
    },
    {
      itemNumber: '11',
      area: 'Right half — ADU perimeter grading & drainage arrows',
      action: 'Show finished floor & 4-corner pad elevations with CRC R401.3 slope percentages',
      specification:
        'FFE=103.10\'; corners NE=102.60\', NW=102.60\', SE=102.50\', SW=102.30\'; drainage arrows >=5% landscape / >=2% concrete patio sloping SW toward alley.',
      professional: 'Designer + Contractor',
      revisionNote: 'REV 1: Added spot elevations & directional slope arrows per Item #11',
    },
  ],
  'A1.1': [
    {
      itemNumber: '10',
      area: 'Title block header & grading general notes zone',
      action: 'Stamp prominent "FOR REFERENCE ONLY" architectural grading disclaimer',
      specification:
        'Add bold callout "FOR REFERENCE ONLY — NOT PREPARED BY LICENSED CIVIL ENGINEER" across Sheet A1.1.',
      professional: 'Designer (C. Sanchez)',
      revisionNote: 'REV 1: Added "FOR REFERENCE ONLY" notation per Item #10',
    },
  ],
  A3: [
    {
      itemNumber: '12',
      area: 'Upper-left & upper-center — Exterior Elevation view titles',
      action: 'Re-align North/South/East/West elevation labels with roof ridge & Site Plan',
      specification:
        'Swap gable-end vs eave-side labels so every elevation matches A1 North arrow and Roof Plan orientation.',
      professional: 'Designer (C. Sanchez)',
      revisionNote: 'REV 1: Corrected elevation view orientation labels per Item #12',
    },
    {
      itemNumber: '13',
      area: 'Upper-right quadrant — (N) Roof Plan',
      action: 'Draw 6\'x4\' covered landing patio as lower separate shed canopy',
      specification:
        'Posts at 8\'-0", ADU ledger attachment at 9\'-2", clear break beneath main gable roof eave.',
      professional: 'Designer (C. Sanchez)',
      revisionNote: 'REV 1: Revised Roof Plan separating 6\'x4\' patio canopy per Item #13',
    },
    {
      itemNumber: '14',
      area: 'Center-right — Replace Detail 2/A3 fire assembly detail',
      action: 'Detail 1-hour fire-rated patio underside for <5 ft imaginary property line projection',
      specification:
        'New construction: 5/8" Type X gypsum board under 2x patio rafters fastened with 1-5/8" Type S screws @ 12" O.C. per CRC R302.1 Table R302.1(1).',
      professional: 'Designer (C. Sanchez)',
      revisionNote: 'REV 1: Replaced Detail 2/A3 with 1-hr Type X patio soffit detail per Item #14',
    },
  ],
  S1: [
    {
      itemNumber: '5',
      area: 'Right half — Floor & Roof Framing Plan near entry landing',
      action: 'Add 6\'x4\' patio cover post locations, beam span & depth dimensions',
      specification:
        'Two 4x4 posts on pier footings at 8\'-0", beam spanning 6\', rafters sloped from 9\'-2" ledger over 4\' depth; cross-reference S3 detail.',
      professional: 'Structural PE (J. Gonzalez)',
      revisionNote: 'REV 1: Added 6\'x4\' patio cover structural framing per Item #5',
    },
  ],
  S3: [
    {
      itemNumber: '5',
      area: 'Structural Details zone — New Patio Post/Beam/Ledger detail',
      action: 'Detail knee-brace angles, lag screw schedule & post-to-pier hardware',
      specification:
        'Fastener schedule, lag screw shear/withdrawal values, concrete pier base hardware, and ASCE 7-16 §30.11 C&C wind uplift compliance.',
      professional: 'Structural PE (J. Gonzalez)',
      revisionNote: 'REV 1: Added ASCE 7-16 §30.11 patio connection detail per Item #5',
    },
  ],
};
