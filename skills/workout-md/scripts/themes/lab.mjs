// Lab: a training notebook on engineering graph paper. Monospace labels,
// narrow grotesk text, cobalt ink.

const INK = '#0e2447';
const COBALT = '#1b4dff';
const PAPER = '#f4f7fb';
const GRID = `linear-gradient(rgba(27,77,255,.11) 1px,transparent 1px),linear-gradient(90deg,rgba(27,77,255,.11) 1px,transparent 1px)`;

export default {
  id: 'lab',
  label: 'Lab notebook',
  mood: 'Graph-paper notebook: monospace labels, cobalt ink, data first.',
  fonts: ['IBM+Plex+Mono:wght@400;500;600', 'IBM+Plex+Sans+Condensed:wght@400;500;600;700'],
  css: `
.theme-lab{--bg:${PAPER};--ink:${INK};--acc:${COBALT};--acc-ink:#fff;--mute:#4f6286;--rule:${INK};--hair:rgba(14,36,71,.25);
  --hf:"IBM Plex Mono",ui-monospace,"SF Mono",Menlo,monospace,"Noto Sans Arabic";--bf:"IBM Plex Sans Condensed","Arial Narrow",system-ui,"Noto Sans Arabic","Noto Sans JP",sans-serif;
  --lf:"IBM Plex Mono",ui-monospace,monospace;--hw:600;--hs:normal;--ht:uppercase;--hls:-.02em;--sheet:${PAPER};--sheet-ink:${INK};--sheet-rule:${INK};--sheet-mute:#4f6286;--sheet-hair:rgba(14,36,71,.25);--sheet-acc-text:${COBALT};
  background-image:${GRID};background-size:calc(var(--k)*5mm) calc(var(--k)*5mm);background-position:calc(var(--k)*9mm) calc(var(--k)*9mm)}
.theme-lab .p-head{border-inline-start:calc(var(--k)*1.4mm) solid ${COBALT};padding-inline-start:calc(var(--k)*3.5mm)}
.theme-lab .p-title{font-size:2.15em;line-height:1.02}
.theme-lab.k-card .p-title{font-size:3.1em}
.theme-lab .p-kicker{color:${COBALT};letter-spacing:.06em}
.theme-lab .p-kicker::before{content:"// "}
.theme-lab .p-tag{background:none;color:${INK};border:.5mm solid ${INK};font-size:1.1em;padding:.4em .7em .35em;font-weight:500}
.theme-lab .p-meta{font-family:var(--lf)}
.theme-lab .p-body{background:rgba(244,247,251,.82)}
.theme-lab .day-h{border-bottom:.5mm solid ${INK}}
.theme-lab .day-h b{font-family:var(--lf);color:${COBALT}}
.theme-lab table.ex td.sc,.theme-lab table.ex td.ld,.theme-lab table.ex td.rs{font-family:var(--lf);font-size:.92em}
.theme-lab .lifts .n{font-size:1.25em;border:.4mm solid ${COBALT};width:1.6em;height:1.6em;display:flex;align-items:center;justify-content:center}
.theme-lab .lifts .nm{font-weight:600;text-transform:none;font-size:1.2em}
.theme-lab .lifts .sc{font-size:1.25em;color:${INK}}
.theme-lab .lifts .sc span{font-family:var(--lf);color:${COBALT}}
.theme-lab .log thead th{background:${INK};color:#fff;font-weight:500}
.theme-lab .sb i{font-family:var(--lf)}
.theme-lab .p-foot{font-family:var(--lf);font-size:.7em;letter-spacing:.04em;background:rgba(244,247,251,.9)}
.theme-lab .pc .pl{stroke:${COBALT};stroke-dasharray:none}
.theme-lab .prog b{font-family:var(--lf);font-weight:600}
`,
};
