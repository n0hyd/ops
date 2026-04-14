import type { FmxRequestTypeDefinition } from './fmxMaintenanceTypes.js';

export const INCLUDED_FMX_REQUEST_TYPES: readonly FmxRequestTypeDefinition[] = [
  { id: 291141, label: 'Custodial' },
  { id: 291142, label: 'Electrical' },
  { id: 291148, label: 'Heating-Cooling' },
  { id: 291149, label: 'Landscaping/Grounds' },
  { id: 291151, label: 'Painting' },
  { id: 291152, label: 'Pest Control' },
  { id: 291153, label: 'Playground' },
  { id: 291154, label: 'Plumbing' },
  { id: 291155, label: 'Safety/Security' },
  { id: 291886, label: 'Firedoors' },
  { id: 292243, label: 'Carpentry' },
  { id: 292244, label: 'Doors and Hardware' },
  { id: 292245, label: 'Welding' },
  { id: 292247, label: 'Key and Lock' },
  { id: 292248, label: 'General Maintenance' },
  { id: 292249, label: 'Mechanical' },
  { id: 292251, label: 'Roof' },
  { id: 292252, label: 'Intercoms' },
  { id: 292253, label: 'Signage' },
  { id: 294593, label: 'Camera/Keyreaders' },
  { id: 295073, label: 'Bells' },
  { id: 295074, label: 'Fire Panel/Fire Door Trouble' },
] as const;

export const INCLUDED_FMX_REQUEST_TYPE_IDS = INCLUDED_FMX_REQUEST_TYPES.map(
  (requestType) => requestType.id,
);

export const INCLUDED_FMX_REQUEST_TYPE_LABEL_BY_ID = new Map(
  INCLUDED_FMX_REQUEST_TYPES.map((requestType) => [requestType.id, requestType.label]),
);
