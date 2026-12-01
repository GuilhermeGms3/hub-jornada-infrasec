interface State {
  nodes: { name: string; up: boolean; ready: boolean; beat: number }[];
  pods: { name: string; node: number | null; phase: string; ready: boolean; term: boolean }[];
}
interface Snapshot {
  t: number;
  state: State;
}
export const K8SSIM_NODEFAIL: {
  create(config: { until: number }): {
    get(): Snapshot;
    seek(seconds: number): Snapshot;
    down(index: number): Snapshot;
    up(index: number): Snapshot;
    stepForward(): Snapshot;
  };
  stats(state: State): { eps: number; failing: number };
};
