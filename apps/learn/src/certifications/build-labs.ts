import { az104BuildLabs } from './az104-build-labs';
import { ccnaBuildLabs } from './ccna-build-labs';
import type { BuildMode } from './build-lab-model';

const labs = { ccna: ccnaBuildLabs, az104: az104BuildLabs };
export const buildAttemptKey = (id: string, mode: BuildMode) => `${id}:${mode}`;
export const buildAttemptKeys = new Set(
  Object.values(labs).flatMap((entries) =>
    entries.flatMap(({ id }) => [buildAttemptKey(id, 'guided'), buildAttemptKey(id, 'challenge')]),
  ),
);

export function buildLabsForWeek(cert: string, week: number) {
  return cert === 'ccna' || cert === 'az104' ? labs[cert].filter((lab) => lab.week === week) : [];
}
