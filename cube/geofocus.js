/* geofocus.js - pick one state, a region or any group of states in a FIELDCOUNT 3D county map.
   Usage: const gf = GeoFocus.mount(containerEl, {onChange(sel){...}});  gf.selected -> Set of state FIPS ('31',...)
   gf.has(fips5) -> true when the county is in the selection (or nothing is selected).
   Selection is kept in the URL hash (#states=NE,KS) so a view can be bookmarked and shared. */
(function () {
  const ST = {"01":"AL","02":"AK","04":"AZ","05":"AR","06":"CA","08":"CO","09":"CT","10":"DE","11":"DC","12":"FL","13":"GA","15":"HI","16":"ID","17":"IL","18":"IN","19":"IA","20":"KS","21":"KY","22":"LA","23":"ME","24":"MD","25":"MA","26":"MI","27":"MN","28":"MS","29":"MO","30":"MT","31":"NE","32":"NV","33":"NH","34":"NJ","35":"NM","36":"NY","37":"NC","38":"ND","39":"OH","40":"OK","41":"OR","42":"PA","44":"RI","45":"SC","46":"SD","47":"TN","48":"TX","49":"UT","50":"VT","51":"VA","53":"WA","54":"WV","55":"WI","56":"WY"};
  const AB = Object.fromEntries(Object.entries(ST).map(([f, a]) => [a, f]));
  const NAME = {AL:"Alabama",AK:"Alaska",AZ:"Arizona",AR:"Arkansas",CA:"California",CO:"Colorado",CT:"Connecticut",DE:"Delaware",DC:"District of Columbia",FL:"Florida",GA:"Georgia",HI:"Hawaii",ID:"Idaho",IL:"Illinois",IN:"Indiana",IA:"Iowa",KS:"Kansas",KY:"Kentucky",LA:"Louisiana",ME:"Maine",MD:"Maryland",MA:"Massachusetts",MI:"Michigan",MN:"Minnesota",MS:"Mississippi",MO:"Missouri",MT:"Montana",NE:"Nebraska",NV:"Nevada",NH:"New Hampshire",NJ:"New Jersey",NM:"New Mexico",NY:"New York",NC:"North Carolina",ND:"North Dakota",OH:"Ohio",OK:"Oklahoma",OR:"Oregon",PA:"Pennsylvania",RI:"Rhode Island",SC:"South Carolina",SD:"South Dakota",TN:"Tennessee",TX:"Texas",UT:"Utah",VT:"Vermont",VA:"Virginia",WA:"Washington",WV:"West Virginia",WI:"Wisconsin",WY:"Wyoming"};
  // USDA ERS farm production regions, plus a few common groupings
  const REGIONS = {
    "Corn Belt": "IL IN IA MO OH", "Northern Plains": "KS NE ND SD", "Southern Plains": "OK TX",
    "Lake States": "MI MN WI", "Delta States": "AR LA MS", "Appalachian": "KY NC TN VA WV",
    "Southeast": "AL FL GA SC", "Northeast": "CT DE ME MD MA NH NJ NY PA RI VT",
    "Mountain": "AZ CO ID MT NV NM UT WY", "Pacific": "CA OR WA AK HI",
    "Great Plains": "ND SD NE KS OK TX MT WY CO NM", "Mississippi Delta + Mid-South": "AR LA MS TN MO",
  };
  function parse(txt) { return (txt || "").toUpperCase().split(/[^A-Z]+/).map(a => AB[a]).filter(Boolean); }
  function mount(el, opts = {}) {
    const sel = new Set();
    const css = `
      .gf{display:grid;gap:8px;font-size:14px}
      .gf-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
      .gf select,.gf input,.gf button{font:inherit;font-size:15px;color:var(--ink);background:var(--panel);border:1px solid var(--rule);border-radius:6px;min-height:40px;padding:0 10px}
      .gf input{width:13ch}
      .gf .chips{display:flex;flex-wrap:wrap;gap:4px}
      .gf .chips button{min-height:30px;padding:0 7px;font-size:13px;font-variant-numeric:tabular-nums;cursor:pointer}
      .gf .chips button[aria-pressed=true]{background:var(--ink);color:var(--bg);border-color:var(--ink)}
      .gf summary{cursor:pointer;color:var(--mute);min-height:30px;line-height:30px}
      .gf .now{color:var(--mute)} .gf .now b{color:var(--ink)}
      .gf label.ck{display:flex;gap:6px;align-items:center;color:var(--mute);min-height:40px}
      .gf label.ck input{min-height:0;width:18px;height:18px;padding:0;accent-color:var(--acc)}`;
    const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    el.classList.add("gf");
    el.innerHTML = `
      <div class="gf-row">
        <label style="display:grid;gap:2px;color:var(--mute);font-size:13px">Area
          <select data-k="area" aria-label="Area"><option value="">All states</option>
            <optgroup label="Regions">${Object.keys(REGIONS).map(r => `<option value="R:${r}">${r}</option>`).join("")}</optgroup>
            <optgroup label="One state">${Object.keys(NAME).sort((a, b) => NAME[a].localeCompare(NAME[b])).map(a => `<option value="S:${a}">${NAME[a]}</option>`).join("")}</optgroup>
          </select></label>
        <label style="display:grid;gap:2px;color:var(--mute);font-size:13px">Type states
          <input data-k="type" placeholder="NE KS IA" aria-label="Type state abbreviations"></label>
        <button data-k="clear">All states</button>
        ${opts.counties ? `<label style="display:grid;gap:2px;color:var(--mute);font-size:13px">Find a county
          <input data-k="cty" list="gf-cty" placeholder="Lancaster, NE" style="width:20ch" aria-label="Find a county"><datalist id="gf-cty"></datalist></label>` : ""}
        ${opts.simple ? "" : `<label class="ck"><input type="checkbox" data-k="ghost" checked> Show rest of U.S.</label>
        <label class="ck"><input type="checkbox" data-k="rescale" checked> Rescale colours to selection</label>`}
        <span class="now" data-k="now"></span>
      </div>
      <details><summary>Pick states one by one</summary><div class="chips">${Object.keys(NAME).sort().map(a => `<button data-a="${a}" aria-pressed="false" title="${NAME[a]}">${a}</button>`).join("")}</div></details>`;
    const q = k => el.querySelector(`[data-k="${k}"]`);
    const api = {
      selected: sel, ghost: true, rescale: true,
      has(fips) { return sel.size === 0 || sel.has(String(fips).slice(0, 2)); },
      abbrs() { return [...sel].map(f => ST[f]).filter(Boolean).sort(); },
      label() { const a = api.abbrs(); if (!a.length) return "All states";
        const r = Object.entries(REGIONS).find(([, v]) => v.split(" ").sort().join() === a.join());
        return r ? r[0] : a.length === 1 ? NAME[a[0]] : a.join(", "); },
      set(list, fire = true) { sel.clear(); for (const f of list) sel.add(f); sync(); if (fire) changed(); },
    };
    function sync() {
      for (const b of el.querySelectorAll(".chips button")) b.setAttribute("aria-pressed", sel.has(AB[b.dataset.a]));
      q("now").innerHTML = sel.size ? `Showing <b>${api.label()}</b>` : "";
      const a = api.abbrs(); const r = Object.entries(REGIONS).find(([, v]) => v.split(" ").sort().join() === a.join());
      q("area").value = !a.length ? "" : r ? "R:" + r[0] : a.length === 1 ? "S:" + a[0] : "";
      const h = new URLSearchParams(location.hash.slice(1)); if (a.length) h.set("states", a.join(",")); else h.delete("states");
      history.replaceState(null, "", h.toString() ? "#" + h.toString() : location.pathname + location.search);
    }
    function changed() { opts.onChange && opts.onChange(api); }
    q("area").onchange = e => { const v = e.target.value;
      api.set(!v ? [] : v.startsWith("R:") ? parse(REGIONS[v.slice(2)]) : parse(v.slice(2))); };
    q("type").onkeydown = e => { if (e.key === "Enter") { const l = parse(e.target.value); if (l.length) api.set(l); } };
    q("type").onchange = e => { const l = parse(e.target.value); if (l.length) api.set(l); };
    q("clear").onclick = () => { q("type").value = ""; api.set([]); };
    if (q("ghost")) q("ghost").onchange = e => { api.ghost = e.target.checked; changed(); };
    if (q("rescale")) q("rescale").onchange = e => { api.rescale = e.target.checked; changed(); };
    if (opts.counties) {
      const byName = {};
      el.querySelector("#gf-cty").innerHTML = Object.entries(opts.counties).sort((a, b) => a[1].localeCompare(b[1]))
        .map(([f, n]) => { byName[n.toLowerCase()] = f; return `<option value="${n}">`; }).join("");
      const go = e => { const f = byName[e.target.value.trim().toLowerCase()]; if (!f) return;
        if (!api.has(f) || sel.size === 0) { sel.clear(); sel.add(f.slice(0, 2)); sync(); changed(); }
        opts.onCounty && opts.onCounty(f); };
      q("cty").onchange = go; q("cty").onkeydown = e => { if (e.key === "Enter") go(e); };
    }
    el.querySelector(".chips").onclick = e => { const b = e.target.closest("button"); if (!b) return;
      const f = AB[b.dataset.a]; if (sel.has(f)) sel.delete(f); else sel.add(f); sync(); changed(); };
    const init = new URLSearchParams(location.hash.slice(1)).get("states"); if (init) { for (const f of parse(init)) sel.add(f); }
    sync();
    return api;
  }
  // camera fit for deck.gl OrbitView over CARTESIAN county shapes
  function fit(feats, has, w, h) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, n = 0;
    for (const f of feats) { if (!has(f.id)) continue; n++;
      const rings = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
      for (const poly of rings) for (const [x, y] of poly[0]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
    if (!n) return null;
    const dx = Math.max(x1 - x0, 20), dy = Math.max(y1 - y0, 20);
    return { target: [(x0 + x1) / 2, (y0 + y1) / 2 - dy * 0.08, 0], zoom: Math.log2(Math.min(w / dx, h / dy) * 0.62), span: Math.max(dx, dy) };
  }
  window.GeoFocus = { mount, fit, ST, AB, NAME, REGIONS };
})();
