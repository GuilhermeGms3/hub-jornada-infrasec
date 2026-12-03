import type { LabProbe, LabScenario, LabState } from './access-lab-model';
import type { LabControl } from './TroubleshootingLab';

export type NetworkLab = {
  title: string;
  topology: string;
  controls: LabControl[];
  probes: LabProbe[];
  cases: LabScenario[];
};
export const pair = (id: string, label: string, good: string, bad: string): LabControl => ({
  id,
  label,
  values: [good, bad],
});
export const caseFor = (
  controls: LabControl[],
  id: string,
  title: string,
  symptom: string,
  diagnosis: string,
  evidence: string[],
  verify: string[],
  explanation: string,
): LabScenario => ({
  id,
  title,
  symptom,
  diagnosis,
  evidence,
  verify,
  explanation,
  initial: Object.fromEntries(controls.map((c) => [c.id, c.values[c.id === diagnosis ? 1 : 0]])),
});
export const healthy = (controls: LabControl[], state: LabState) =>
  controls.every((control) => state[control.id] === control.values[0]);
