// Chalk: a coach's chalkboard. Marker headlines, handwritten body, chalk-yellow accents,
// a wooden frame on the session cards.

export default {
  id: 'chalk',
  label: 'Chalkboard',
  mood: 'Coach\'s chalkboard: marker headlines, handwriting, wooden frame, chalk yellow.',
  fonts: ['Permanent+Marker', 'Patrick+Hand'],
  css: `
.theme-chalk{--bg:#1f2e28;--ink:#f3f1e4;--acc:#f4d35e;--acc-ink:#1f2e28;--mute:#b9c2b4;--rule:rgba(243,241,228,.55);--hair:rgba(243,241,228,.28);
  --hf:"Permanent Marker","Marker Felt","Comic Sans MS",cursive,"Noto Sans Arabic";--bf:"Patrick Hand","Segoe Print","Bradley Hand",cursive,"Noto Sans Arabic","Noto Sans JP";
  --hw:400;--hs:normal;--ht:none;--hls:.01em;--sheet:#fdfdf9;--sheet-ink:#1f2e28;--sheet-rule:#1f2e28;--sheet-mute:#5a665e;--sheet-hair:#c9cfc3;--sheet-acc-text:#b3541e}
.theme-chalk.k-card{border:calc(var(--k)*3.2mm) solid #8b6a44;box-shadow:inset 0 0 0 .5mm #5e4528,inset 0 0 calc(var(--k)*14mm) rgba(0,0,0,.35);
  background-image:radial-gradient(ellipse at 30% 20%,rgba(255,255,255,.07),transparent 55%),radial-gradient(ellipse at 80% 80%,rgba(255,255,255,.05),transparent 50%)}
.theme-chalk.k-card .p-title{color:#f4d35e;font-size:3.9em;transform:rotate(-1.5deg);transform-origin:left bottom}
.theme-chalk .p-kicker{font-family:var(--bf);font-size:1.05em;text-transform:none;letter-spacing:.03em;font-weight:400}
.theme-chalk .p-tag{background:none;color:#f3f1e4;font-size:1.5em;padding:.1em .1em;border-bottom:.6mm dashed #f4d35e;transform:rotate(-1deg)}
.theme-chalk .p-meta{font-size:1em}
.theme-chalk .p-title{text-shadow:.15mm .15mm 0 rgba(0,0,0,.12)}
.theme-chalk.k-plan .p-head,.theme-chalk.k-log .p-head,.theme-chalk.k-chart .p-head{padding-bottom:.6em;border-bottom:.8mm solid #1f2e28}
.theme-chalk .day-h{border-bottom:.5mm dashed var(--rule)}
.theme-chalk .day-h b{background:#1f2e28;color:#f4d35e;border-radius:50%;width:1.7em;height:1.7em;display:inline-flex;align-items:center;justify-content:center;font-size:.8em;padding:0}
.theme-chalk table.ex{font-size:1em}
.theme-chalk table.ex td{border-bottom:.25mm dashed var(--hair)}
.theme-chalk .lifts{font-size:1.05em}
.theme-chalk .lifts li{border-bottom:.35mm dashed var(--hair)}
.theme-chalk .lifts .nm{font-weight:400;font-size:1.3em}
.theme-chalk .lifts .sc{color:#f4d35e;font-size:1.3em}
.theme-chalk .lifts .sc span{color:#f3f1e4}
.theme-chalk .log thead th{background:#1f2e28;color:#f4d35e;text-transform:none;font-weight:400;font-size:1.05em}
.theme-chalk .p-foot{border-top:.5mm dashed var(--rule);font-size:.85em}
.theme-chalk .prog b{text-transform:none;letter-spacing:0;font-weight:400;font-size:1.1em}
.theme-chalk .pc .pl{stroke-dasharray:1 2.2;stroke-linecap:round;stroke-width:1.4}
`,
};
