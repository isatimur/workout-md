// Studio: a boutique fitness class poster. Wide geometric capitals,
// a hot pink session slab, big black blocks, plenty of air on the sheets.

const PINK = '#ff2e88';
const BLACK = '#111111';

export default {
  id: 'studio',
  label: 'Studio',
  mood: 'Boutique class poster: wide capitals, hot pink slab, black blocks.',
  fonts: ['Unbounded:wght@400;600;800', 'DM+Sans:wght@400;500;700'],
  css: `
.theme-studio{--bg:${PINK};--ink:${BLACK};--acc:${BLACK};--acc-ink:${PINK};--acc-text:${BLACK};--mute:rgba(17,17,17,.72);--rule:${BLACK};--hair:rgba(17,17,17,.35);
  --hf:"Unbounded","Arial Black","Helvetica Neue",Arial,sans-serif,"Noto Sans Arabic";--bf:"DM Sans",system-ui,"Helvetica Neue",Arial,"Noto Sans Arabic","Noto Sans JP",sans-serif;
  --hw:800;--hs:normal;--ht:uppercase;--hls:-.02em;--sheet:#ffffff;--sheet-ink:${BLACK};--sheet-rule:${BLACK};--sheet-mute:#5b5b5b;--sheet-hair:#d6d6d6;--sheet-acc-text:#d4006b}
.theme-studio .p-title{font-size:1.85em;line-height:1.08}
.theme-studio.k-card .p-title{font-size:2.9em;line-height:1;margin-top:.3em}
.theme-studio .p-kicker{color:${BLACK};font-weight:700;letter-spacing:.2em;font-size:.7em}
.theme-studio .p-tag{background:${BLACK};color:${PINK};border-radius:999px;font-size:.95em;padding:.7em 1.4em .65em;font-weight:600;margin-top:1.2em}
.theme-studio .p-meta{color:${BLACK};font-weight:700}
.theme-studio.k-plan .p-head,.theme-studio.k-log .p-head,.theme-studio.k-chart .p-head{border-bottom:calc(var(--k)*2.4mm) solid ${PINK};padding-bottom:calc(var(--k)*4mm)}
.theme-studio.k-plan .p-kicker,.theme-studio.k-log .p-kicker,.theme-studio.k-chart .p-kicker{color:#d4006b}
.theme-studio .day-h{font-size:.98em;border-bottom:0;background:${BLACK};color:#fff;padding:.5em .8em;border-radius:.5em .5em 0 0}
.theme-studio .day-h b{color:${PINK}}
.theme-studio .day-h i{color:#cfcfcf}
.theme-studio table.ex td{padding:.42em .5em;border-bottom:.2mm solid #e2e2e2}
.theme-studio .lifts li{border-bottom:0;background:#fff;border-radius:.9em;padding:.7em .9em;margin-bottom:.45em}
.theme-studio .lifts{display:flex;flex-direction:column}
.theme-studio .lifts .n{background:${BLACK};color:${PINK};width:1.5em;height:1.5em;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:1.25em}
.theme-studio .lifts .nm{font-weight:700;text-transform:none;font-size:1.12em}
.theme-studio .lifts .sc{font-size:1.2em}
.theme-studio .lifts .sc span{color:#d4006b}
.theme-studio .log thead th{background:${BLACK};color:#fff;font-weight:600;font-size:.8em}
.theme-studio .log td.sb{border-radius:0}
.theme-studio .p-foot{font-weight:700;font-size:.7em;letter-spacing:.06em;text-transform:uppercase}
.theme-studio .prog b{font-weight:800;font-size:.8em}
.theme-studio .pc .dt{fill:${PINK}}
.theme-studio .pc .pl{stroke-dasharray:none;stroke-width:1.2}
`,
};
