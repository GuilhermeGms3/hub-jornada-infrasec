export const labIds = [
  'kcna-node',
  'kcna-service',
  'ccna-subnet',
  'ccna-static',
  'ccna-stp',
  'ccna-ospf',
] as const;
export type LabId = (typeof labIds)[number];
export type LabCheck = { pass: boolean; text: string };
export type LabResult = { version: 1; at: string; passed: boolean[] };
export type LabCorrection = { checks: LabCheck[] } | { error: string };

export const labLocations = {
  'kcna-node': ['kcna', 4, 'kcna-node-failure'],
  'kcna-service': ['kcna', 5, 'kcna-service-endpoints'],
  'ccna-subnet': ['ccna', 2],
  'ccna-static': ['ccna', 3],
  'ccna-stp': ['ccna', 5],
  'ccna-ospf': ['ccna', 6],
} as const;

export function labCheckCount(id: LabId) {
  return id.startsWith('kcna-') ? 3 : 2;
}
