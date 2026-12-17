const fs = require('fs'), path = require('path');
const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1920px;overflow:hidden;background:#000;font-family:'DejaVu Sans','Inter',Arial,sans-serif}
#stage{position:absolute;left:0;top:0;width:1080px;height:1920px;overflow:hidden}
#cam{position:absolute;left:0;top:0;width:1080px;height:1920px;transform-origin:540px 1000px}
.bg{position:absolute;left:0;top:0;width:1080px;height:1920px;display:none}
.ch{position:absolute;left:0;top:0;width:460px;height:730px;transform-origin:230px 700px;overflow:visible}
#phone{position:absolute;left:0;top:0;width:560px;height:1120px;border-radius:84px;background:#0b0b12;padding:16px;box-shadow:0 60px 120px rgba(0,0,0,.55),0 0 0 3px #2b2b3a inset;display:none}
#phone .scr{position:relative;width:100%;height:100%;border-radius:68px;overflow:hidden;background:#fff}
#phone .scr img{position:absolute;left:0;top:0;width:100%}
#phone .notch{position:absolute;top:26px;left:50%;width:140px;height:34px;margin-left:-70px;border-radius:20px;background:#000;z-index:3}
#pover{position:absolute;left:0;top:0;width:100%;height:100%;z-index:2}
.hl{position:absolute;border:6px solid #fde047;border-radius:18px;box-shadow:0 0 30px #fde047aa;opacity:0}
.tag{position:absolute;padding:18px 30px;border-radius:26px;background:#fff;color:#134e4a;font-weight:800;font-size:38px;box-shadow:0 20px 50px rgba(0,0,0,.35);white-space:nowrap;opacity:0;display:none}
.bubble{position:absolute;padding:20px 28px;border-radius:30px;background:#e2e8f0;color:#0f172a;font-weight:700;font-size:34px;box-shadow:0 12px 30px rgba(0,0,0,.35);white-space:nowrap;opacity:0;display:none}
.speech{position:absolute;width:480px;padding:26px 30px;border-radius:36px;background:#fff;color:#0f172a;font-weight:800;font-size:40px;line-height:1.2;box-shadow:0 20px 50px rgba(0,0,0,.4);opacity:0;display:none}
#fx{position:absolute;left:0;top:0;width:1080px;height:1920px;pointer-events:none}
#grade{position:absolute;left:0;top:0;width:1080px;height:1920px;pointer-events:none;background:linear-gradient(180deg,rgba(20,184,166,.10),rgba(249,115,22,.08));mix-blend-mode:overlay}
#vig{position:absolute;left:0;top:0;width:1080px;height:1920px;pointer-events:none;background:radial-gradient(ellipse at 50% 48%,rgba(0,0,0,0) 55%,rgba(0,0,0,.55) 100%)}
#cap{position:absolute;left:50px;width:980px;top:1560px;text-align:center;opacity:0}
#cap span{display:inline-block;padding:16px 34px;border-radius:30px;background:rgba(8,12,30,.55);color:#fff;font-weight:900;font-size:68px;line-height:1.12;letter-spacing:-1px;text-shadow:0 4px 0 rgba(0,0,0,.45)}
#title{position:absolute;left:0;width:1080px;text-align:center;opacity:0;color:#fff}
#fade{position:absolute;left:0;top:0;width:1080px;height:1920px;background:#000;opacity:0;pointer-events:none}
`;
module.exports = (dataJson) => {
  const client = fs.readFileSync(path.join(__dirname, 'client.js'), 'utf8');
  return `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>
<div id="stage"><div id="cam"><div id="bgs"></div><div id="props"></div><div id="chars"></div></div>
<canvas id="fx" width="1080" height="1920"></canvas><div id="grade"></div><div id="vig"></div>
<div id="title"></div><div id="cap"><span id="capt"></span></div><div id="fade"></div></div>
<script>window.DATA=${dataJson.replace(/</g, '\\u003c')};</script><script>${client}</script></body></html>`;
};
