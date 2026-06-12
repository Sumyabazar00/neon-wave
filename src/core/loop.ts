export class Loop {
  private last = 0;
  private acc = 0;
  private raf = 0;

  constructor(
    private readonly step: number,
    private readonly update: (dt: number) => void,
    private readonly render: (alpha: number) => void,
  ) {}

  // Public so tests can drive the loop with fake timestamps (ms).
  tick(now: number): void {
    let frame = (now - this.last) / 1000;
    if (frame > 0.25) frame = 0.25; // never spiral after a long gap
    if (frame < 0) frame = 0;
    this.last = now;
    this.acc += frame;
    while (this.acc >= this.step) {
      this.update(this.step);
      this.acc -= this.step;
    }
    this.render(this.acc / this.step);
  }

  start(): void {
    this.last = performance.now();
    const frame = (now: number): void => {
      this.tick(now);
      this.raf = requestAnimationFrame(frame);
    };
    this.raf = requestAnimationFrame(frame);
  }

  stop(): void {
    cancelAnimationFrame(this.raf);
  }
}
