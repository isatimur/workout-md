// Iron: the gym-floor look. Black session cards, slanted heavy condensed type,
// one lime signal colour. The sheets stay white so a printer does not drown in ink.

const LIME = '#c6ff00';
const BLACK = '#0b0b0b';

export default {
  id: 'iron',
  label: 'Iron',
  mood: 'Gym floor: black cards, slanted condensed capitals, lime highlight.',
  fonts: ['Barlow+Condensed:ital,wght@0,400;0,500;0,600;0,700;1,700;1,800;1,900'],
  css: `
.theme-iron{--bg:${BLACK};--ink:#f5f5f0;--acc:${LIME};--acc-ink:${BLACK};--mute:#a3a39a;--rule:#3b3b37;--hair:#2b2b28;
  --hf:"Barlow Condensed","Arial Narrow","Roboto Condensed",Impact,"Noto Sans Arabic","Noto Sans JP",sans-serif;--bf:"Barlow Condensed","Arial Narrow","Noto Sans Arabic","Noto Sans JP",sans-serif;
  --hw:900;--hs:italic;--ht:uppercase;--nt:uppercase;--hls:.004em;--sheet:#fff;--sheet-ink:${BLACK};--sheet-rule:${BLACK};--sheet-mute:#55554f;--sheet-hair:#c4c4ba;--sheet-acc-text:${BLACK};
  font-size-adjust:none}
.theme-iron.k-card{background-image:radial-gradient(ellipse at 85% 6%,rgba(255,255,255,.09),transparent 46%),radial-gradient(ellipse at 5% 100%,rgba(198,255,0,.07),transparent 40%)}
.theme-iron .p-kicker{color:${LIME};font-style:italic;font-weight:700;font-size:.95em;letter-spacing:.06em}
.theme-iron .p-kicker::after{content:"";display:block;width:3.2em;height:.22em;background:${LIME};margin-top:.45em;transform:skewX(-20deg)}
.theme-iron .p-title{letter-spacing:-.005em}
.theme-iron.k-card .p-title{color:${LIME};font-size:4.4em}
.theme-iron .p-tag{background:${LIME};color:${BLACK};transform:skewX(-9deg);padding:.28em .8em .2em;font-size:1.55em;margin-top:.5em}
.theme-iron .p-meta{color:#c9c9c0;font-weight:500;letter-spacing:.05em;text-transform:uppercase;font-size:.9em}
.theme-iron.k-plan .p-head,.theme-iron.k-log .p-head,.theme-iron.k-chart .p-head{background:${BLACK};color:#fff;margin:calc(var(--k)*-9mm) calc(var(--k)*-9mm) 0;padding:calc(var(--k)*8mm) calc(var(--k)*9mm) calc(var(--k)*5.5mm);border-bottom:calc(var(--k)*1.8mm) solid ${LIME}}
.theme-iron.k-plan .p-title,.theme-iron.k-log .p-title,.theme-iron.k-chart .p-title{color:#fff}
.theme-iron.k-plan .p-body,.theme-iron.k-log .p-body,.theme-iron.k-chart .p-body{margin-top:calc(var(--k)*5mm)}
.theme-iron .p-foot{font-weight:600;letter-spacing:.08em;text-transform:uppercase;font-size:.78em}
.theme-iron .day-h{border-bottom-width:.7mm}
.theme-iron .day-h b{background:${BLACK};color:${LIME};padding:.05em .35em;transform:skewX(-9deg)}
.theme-iron table.ex{font-size:.98em;font-weight:500}
.theme-iron .lifts li{padding:.7em 0}
.theme-iron .lifts .nm{font-weight:700;letter-spacing:.02em}
.theme-iron .lifts .sc{color:#fff}
.theme-iron .lifts .sc span{color:${LIME};font-style:normal}
.theme-iron table.log{font-size:.9em}
.theme-iron .log thead th{background:${BLACK};color:${LIME}}
.theme-iron .log th.lx{font-weight:700;text-transform:uppercase}
.theme-iron .prog b{background:${LIME};color:${BLACK};padding:.05em .5em;transform:skewX(-9deg);display:inline-block}
`,
};
