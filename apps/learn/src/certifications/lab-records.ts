import { realLabCriteria, realLabs, type RealLabId } from './real-lab-catalog';
import { nocMissionCriteria, nocMissionId } from './noc-mission-evidence';

const legacyLabIds = [
  'kcna-node',
  'kcna-service',
  'ccna-subnet',
  'ccna-static',
  'ccna-stp',
  'ccna-ospf',
] as const;
export type LegacyLabId = (typeof legacyLabIds)[number];
export type LabId = LegacyLabId | RealLabId | typeof nocMissionId;
export const labIds: LabId[] = [...legacyLabIds, ...realLabs.keys(), nocMissionId];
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
  [nocMissionId]: ['ccna', 3],
} as const;

export function labCheckCount(id: LabId) {
  if (id === nocMissionId) return nocMissionCriteria.length;
  if (id.startsWith('real-')) return realLabCriteria(id as RealLabId).length;
  return id.startsWith('kcna-') ? 3 : 2;
}
