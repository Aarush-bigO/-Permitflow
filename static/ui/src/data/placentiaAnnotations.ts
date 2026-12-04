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
      area: 'Upper-left corner: Governing Codes list below California Title 24',
      action: 'Add City of Placentia Municipal Code to governing codes list',
      specification: 'Include line item: "City of Placentia Municipal Code" on Sheet CS.',
      professional: 'Designer (C. Sanchez)',
      revisionNote: 'REV 1: Added City of Placentia Municipal Code per correction Item #9',
    },
    {
      itemNumber: '3d',
      area: 'Right side: Sheet Index table',
      action: 'Match the Sheet Index to all 15 revised drawings (CS through T-3)',
      specification: 'Verify all sheet numbers, detail callouts, and stamp blocks match the final set.',
      professional: 'Designer (C. Sanchez)',
      revisionNote: 'REV 1: Updated sheet index & verified detail references per Item #3d',
    },
  ],
  A1: [
    {
      itemNumber: '4',
      area: 'Right half: Site Plan between main house and ADU',
      action: 'Show sewer pipe connection & cleanout per City of Placentia standard detail',
      specification:
        '4" ABS wye fitting into existing 4" ABS lateral 15\' north of main house cleanout; new two-way cleanout; 2% min slope; 34 combined units vs 216 max.',
      professional: 'Designer + Contractor',
      revisionNote: 'REV 1: Added 4" ABS wye sewer connection & pipe sizing note per Item #4',
    },
    {
      itemNumber: '4',
      area: 'Right half: Site Plan north yard water line',
      action: 'Add water supply connection point & water meter sizing note',
      specification:
        '3/4" Type L copper tee off north hose bib, 35\' run, shutoff valves at tee & ADU entry; confirm 3/4" meter (~30 GPM) adequacy.',
      professional: 'Designer + Contractor',
      revisionNote: 'REV 1: Added 3/4" copper water connection & meter note per Item #4',
    },
    {
      itemNumber: '11',
      area: 'Right half: ADU perimeter yard heights & drainage arrows',
      action: 'Show floor elevation & 4-corner yard heights with drainage slopes',
      specification:
        'Floor=103.10\'; corners NE=102.60\', NW=102.60\', SE=102.50\', SW=102.30\'; drainage arrows >=5% soil / >=2% concrete sloping SW toward alley.',
      professional: 'Designer + Contractor',
      revisionNote: 'REV 1: Added corner heights & drainage arrows per Item #11',
    },
  ],
  'A1.1': [
    {
      itemNumber: '10',
      area: 'Title block header & grading general notes',
      action: 'Add bold "FOR REFERENCE ONLY" grading note',
      specification:
        'Add bold callout "FOR REFERENCE ONLY: NOT PREPARED BY A LICENSED CIVIL ENGINEER" across Sheet A1.1.',
      professional: 'Designer (C. Sanchez)',
      revisionNote: 'REV 1: Added "FOR REFERENCE ONLY" note per Item #10',
    },
  ],
  A3: [
    {
      itemNumber: '12',
      area: 'Upper-left & upper-center: Exterior Elevation view titles',
      action: 'Match North/South/East/West elevation labels with roof ridge & Site Plan',
      specification:
        'Swap gable-end vs eave-side labels so every elevation matches the Sheet A1 North arrow and Roof Plan.',
      professional: 'Designer (C. Sanchez)',
      revisionNote: 'REV 1: Fixed elevation direction labels per Item #12',
    },
    {
      itemNumber: '13',
      area: 'Upper-right corner: New Roof Plan',
      action: 'Show the 6\'x4\' entry patio roof as a lower separate shed canopy',
      specification:
        'Posts at 8\'-0", ADU wall attachment at 9\'-2", clear step below the main gable roof eave.',
      professional: 'Designer (C. Sanchez)',
      revisionNote: 'REV 1: Updated Roof Plan separating 6\'x4\' patio roof per Item #13',
    },
    {
      itemNumber: '14',
      area: 'Center-right: Replace Detail 2/A3 fire assembly detail',
      action: 'Show 1-hour fire-rated patio ceiling for <5 ft property line setback',
      specification:
        '5/8" Type X fire-rated drywall under 2x patio rafters fastened with 1-5/8" screws every 12".',
      professional: 'Designer (C. Sanchez)',
      revisionNote: 'REV 1: Replaced Detail 2/A3 with 1-hr fire-rated patio ceiling per Item #14',
    },
  ],
  S1: [
    {
      itemNumber: '5',
      area: 'Right half: Floor & Roof Framing Plan near entry landing',
      action: 'Add 6\'x4\' patio post locations, beam span & depth dimensions',
      specification:
        'Two 4x4 posts on concrete footings at 8\'-0", 6\' beam span, rafters sloped from 9\'-2" over 4\' depth; see Sheet S3 detail.',
      professional: 'Structural Engineer (J. Gonzalez)',
      revisionNote: 'REV 1: Added 6\'x4\' patio framing per Item #5',
    },
  ],
  S3: [
    {
      itemNumber: '5',
      area: 'Structural Details zone: New Patio Post/Beam/Ledger detail',
      action: 'Add knee-brace angles, lag screw schedule & post-to-footing hardware',
      specification:
        'Bolt schedule, lag screw strength values, concrete footing hardware, and wind uplift calculations.',
      professional: 'Structural Engineer (J. Gonzalez)',
      revisionNote: 'REV 1: Added patio bolt & wind detail per Item #5',
    },
  ],
};
