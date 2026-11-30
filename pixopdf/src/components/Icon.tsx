const PATHS: Record<string, string[]> = {
  'pdf-image': ['M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z', 'M14 3v5h5', 'M8 17l2.5-3 2 2 1.5-1.5L16 17'],
  'image-pdf': ['M4 5h16v14H4z', 'M4 16l4.5-4.5 4 4 3-3L20 17', 'M15.5 9.5h.01'],
  merge: ['M5 4l7 8v8', 'M19 4l-7 8', 'M9 20h6'],
  split: ['M12 20v-8', 'M12 12L5 5', 'M12 12l7-7', 'M5 9V5h4', 'M19 9V5h-4'],
  extract: ['M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6', 'M14 3v5h5', 'M13 15h8', 'M18 12l3 3-3 3'],
  rotate: ['M21 12a9 9 0 1 1-3-6.7', 'M21 4v5h-5'],
  'rotate-left': ['M3 12a9 9 0 1 0 3-6.7', 'M3 4v5h5'],
  reorder: ['M7 4v16', 'M3 8l4-4 4 4', 'M17 20V4', 'M13 16l4 4 4-4'],
  compress: ['M4 14h6v6', 'M20 10h-6V4', 'M14 10l7-7', 'M3 21l7-7'],
  lock: ['M5 11h14v10H5z', 'M8 11V7a4 4 0 0 1 8 0v4'],
  unlock: ['M5 11h14v10H5z', 'M8 11V7a4 4 0 0 1 7.5-2'],
  resize: ['M4 20V10', 'M4 20h10', 'M4 20L20 4', 'M20 4h-6', 'M20 4v6'],
  qr: ['M4 4h6v6H4z', 'M14 4h6v6h-6z', 'M4 14h6v6H4z', 'M14 14h2v2h-2z', 'M18 14h2', 'M14 18h2v2h4v-3'],
  'image-compress': ['M4 5h16v14H4z', 'M4 16l4.5-4.5 4 4', 'M16 8l-3 3', 'M13 8h3v3'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M21 21l-4.3-4.3'],
  menu: ['M4 6h16', 'M4 12h16', 'M4 18h16'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  upload: ['M12 16V4', 'M7 9l5-5 5 5', 'M5 20h14'],
  download: ['M12 4v12', 'M7 11l5 5 5-5', 'M5 20h14'],
  check: ['M5 13l4 4L19 7'],
  arrow: ['M5 12h14', 'M13 6l6 6-6 6'],
  trash: ['M4 7h16', 'M10 11v6', 'M14 11v6', 'M6 7l1 13h10l1-13', 'M9 7V4h6v3'],
  up: ['M12 19V5', 'M6 11l6-6 6 6'],
  down: ['M12 5v14', 'M6 13l6 6 6-6'],
  left: ['M19 12H5', 'M11 6l-6 6 6 6'],
  right: ['M5 12h14', 'M13 6l6 6-6 6'],
  shield: ['M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z', 'M9 12l2 2 4-4'],
  zap: ['M13 3L5 14h6l-1 7 8-11h-6z'],
  eye: ['M3 3l18 18', 'M10.6 6.1A9.5 9.5 0 0 1 12 6c5 0 8.5 4 9.5 6a12 12 0 0 1-2.4 3', 'M6.3 7.6A12 12 0 0 0 2.5 12c1 2 4.5 6 9.5 6a9 9 0 0 0 3.2-.6', 'M9.9 10a3 3 0 0 0 4.1 4.1'],
  info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 11v5', 'M12 8h.01'],
  alert: ['M12 3l10 18H2z', 'M12 10v5', 'M12 18h.01'],
  file: ['M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z', 'M14 3v5h5'],
};

export default function Icon({ name, className = 'h-5 w-5' }: { name: string; className?: string }) {
  const paths = PATHS[name] ?? PATHS.file;
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true" focusable="false">
      {paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
