const canvas = document.querySelector('#game') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;
ctx.fillStyle = '#0ff';
ctx.font = '20px ui-monospace, Consolas, monospace';
ctx.textAlign = 'center';
ctx.fillText('SCAFFOLD OK', canvas.width / 2, canvas.height / 2);
