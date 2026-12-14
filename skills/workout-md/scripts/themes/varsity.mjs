// Varsity: a school athletics notice. Navy and gold, slab-serif capitals,
// a double rule, the feel of a team sheet on a locker-room door.

const NAVY = '#12213f';
const GOLD = '#f2b705';

export default {
  id: 'varsity',
  label: 'Varsity',
  mood: 'Team sheet: navy and gold, slab capitals, double rules.',
  fonts: ['Alfa+Slab+One', 'Barlow+Semi+Condensed:wght@400;500;600;700'],
  css: `
.theme-varsity{--bg:${NAVY};--ink:#f7f4ea;--acc:${GOLD};--acc-ink:${NAVY};--mute:#b4bdd2;--rule:${GOLD};--hair:rgba(247,244,234,.2);
  --hf:"Alfa Slab One","Rockwell","Roboto Slab",Georgia,serif,"Noto Sans Arabic";--bf:"Barlow Semi Condensed","Arial Narrow",system-ui,"Noto Sans Arabic","Noto Sans JP",sans-serif;
  --hw:400;--hs:normal;--ht:uppercase;--nt:uppercase;--hls:.01em;--sheet:#ffffff;--sheet-ink:${NAVY};--sheet-rule:${NAVY};--sheet-mute:#4d5878;--sheet-hair:#c8cddb;--sheet-acc-text:#b07d00}
.theme-varsity.k-card{border:calc(var(--k)*2.2mm) double ${GOLD};padding:calc(var(--k)*8mm)}
.theme-varsity .p-title{font-size:2.2em;line-height:1.04}
.theme-varsity.k-card .p-title{font-size:3.6em;color:${GOLD};line-height:.98}
.theme-varsity .p-kicker{color:${GOLD};font-weight:700;letter-spacing:.22em}
.theme-varsity .p-tag{background:${GOLD};color:${NAVY};border-radius:0;font-size:1.25em;padding:.4em .9em .3em;clip-path:polygon(0 0,100% 0,calc(100% - .5em) 50%,100% 100%,0 100%)}
.theme-varsity .p-head .p-meta{color:#b4bdd2}
.theme-varsity .p-meta{font-weight:600;letter-spacing:.1em;text-transform:uppercase;font-size:.78em}
.theme-varsity.k-plan .p-head,.theme-varsity.k-log .p-head,.theme-varsity.k-chart .p-head{background:${NAVY};color:#f7f4ea;margin:calc(var(--k)*-9mm) calc(var(--k)*-9mm) 0;padding:calc(var(--k)*8mm) calc(var(--k)*9mm) calc(var(--k)*5mm);border-bottom:calc(var(--k)*1mm) solid ${GOLD};box-shadow:0 calc(var(--k)*1.8mm) 0 -0mm ${NAVY}}
.theme-varsity.k-plan .p-body,.theme-varsity.k-log .p-body,.theme-varsity.k-chart .p-body{margin-top:calc(var(--k)*6mm)}
.theme-varsity .day-h{border-bottom:.3mm solid ${NAVY};box-shadow:0 .7mm 0 -0mm #fff,0 1mm 0 0 ${NAVY}}
.theme-varsity .day-h b{color:#b07d00}
.theme-varsity table.ex{font-size:.96em}
.theme-varsity .lifts .nm{font-weight:700;letter-spacing:.03em}
.theme-varsity .lifts .sc{color:${GOLD}}
.theme-varsity .lifts .sc span{color:#f7f4ea}
.theme-varsity .lifts li{border-bottom:.3mm solid rgba(242,183,5,.35)}
.theme-varsity .log thead th{background:${NAVY};color:${GOLD};font-weight:400}
.theme-varsity .p-foot{font-weight:600;letter-spacing:.1em;text-transform:uppercase}
.theme-varsity .prog b{font-weight:400;color:#b07d00}
`,
};
