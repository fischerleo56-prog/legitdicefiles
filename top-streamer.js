(function(){
  "use strict";

  const list = document.getElementById("topStreamerList");
  if(!list || !window.LEGIT_WORKER_URL) return;

  const liveStates = new Map();
  let busy = false;

  function makeCard(streamer){
    const id = String(streamer.id || "");
    const card = document.createElement("a");
    card.className = "stream-btn top-streamer-card";
    card.href = streamer.tiktokUrl;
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
    const handle = document.createElement("span");
    handle.className = "top-streamer-handle";
    handle.textContent = "@" + streamer.username;
    copy.append(name, handle);
    card.append(avatarWrap, copy);

    if(typeof streamer.live === "boolean"){
      liveStates.set(id, streamer.live);
    }
    if(liveStates.get(id) === true){
      card.classList.add("top-streamer-card-live");
    }
    return card;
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
      list.replaceChildren();
      if(!streamers.length){
        const empty = document.createElement("p");
        empty.className = "top-streamer-empty";
        empty.textContent = "Noch keine Top-Streamer eingetragen.";
        list.appendChild(empty);
        liveStates.clear();
        return;
      }

      const currentIds = new Set(streamers.map(function(item){ return String(item.id || ""); }));
      Array.from(liveStates.keys()).forEach(function(id){
        if(!currentIds.has(id)) liveStates.delete(id);
      });
      streamers.forEach(function(streamer){ list.appendChild(makeCard(streamer)); });
    }catch(error){
      console.warn("Top-Streamer konnten nicht geladen werden:", error);
      if(!list.children.length){
        const empty = document.createElement("p");
        empty.className = "top-streamer-empty";
        empty.textContent = "Top-Streamer sind gerade nicht erreichbar.";
        list.appendChild(empty);
      }
    }finally{
      busy = false;
    }
  }

  load();
  window.setInterval(load, 30000);
  document.addEventListener("visibilitychange", function(){
    if(!document.hidden) load();
  });
})();
