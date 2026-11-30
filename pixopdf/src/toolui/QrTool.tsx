import { useEffect, useState } from 'react';
import Icon from '../components/Icon';
import Notice from '../components/Notice';
import { downloadBlob } from '../lib/files';

type Level = 'L' | 'M' | 'Q' | 'H';

function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}
function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

async function loadQr() {
  const mod = await import('qrcode');
  return ((mod as unknown as { default?: typeof mod }).default ?? mod) as typeof mod;
}

export default function QrTool() {
  const [text, setText] = useState('');
  const [size, setSize] = useState(512);
  const [level, setLevel] = useState<Level>('M');
  const [fg, setFg] = useState('#0f1b3d');
  const [bg, setBg] = useState('#ffffff');
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!text.trim()) { setDataUrl(null); setError(null); return; }
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const QR = await loadQr();
        const url = await QR.toDataURL(text, { width: size, margin: 2, errorCorrectionLevel: level, color: { dark: fg, light: bg } });
        if (!cancelled) { setDataUrl(url); setError(null); }
      } catch (e) {
        if (!cancelled) { setDataUrl(null); setError(/too big|too long/i.test((e as Error).message) ? 'That text is too long for a QR code. Shorten it or lower the error correction.' : (e as Error).message); }
      }
    }, 200);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [text, size, level, fg, bg]);

  const downloadPng = async () => {
    if (!dataUrl) return;
    downloadBlob(await (await fetch(dataUrl)).blob(), 'qr-code.png');
  };
  const downloadSvg = async () => {
    const QR = await loadQr();
    const svg = await QR.toString(text, { type: 'svg', margin: 2, errorCorrectionLevel: level, color: { dark: fg, light: bg } });
    downloadBlob(new Blob([svg], { type: 'image/svg+xml' }), 'qr-code.svg');
  };

  const weak = contrast(fg, bg) < 3 || luminance(fg) > luminance(bg);

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="space-y-4">
        <div>
          <label className="label" htmlFor="qt">Link or text</label>
          <textarea id="qt" rows={4} className="input" placeholder="https://example.com" value={text} onChange={(e) => setText(e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label" htmlFor="qs">Size</label>
            <select id="qs" className="input" value={size} onChange={(e) => setSize(Number(e.target.value))}>
              <option value={256}>256 px</option>
              <option value={512}>512 px</option>
              <option value={1024}>1024 px</option>
              <option value={2048}>2048 px</option>
            </select>
          </div>
          <div>
            <label className="label" htmlFor="ql">Error correction</label>
            <select id="ql" className="input" value={level} onChange={(e) => setLevel(e.target.value as Level)}>
              <option value="L">Low (7%)</option>
              <option value="M">Medium (15%)</option>
              <option value="Q">Quartile (25%)</option>
              <option value="H">High (30%)</option>
            </select>
          </div>
          <div>
            <label className="label" htmlFor="qf">Dark colour</label>
            <input id="qf" type="color" className="h-10 w-full cursor-pointer rounded-xl border border-slate-300 bg-white p-1" value={fg} onChange={(e) => setFg(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="qb">Light colour</label>
            <input id="qb" type="color" className="h-10 w-full cursor-pointer rounded-xl border border-slate-300 bg-white p-1" value={bg} onChange={(e) => setBg(e.target.value)} />
          </div>
        </div>
        {weak && <Notice kind="warn">Low contrast: scanners may not read this code. Use a dark colour on a light background.</Notice>}
      </div>
      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 p-6">
        {error && <Notice kind="error">{error}</Notice>}
        {!error && !dataUrl && <p className="text-center text-sm text-slate-500">Your QR code appears here as soon as you type something.</p>}
        {dataUrl && (
          <>
            <img src={dataUrl} alt="Generated QR code" className="h-64 w-64 rounded-xl bg-white object-contain p-2 shadow-soft" />
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <button type="button" className="btn-primary" onClick={downloadPng}><Icon name="download" className="h-4 w-4" /> PNG</button>
              <button type="button" className="btn-secondary" onClick={downloadSvg}><Icon name="download" className="h-4 w-4" /> SVG</button>
            </div>
            <p className="hint text-center">Test the code with your phone before printing.</p>
          </>
        )}
      </div>
    </div>
  );
}
