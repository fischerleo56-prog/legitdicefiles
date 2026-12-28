(function(){
  "use strict";

  const lists = Array.from(document.querySelectorAll(".top-streamer-list"));
  const boxes = Array.from(document.querySelectorAll(".top-streamer-sidebox"));
  if(!lists.length || !boxes.length || !window.LEGIT_WORKER_URL) return;

  const liveStates = new Map();
  let busy = false;

  function streamerPosition(streamer, fallback){
    return ["left", "right", "both"].includes(streamer.position)
      ? streamer.position
      : fallback;
  }

  function applyPosition(position, streamers){
    const fallback = ["left", "right", "both"].includes(position) ? position : "left";
    const placements = streamers.map(function(streamer){
      return streamerPosition(streamer, fallback);
    });
    const showLeft = placements.length
      ? placements.some(function(item){ return item === "left" || item === "both"; })
      : fallback === "left" || fallback === "both";
    const showRight = placements.length
      ? placements.some(function(item){ return item === "right" || item === "both"; })
      : fallback === "right" || fallback === "both";
    boxes.forEach(function(box, index){ box.hidden = index === 0 ? !showLeft : !showRight; });
  }

  function makeCard(streamer){
    const id = String(streamer.id || "");
    const card = document.createElement("a");
    card.className = "stream-btn top-streamer-card";
    const username = String(streamer.username || "").replace(/^@/, "");
    const profileUrl = "https://www.tiktok.com/@" + encodeURIComponent(username);
    const liveUrl = typeof streamer.tiktokUrl === "string" && streamer.tiktokUrl
      ? streamer.tiktokUrl
      : profileUrl + "/live";
    card.href = streamer.live === true ? liveUrl : profileUrl;
    card.target = "_blank";
    card.rel = "noopener noreferrer";
    card.setAttribute("aria-label", streamer.name + " auf TikTok öffnen");
    card.setAttribute("data-top-streamer-id", id);

    const avatarWrap = document.createElement("span");
    avatarWrap.className = "top-streamer-avatar-wrap";
    const avatar = document.createElement("img");
    avatar.className = "top-streamer-avatar";
    avatar.src = streamer.imageDataUrl || streamer.imageUrl;
    avatar.alt = "";
    avatar.loading = "lazy";
    avatar.referrerPolicy = "no-referrer";
    avatarWrap.appendChild(avatar);

    const badge = document.createElement("span");
    badge.className = "top-streamer-live-badge";
    badge.textContent = "LIVE";
    badge.setAttribute("aria-label", "Live");
    avatarWrap.appendChild(badge);

    const copy = document.createElement("span");
    copy.className = "top-streamer-copy";
    const name = document.createElement("span");
    name.className = "top-streamer-name";
    name.textContent = streamer.name;
    copy.appendChild(name);
    card.append(avatarWrap, copy);

    if(typeof streamer.live === "boolean") liveStates.set(id, streamer.live);
    if(liveStates.get(id) === true) card.classList.add("top-streamer-card-live");
    return card;
  }

  function renderStreamers(streamers, position){
    const fallback = ["left", "right", "both"].includes(position) ? position : "left";
    const currentIds = new Set(streamers.map(function(item){ return String(item.id || ""); }));
    Array.from(liveStates.keys()).forEach(function(id){
      if(!currentIds.has(id)) liveStates.delete(id);
    });

    lists.forEach(function(list, index){
      const side = index === 0 ? "left" : "right";
      const sideStreamers = streamers.filter(function(streamer){
        const selected = streamerPosition(streamer, fallback);
        return selected === "both" || selected === side;
      });
      list.replaceChildren();
      if(!sideStreamers.length){
        const empty = document.createElement("p");
        empty.className = "top-streamer-empty";
        empty.textContent = "Noch keine Top-Streamer eingetragen.";
        list.appendChild(empty);
        return;
      }
      sideStreamers.forEach(function(streamer){ list.appendChild(makeCard(streamer)); });
    });
  }

  async function load(){
    if(busy) return;
    busy = true;
    try{
      const response = await fetch(window.LEGIT_WORKER_URL + "/top-streamers", {
        method:"GET",
        cache:"no-store",
        credentials:"omit",
        signal:AbortSignal.timeout(12000)
      });
      const data = await response.json().catch(function(){ return {}; });
      if(!response.ok) throw new Error(data.error || "Server " + response.status);

      const streamers = Array.isArray(data.streamers) ? data.streamers : [];
      applyPosition(data.position, streamers);
      renderStreamers(streamers, data.position);
    }catch(error){
      console.warn("Top-Streamer konnten nicht geladen werden:", error);
      if(lists[0] && !lists[0].children.length){
        const empty = document.createElement("p");
        empty.className = "top-streamer-empty";
        empty.textContent = "Top-Streamer sind gerade nicht erreichbar.";
        lists.forEach(function(list){
          if(!list.children.length) list.appendChild(empty.cloneNode(true));
        });
      }
    }finally{
      busy = false;
    }
  }

  applyPosition("left", []);
  load();
  window.setInterval(load, 30000);
  document.addEventListener("visibilitychange", function(){
    if(!document.hidden) load();
  });
})();


// VIP-Room mittig über dem Würfelkasten
(async () => {
  const row = document.querySelector('.layout-row');
  if (!row || !window.LEGIT_WORKER_URL) return;
  let vip;
  try {
    const res = await fetch(window.LEGIT_WORKER_URL + '/vip', { cache: 'no-store' });
    if (!res.ok) return;
    vip = await res.json();
  } catch { return; }
  if (!vip || !vip.name) return;

  const style = document.createElement('style');
  style.textContent = `
    #vip-room{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(100% + 10px);width:max-content;max-width:100%;margin:0;display:flex;justify-content:center}
    #vip-room *{margin:0;line-height:1.2}
    .layout-row.has-vip{margin-top:36px}
    @media(max-width:1100px){.layout-row.has-vip > .wrapper{margin-top:68px}}
    .vip-card{display:flex;align-items:center;gap:10px;max-width:100%;color:#fff;
      font:400 21px 'Luckiest Guy',Impact,sans-serif;text-shadow:0 2px 4px #000}
    .vip-card img{width:46px;height:46px;flex:none;box-sizing:border-box;border-radius:50%;object-fit:cover;border:2px solid #fff}
    .vip-card span{min-width:0;overflow-wrap:anywhere}
    .vip-card b{font-weight:400;white-space:nowrap}`;
  document.head.append(style);

  const card = document.createElement('div');
  card.className = 'vip-card';
  if (vip.image && /^data:image\//.test(vip.image)) {
    const img = document.createElement('img');
    img.src = vip.image;
    img.alt = '';
    card.append(img);
  }
  const name = document.createElement('span');
  name.textContent = vip.name + '’s';
  const label = document.createElement('b');
  label.textContent = 'VIP Room';
  card.append(name, label);
  const slot = document.createElement('div');
  slot.id = 'vip-room';
  slot.append(card);
  row.querySelector('.wrapper').append(slot);
  row.classList.add('has-vip');
})();
