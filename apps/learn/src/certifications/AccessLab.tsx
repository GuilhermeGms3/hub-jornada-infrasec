import { TroubleshootingLab } from './TroubleshootingLab';
import {
  aaaCases,
  aaaControls,
  aaaProbes,
  wirelessCases,
  wirelessControls,
  wirelessProbes,
} from './access-lab-model';

export function AccessLab({ kind }: { kind: 'aaa' | 'wireless' }) {
  return kind === 'aaa' ? (
    <TroubleshootingLab
      title="Bancada AAA"
      cases={aaaCases}
      controls={aaaControls}
      probes={aaaProbes}
    />
  ) : (
    <TroubleshootingLab
      title="Bancada wireless"
      cases={wirelessCases}
      controls={wirelessControls}
      probes={wirelessProbes}
    />
  );
}
