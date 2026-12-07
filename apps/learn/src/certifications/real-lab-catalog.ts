import { az104BuildLabs } from './az104-build-labs';
import { ccnaBuildLabs } from './ccna-build-labs';

export type RealLabId = `real-${string}`;
export const realLabId = (id: string): RealLabId => `real-${id}`;
export const realLabs = new Map(
  [...ccnaBuildLabs, ...az104BuildLabs].map((lab) => [realLabId(lab.id), lab]),
);

export function realLabCriteria(id: RealLabId) {
  const lab = realLabs.get(id);
  if (!lab) return [];
  return lab
    .scenario('guided')
    .steps.flatMap(({ fields }) =>
      fields.filter(({ id }) => lab.id !== 'ccna-build-dhcp' || id !== 'pc'),
    );
}
