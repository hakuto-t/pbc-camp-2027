(() => {
  "use strict";

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const icon = (name) => `<svg class="i" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const motion = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  document.documentElement.classList.add("js");

  /* ---------- 宿の絞り込み ---------- */
  const areaButtons = $$("#filters [data-area]");
  const tagButtons = $$("#filters [data-tag]");
  const areas = $$("#stay .area").map((el) => ({
    el,
    cards: $$(".card", el).map((card) => ({ el: card, tags: card.dataset.tags.split(" ") }))
  }));
  const state = { area: "", tags: new Set() };

  const hits = (areaId, tags) => areas
    .filter(({ el }) => !areaId || el.id === areaId)
    .flatMap(({ cards }) => cards)
    .filter((card) => tags.every((tag) => card.tags.includes(tag))).length;

  function setCount(button, count) {
    button.querySelector("span").textContent = count;
    button.classList.toggle("none", count === 0);
  }

  function filter() {
    const tags = [...state.tags];
    for (const { el, cards } of areas) {
      let shown = 0;
      for (const card of cards) {
        const ok = (!state.area || el.id === state.area) && tags.every((tag) => card.tags.includes(tag));
        card.el.hidden = !ok;
        shown += ok ? 1 : 0;
      }
      el.hidden = shown === 0;
      el.querySelector("h3 small").textContent = shown + "施設";
    }
    for (const button of areaButtons) {
      button.setAttribute("aria-pressed", String(button.dataset.area === state.area));
      setCount(button, hits(button.dataset.area, tags));
    }
    for (const button of tagButtons) {
      button.setAttribute("aria-pressed", String(state.tags.has(button.dataset.tag)));
      setCount(button, hits(state.area, [...new Set([...tags, button.dataset.tag])]));
    }
    const total = hits(state.area, tags);
    $("#count").innerHTML = `<b>${total}</b>施設を表示中`;
    $("#empty").hidden = total !== 0;
    $("#reset").hidden = !state.area && tags.length === 0;
  }

  // 一覧の途中で条件を変えたときは、結果の先頭へ戻す
  function toListTop() {
    const row = $("#countrow");
    if (row.getBoundingClientRect().top < 0) row.scrollIntoView();
  }

  function center(button) {
    const box = button.parentElement;
    box.scrollTo({ left: button.offsetLeft - box.offsetLeft - (box.clientWidth - button.offsetWidth) / 2, behavior: motion });
  }

  for (const button of areaButtons) {
    button.addEventListener("click", () => {
      state.area = button.dataset.area;
      filter();
      center(button);
      toListTop();
    });
  }
  for (const button of tagButtons) {
    button.addEventListener("click", () => {
      const tag = button.dataset.tag;
      if (!state.tags.delete(tag)) state.tags.add(tag);
      filter();
      toListTop();
    });
  }
  $("#reset").addEventListener("click", () => {
    state.area = "";
    state.tags.clear();
    filter();
    center(areaButtons[0]);
    toListTop();
  });
  $("#filters").hidden = false;
  $("#countrow").hidden = false;
  filter();

  /* ---------- 行き・帰りの時刻表タブ ---------- */
  const timetables = $$(".citytabs").map((list) => ({
    list,
    tabs: $$("[role=tab]", list)
  }));

  function setCity(tabs, city) {
    for (const tab of tabs) {
      const on = tab.dataset.city === city;
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
      document.getElementById(tab.getAttribute("aria-controls")).hidden = !on;
      if (on) center(tab);
    }
  }

  for (const { list, tabs } of timetables) {
    for (const tab of tabs) {
      const panel = document.getElementById(tab.getAttribute("aria-controls"));
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", tab.id);
    }
    list.addEventListener("click", (event) => {
      const tab = event.target.closest("[role=tab]");
      if (tab) setCity(tabs, tab.dataset.city);
    });
    list.addEventListener("keydown", (event) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (!step) return;
      event.preventDefault();
      const next = tabs[(tabs.indexOf(document.activeElement) + step + tabs.length) % tabs.length];
      setCity(tabs, next.dataset.city);
      next.focus({ preventScroll: true });
    });
    list.hidden = false;
    setCity(tabs, "tokyo");
  }

  /* ---------- 自分に合う動き方 ---------- */
  const places = {
    monzen: ["身延山・門前町", "門前町の宿", "大学まで徒歩約12〜19分"],
    shimobe: ["下部温泉", "下部温泉の宿", "大学まで車で約15〜25分"],
    fuji: ["JR富士・新富士駅", "富士・新富士の宿", "翌朝はJR富士6:49発の身延線へ"],
    kofu: ["甲府駅", "甲府駅の宿", "翌朝は甲府6:43発の身延線へ"],
    drive: ["富士宮・清水", "富士宮・清水の宿", "大学まで車で約50〜60分"]
  };
  const plans = {
    rail: {
      tokyo: ["monzen", "前日に新宿から直通バスで門前町へ。夕食付は7:45発が目安です。朝は宿から歩いて大学へ向かいます。", "帰りの直通バスは終了前に最終便が出るため使えません。身延駅から甲府か静岡へ。"],
      central: ["kofu", "甲府から身延線で身延駅へ。身延山行きバスの終点から坂を上ります。", "身延駅から甲府経由で、中央線の接続をご確認ください。"],
      east: ["fuji", "富士駅から早朝の身延線へ。当日朝の接続が難しければ前泊を。新富士からは予約タクシーが必要です。", "静岡から先の新幹線の接続にご注意ください。"],
      west: ["fuji", "前日にJR富士駅まで移動し、朝の身延線と路線バスで大学へ。", "静岡で新幹線に乗り換えます。新大阪から先の終電と後泊をご検討ください。"]
    },
    car: {
      tokyo: ["shimobe", "前泊して中部横断道の下部温泉早川IC方面から大学へ。", "首都圏までの所要時間と休憩場所を確認しましょう。"],
      central: ["shimobe", "当日移動なら双葉JCTから中部横断道へ。前泊なら下部温泉も選べます。", "中央道への合流と帰宅時間を確認しましょう。"],
      east: ["drive", "当日移動なら新清水JCTから中部横断道へ。前泊なら清水・富士宮も選べます。", "帰りの道路状況を確認してから出発しましょう。"],
      west: ["drive", "清水・富士宮で前泊し、朝は駐車と徒歩の時間を見込んで出発を。", "長距離の運転になります。休憩や後泊もご検討ください。"]
    }
  };
  const cityOf = { tokyo: "tokyo", central: "shinjuku", east: "shizuoka", west: "nagoya" };
  const choice = { way: "rail", from: "tokyo" };
  const result = $("#result");
  const go = $("#go");

  function showPlan() {
    for (const button of $$("#picker button")) {
      const on = button.dataset.way === choice.way || button.dataset.from === choice.from;
      button.setAttribute("aria-pressed", String(on));
    }
    const [id, morning, evening] = plans[choice.way][choice.from];
    const [name, label, access] = places[id];
    const car = choice.way === "car";
    result.innerHTML = `
      <div><h3>${icon("bed")}泊まるエリアの目安</h3><strong>${name}</strong><p>${access}</p></div>
      <div><h3>${icon("sun")}行きのポイント</h3><p>${morning}${car ? "駐車場は後日ご案内します。" : ""}</p><a href="${car ? "#car" : "#outbound"}">${car ? "車での行き方" : "行きの時刻"}を見る${icon("right")}</a></div>
      <div><h3>${icon("moon")}帰りのポイント</h3><p>${evening}</p>${car ? "" : `<a href="#return">帰りの時刻を見る${icon("right")}</a>`}</div>`;
    result.classList.remove("swap");
    void result.offsetWidth;
    result.classList.add("swap");
    go.firstChild.textContent = label + "を見る";
  }

  for (const button of $$("#picker button")) {
    button.addEventListener("click", () => {
      if (button.dataset.way) choice.way = button.dataset.way;
      if (button.dataset.from) {
        choice.from = button.dataset.from;
        for (const { tabs } of timetables) setCity(tabs, cityOf[choice.from]);
      }
      showPlan();
    });
  }
  go.addEventListener("click", () => {
    state.area = plans[choice.way][choice.from][0];
    state.tags = new Set([choice.way]);
    filter();
    center(areaButtons.find((button) => button.dataset.area === state.area));
  });
  showPlan();
  $("#picker").hidden = false;
  $("#plan-fallback").hidden = true;

  /* ---------- 現在地の表示 ---------- */
  const links = $$(".menu a, .dock a");
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      for (const link of links) {
        if (link.hash !== "#" + entry.target.id) continue;
        if (entry.isIntersecting) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      }
    }
  }, { rootMargin: "-45% 0px -54% 0px" });
  for (const id of ["stay", "outbound", "return", "checks"]) observer.observe(document.getElementById(id));
})();
