const { Plugin, Modal, App } = require('obsidian');

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const DNAMES = ["Su","Mo","Tu","We","Th","Fr","Sa"];
function pad(n) { return String(n).padStart(2,'0'); }

class DateTimePickerModal extends Modal {
  constructor(app, editor) {
    super(app);
    this.editor = editor;
  }

  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.style.cssText = 'padding:0;overflow:hidden;';

    const now = new Date();
    let vY = now.getFullYear(), vM = now.getMonth();
    let selD = now.getDate(), selMo = now.getMonth(), selY = now.getFullYear();
    let selH = 12, selMin = 0, ampm = 'AM';

    contentEl.innerHTML = `
<style>
.dtp-wrap { font-family: var(--font-interface); }
.dtp-tabs { display:flex; border-bottom:1px solid var(--background-modifier-border); }
.dtp-tab { flex:1; padding:10px; font-size:13px; background:none; border:none; color:var(--text-muted); cursor:pointer; border-bottom:2px solid transparent; margin-bottom:-1px; font-family:var(--font-interface); }
.dtp-tab.active { color:var(--text-normal); border-bottom-color:var(--text-normal); }
.dtp-inner { padding:16px; }
.dtp-panel { display:none; }
.dtp-panel.active { display:block; }
.dtp-cal-nav { display:flex; align-items:center; justify-content:space-between; margin-bottom:12px; }
.dtp-nav-btn { background:var(--background-secondary); border:1px solid var(--background-modifier-border); color:var(--text-muted); border-radius:6px; width:28px; height:28px; cursor:pointer; font-size:14px; display:flex; align-items:center; justify-content:center; }
.dtp-nav-btn:hover { background:var(--background-modifier-hover); color:var(--text-normal); }
.dtp-month-label { font-size:13px; font-weight:500; color:var(--text-normal); }
.dtp-cal-grid { display:grid; grid-template-columns:repeat(7,1fr); gap:2px; }
.dtp-day-head { text-align:center; font-size:11px; color:var(--text-faint); padding:4px 0; }
.dtp-day-cell { text-align:center; padding:6px 0; border-radius:6px; font-size:12px; cursor:pointer; color:var(--text-muted); }
.dtp-day-cell:hover { background:var(--background-modifier-hover); color:var(--text-normal); }
.dtp-day-cell.faded { color:var(--background-modifier-border); pointer-events:none; }
.dtp-day-cell.today { outline:1px solid var(--text-muted); color:var(--text-normal); }
.dtp-day-cell.selected { background:var(--interactive-accent); color:var(--text-on-accent); outline:none; }
.dtp-picker-row { display:flex; align-items:center; justify-content:center; }
.dtp-drum { width:80px; height:180px; overflow:hidden; position:relative; cursor:grab; user-select:none; }
.dtp-drum:active { cursor:grabbing; }
.dtp-drum-track { display:flex; flex-direction:column; }
.dtp-drum-item { height:60px; display:flex; align-items:center; justify-content:center; font-size:28px; color:var(--background-modifier-border); flex-shrink:0; }
.dtp-drum-item.active { color:var(--text-normal); font-size:34px; font-weight:300; }
.dtp-drum-item.near { color:var(--text-muted); font-size:22px; }
.dtp-sel-line { position:absolute; left:8%; right:8%; height:1px; background:var(--background-modifier-border); pointer-events:none; }
.dtp-sel-line.top { top:60px; }
.dtp-sel-line.bot { top:120px; }
.dtp-drum-sep { font-size:22px; color:var(--text-muted); padding:0 2px; align-self:center; }
.dtp-unit-lbl { font-size:11px; color:var(--text-faint); align-self:flex-end; padding-bottom:18px; margin-left:2px; width:14px; }
.dtp-ampm-col { display:flex; flex-direction:column; gap:6px; margin-left:12px; align-self:center; }
.dtp-ampm-btn { padding:7px 10px; border-radius:6px; border:1px solid var(--background-modifier-border); background:transparent; color:var(--text-muted); font-size:12px; cursor:pointer; font-family:var(--font-interface); }
.dtp-ampm-btn.active { background:var(--interactive-accent); color:var(--text-on-accent); border-color:var(--interactive-accent); }
.dtp-insert-btn { width:100%; margin-top:14px; padding:10px; border-radius:6px; border:1px solid var(--background-modifier-border); background:var(--background-secondary); color:var(--text-normal); font-size:13px; font-family:var(--font-interface); cursor:pointer; }
.dtp-insert-btn:hover { background:var(--background-modifier-hover); }
.dtp-toast { text-align:center; font-size:11px; color:var(--text-accent); margin-top:8px; min-height:16px; transition:opacity 0.3s; }
</style>
<div class="dtp-wrap">
  <div class="dtp-tabs">
    <button class="dtp-tab active" id="dtp-tab-date">date</button>
    <button class="dtp-tab" id="dtp-tab-time">time</button>
  </div>
  <div class="dtp-inner">
    <div class="dtp-panel active" id="dtp-panel-date">
      <div class="dtp-cal-nav">
        <button class="dtp-nav-btn" id="dtp-prev">‹</button>
        <span class="dtp-month-label" id="dtp-month-label"></span>
        <button class="dtp-nav-btn" id="dtp-next">›</button>
      </div>
      <div class="dtp-cal-grid" id="dtp-cal-grid"></div>
      <button class="dtp-insert-btn" id="dtp-insert-date">insert</button>
      <div class="dtp-toast" id="dtp-toast-date"></div>
    </div>
    <div class="dtp-panel" id="dtp-panel-time">
      <div class="dtp-picker-row">
        <div class="dtp-drum" id="dtp-drum-h">
          <div class="dtp-sel-line top"></div><div class="dtp-sel-line bot"></div>
          <div class="dtp-drum-track" id="dtp-track-h"></div>
        </div>
        <span class="dtp-unit-lbl">h</span>
        <div class="dtp-drum-sep">:</div>
        <div class="dtp-drum" id="dtp-drum-m">
          <div class="dtp-sel-line top"></div><div class="dtp-sel-line bot"></div>
          <div class="dtp-drum-track" id="dtp-track-m"></div>
        </div>
        <span class="dtp-unit-lbl">m</span>
        <div class="dtp-ampm-col">
          <button class="dtp-ampm-btn active" id="dtp-am">AM</button>
          <button class="dtp-ampm-btn" id="dtp-pm">PM</button>
        </div>
      </div>
      <button class="dtp-insert-btn" id="dtp-insert-time">insert</button>
      <div class="dtp-toast" id="dtp-toast-time"></div>
    </div>
  </div>
</div>`;

    const showTab = (tab) => {
      ['date','time'].forEach(t => {
        document.getElementById('dtp-tab-'+t).classList.toggle('active', t===tab);
        document.getElementById('dtp-panel-'+t).classList.toggle('active', t===tab);
      });
    };
    contentEl.querySelector('#dtp-tab-date').onclick = () => showTab('date');
    contentEl.querySelector('#dtp-tab-time').onclick = () => showTab('time');

    const showToast = (id, text) => {
      const el = contentEl.querySelector('#'+id);
      el.textContent = 'inserted: ' + text;
      el.style.opacity = '1';
      setTimeout(() => { el.style.opacity = '0'; }, 2000);
    };

    const insert = (text) => {
      this.editor.replaceSelection(text);
      this.close();
    };

    const renderCal = () => {
      contentEl.querySelector('#dtp-month-label').textContent = MONTHS[vM] + ' ' + vY;
      const grid = contentEl.querySelector('#dtp-cal-grid');
      grid.innerHTML = '';
      DNAMES.forEach(d => { const el = document.createElement('div'); el.className='dtp-day-head'; el.textContent=d; grid.appendChild(el); });
      const first = new Date(vY,vM,1).getDay();
      const total = new Date(vY,vM+1,0).getDate();
      const prevTotal = new Date(vY,vM,0).getDate();
      for(let i=first-1;i>=0;i--){ const el=document.createElement('div'); el.className='dtp-day-cell faded'; el.textContent=prevTotal-i; grid.appendChild(el); }
      for(let d=1;d<=total;d++){
        const el=document.createElement('div'); el.className='dtp-day-cell'; el.textContent=d;
        if(d===selD&&vM===selMo&&vY===selY) el.classList.add('selected');
        else if(d===now.getDate()&&vM===now.getMonth()&&vY===now.getFullYear()) el.classList.add('today');
        el.onclick = () => { selD=d; selMo=vM; selY=vY; renderCal(); };
        grid.appendChild(el);
      }
      const used=first+total; const rem=used%7===0?0:7-(used%7);
      for(let d=1;d<=rem;d++){ const el=document.createElement('div'); el.className='dtp-day-cell faded'; el.textContent=d; grid.appendChild(el); }
    };

    contentEl.querySelector('#dtp-prev').onclick = () => { vM--; if(vM<0){vM=11;vY--;} renderCal(); };
    contentEl.querySelector('#dtp-next').onclick = () => { vM++; if(vM>11){vM=0;vY++;} renderCal(); };
    contentEl.querySelector('#dtp-insert-date').onclick = () => { insert(MONTHS[selMo]+' '+selD+', '+selY); };

    const makeDrum = (trackId, drumId, values, getVal, setVal) => {
      const track = contentEl.querySelector('#'+trackId);
      const drum = contentEl.querySelector('#'+drumId);
      const itemH = 60;
      const render = () => {
        track.innerHTML = '';
        const val=getVal(), idx=values.indexOf(val);
        const ext=[...values,...values,...values], off=values.length;
        ext.forEach((v,i) => {
          const el=document.createElement('div'); el.className='dtp-drum-item'; el.textContent=pad(v);
          const dist=Math.abs(i-(idx+off));
          if(dist===0) el.classList.add('active'); else if(dist===1) el.classList.add('near');
          track.appendChild(el);
        });
        track.style.transition='none';
        track.style.transform=`translateY(${60-(idx+off)*itemH}px)`;
      };
      const snapTo = v => { setVal(v); render(); };
      let startY, startVal, dragging=false, velocity=0, lastY, lastTime;
      drum.addEventListener('mousedown', e => { dragging=true; startY=e.clientY; lastY=e.clientY; lastTime=Date.now(); startVal=getVal(); velocity=0; e.preventDefault(); });
      drum.addEventListener('touchstart', e => { dragging=true; startY=e.touches[0].clientY; lastY=startY; lastTime=Date.now(); startVal=getVal(); velocity=0; }, {passive:true});
      const onMove = y => { if(!dragging) return; const dy=y-lastY,dt=Date.now()-lastTime||1; velocity=dy/dt; lastY=y; lastTime=Date.now(); const steps=Math.round((startY-y)/itemH); const si=values.indexOf(startVal); const ni=((si+steps)%values.length+values.length)%values.length; if(values[ni]!==getVal()){ setVal(values[ni]); render(); } };
      document.addEventListener('mousemove', e => { if(dragging) onMove(e.clientY); });
      document.addEventListener('touchmove', e => { if(dragging) onMove(e.touches[0].clientY); }, {passive:true});
      const onEnd = () => { if(!dragging) return; dragging=false; const ci=values.indexOf(getVal()); if(Math.abs(velocity)>0.5){ const ex=Math.round(velocity*-8); const ni=((ci+ex)%values.length+values.length)%values.length; snapTo(values[ni]); } else snapTo(getVal()); };
      document.addEventListener('mouseup', onEnd);
      document.addEventListener('touchend', onEnd);
      drum.addEventListener('wheel', e => { e.preventDefault(); const idx=values.indexOf(getVal()); const dir=e.deltaY>0?1:-1; snapTo(values[((idx+dir)%values.length+values.length)%values.length]); }, {passive:false});
      render();
    };

    makeDrum('dtp-track-h','dtp-drum-h',[12,1,2,3,4,5,6,7,8,9,10,11],()=>selH,v=>{ selH=v; });
    makeDrum('dtp-track-m','dtp-drum-m',Array.from({length:60},(_,i)=>i),()=>selMin,v=>{ selMin=v; });

    contentEl.querySelector('#dtp-am').onclick = () => { ampm='AM'; contentEl.querySelector('#dtp-am').classList.add('active'); contentEl.querySelector('#dtp-pm').classList.remove('active'); };
    contentEl.querySelector('#dtp-pm').onclick = () => { ampm='PM'; contentEl.querySelector('#dtp-pm').classList.add('active'); contentEl.querySelector('#dtp-am').classList.remove('active'); };
    contentEl.querySelector('#dtp-insert-time').onclick = () => { const s=pad(selH)+':'+pad(selMin)+' '+ampm; insert(s); };

    renderCal();
  }

  onClose() {
    this.contentEl.empty();
  }
}

module.exports = class DateTimePickerPlugin extends Plugin {
  async onload() {
    this.addRibbonIcon('calendar', 'Insert date / time', () => {
      const view = this.app.workspace.getActiveViewOfType(require('obsidian').MarkdownView);
      if (view) new DateTimePickerModal(this.app, view.editor).open();
    });

    this.addCommand({
      id: 'open-datetime-picker',
      name: 'Open date / time picker',
      editorCallback: (editor) => {
        new DateTimePickerModal(this.app, editor).open();
      }
    });
  }
};
