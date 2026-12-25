// The movement dice in the corner of the board: they tumble when the player rolls.

const PIPS: Record<number, number[]> = {
  // positions 0-8 in a 3x3 grid
  1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8],
};

function face(value: number, cls = ''): string {
  const cells = Array.from({ length: 9 }, (_, i) => `<i class="${PIPS[value]?.includes(i) ? 'pip' : ''}"></i>`).join('');
  return `<div class="mdie ${cls}">${cells}</div>`;
}

/** Draws the dice at rest: the rolled values, or blank dice inviting a tap. */
export function showDice(box: HTMLElement, values: number[] | null, label: string, inviting: boolean): void {
  const dice = values ?? [0, 0];
  box.classList.toggle('inviting', inviting);
  box.innerHTML = `<div class="mdice">${dice.map((v) => face(v, values ? '' : 'blank')).join('')}</div><div class="mlabel">${label}</div>`;
}

/** Tumbles the dice for a moment, then lands on the values. */
export function rollingDice(box: HTMLElement, values: number[]): Promise<void> {
  box.classList.remove('inviting');
  return new Promise((resolve) => {
    const start = performance.now();
    const tick = () => {
      const t = performance.now() - start;
      if (t >= 700) {
        box.innerHTML = `<div class="mdice">${values.map((v) => face(v, 'landed')).join('')}</div><div class="mlabel">${values.reduce((a, b) => a + b, 0)}!</div>`;
        setTimeout(resolve, 350);
        return;
      }
      const spin = values.map(() => {
        const v = 1 + Math.floor(Math.random() * 6);
        return face(v, 'tumble').replace('class="mdie tumble"', `class="mdie tumble" style="transform: rotate(${Math.floor(Math.random() * 60) - 30}deg) translateY(${Math.floor(Math.random() * 8) - 4}px)"`);
      });
      box.innerHTML = `<div class="mdice">${spin.join('')}</div><div class="mlabel">Rolling...</div>`;
      setTimeout(tick, 70);
    };
    tick();
  });
}
