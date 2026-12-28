import { asset } from "./assets.js";
import { makeFilm } from "./avenue.js";
import { A, P } from "./data.js";
import { makeIntro } from "./wall.js";

const $ = (s) => document.querySelector(s);

/** Starts the film on the markup from Film.tsx. Returns a function that stops it. */
export function startFilm() {
  const ending = new AbortController(),
    sig = ending.signal;

  const lk = (p) =>
    p[7]
      ? `<a href="${p[7]}">Code</a><a href="${p[8]}">${p[8].includes("canva") ? "Slides" : "Write-up"}</a>`
      : "";

  /* chapters: [name, start, end, caption] */
  const E0 = 0.15,
    D = (0.74 - 0.15) / 7,
    big = (t, k) => `<h2 class="big">${t}</h2>${k ? `<p class="k">${k}</p>` : ""}`,
    num = (a) =>
      `<div class="n">${a.map((x) => `<div><b>${x[0]}</b><span>${x[1]}</span></div>`).join("")}</div>`;
  const V0 = 0.2,
    CH = [
      [
        "Intro",
        0,
        0.036,
        big("I'm Amulya.", "") +
          "<p>I build intelligent systems, multi-agent AI and scalable web platforms.</p>",
      ],
      ["Wall of work", 0.118, 0.162, "<span>Drag to turn, tap a screen to open it</span>"],
      ...[
        [
          "The avenue",
          0.004,
          0.05,
          `<p>Master's student in computer science, Data Science track, at UT Dallas.</p><p>Scroll to move, drag to look around.</p>`,
        ],
        ["Architecture", 0.08, 0.137, big("What I care about most is the architecture underneath")],
        ...P.map((p, i) => [
          p[0],
          E0 + i * D + 0.012,
          E0 + (i + 1) * D - 0.004,
          big(p[0], p[1]) +
            `<ul>${p[5]
              .slice(0, 2)
              .map((b) => `<li>${b}</li>`)
              .join("")}</ul>${lk(p)}`,
        ]),
        [
          "LLM Software",
          0.765,
          0.83,
          big("Software Engineering Intern", "LLM Software, Aug to Dec 2025") +
            num([
              ["25%", "faster financial claim processing"],
              ["95%", "classification precision from multi-agent validation"],
            ]),
        ],
        [
          "UT Dallas",
          0.84,
          0.905,
          big("ERP Security Administrator", "UT Dallas, May to Aug 2025") +
            num([
              ["40k+", "users, with 100% IAM compliance"],
              ["30%", "less provisioning time"],
              ["150+", "access incidents, 95% resolved on first contact"],
            ]),
        ],
        ["Morning, then the site", 0.94, 1.01, ""],
      ].map((c) => [c[0], V0 + c[1] * (1 - V0), V0 + c[2] * (1 - V0), c[3]]),
    ];
  $("#caps").innerHTML = CH.map((c, i) => `<div class="cap" id="c${i}">${c[3]}</div>`).join("");
  $("#dots").innerHTML = CH.map((c, i) => {
    const e = i < CH.length - 1 ? CH[i + 1][1] : 1;
    return `<button style="--f:${Math.round((e - c[1]) * 1000)}" aria-label="Go to ${c[0]}"><span>${c[0]}</span></button>`;
  }).join("");
  const caps = CH.map((c, i) => $("#c" + i)),
    dots = [...$("#dots").children];
  const ic = {
    play: '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M4 2l12 7-12 7z" fill="currentColor"/></svg><span id="sw">Play</span>',
    pause:
      '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M3 2h4v14H3zM11 2h4v14h-4z" fill="currentColor"/></svg><span id="sw">Pause</span>',
    on: '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M1 6h3l5-4v14l-5-4H1z" fill="currentColor"/><path d="M11.500 6a4 4 0 010 6M13.500 3.500a7.500 7.500 0 010 11" fill="none" stroke="currentColor" stroke-width="1.800"/></svg>',
    off: '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M1 6h3l5-4v14l-5-4H1z" fill="currentColor"/><path d="M12 6.500l5 5M17 6.500l-5 5" stroke="currentColor" stroke-width="1.800"/></svg>',
  };

  /* playback: the film position is the scroll position; Play moves the scroll for you */
  const still = matchMedia("(prefers-reduced-motion: reduce)"),
    stage = $("#stage"),
    pin = $("#pin");
  let film = null,
    intro = null,
    playing = false,
    pos = 0,
    u = 0,
    mx = 0,
    my = 0,
    last = 0,
    slow = 0,
    frames = 0;
  const len = () => stage.offsetHeight - pin.clientHeight,
    want = () => Math.min(1, Math.max(0, scrollY / len()));
  let set = 0,
    hold = 0,
    yaw = 0;
  const jump = (y) => {
      scrollTo({ top: y, behavior: "instant" });
      set = scrollY;
    },
    wait = (ms) => (hold = Math.max(hold, performance.now() + ms));
  function play(on) {
    playing = on;
    $("#play").innerHTML = on ? ic.pause : ic.play;
    $("#play").setAttribute("aria-label", on ? "Pause film" : "Play film");
    if (on) {
      if (want() > 0.995) jump(0);
      pos = set = scrollY;
      hold = 0;
    }
  }
  const go = (v) => {
    pos = v * len() + 1;
    jump(pos);
  };
  $("#play").onclick = () => play(!playing);
  dots.forEach(
    (b, i) => (b.onclick = () => go(i ? (CH[i][1] + Math.min(1, CH[i][2])) / 2 - 0.004 : 0)),
  );
  $("#again").onclick = (e) => {
    e.preventDefault();
    go(0);
  };
  const site = (how = "instant") => {
    play(false);
    scrollTo({ top: stage.offsetHeight, behavior: how });
  };
  $("#skip").onclick = (e) => {
    e.preventDefault();
    site();
  };
  /* scrolling, swiping and keys move you through the film; it carries on from there a moment later */
  for (const e of ["wheel", "touchmove"])
    addEventListener(e, () => wait(900), { passive: true, signal: sig });
  addEventListener(
    "keydown",
    (e) => {
      if (/^(Arrow|Page|Home|End)/.test(e.key)) wait(900);
    },
    { signal: sig },
  );
  /* the wall: drag to turn it, tap a screen to open it */
  const items = [
    ...P.map((p, i) => ({ title: p[0], sub: p[1], img: asset(`shots/p${i}.jpg`), p: i })),
    ...A.map((a, i) => ({ title: a[0], sub: a[1], a: i })),
    { title: "95% precision at LLM Software", sub: "Software Engineering Intern", job: 9 },
    { title: "40,000+ users secured", sub: "ERP Security Administrator, UT Dallas", job: 10 },
    {
      title: "M.S. in Computer Science",
      sub: "UT Dallas, Data Science track, 4.00 GPA",
      to: "#home",
    },
    { title: "Amulya", sub: "", img: asset("shots/name.jpg"), bare: 1 },
  ];
  const det = $("#det"),
    cv = $("#cv");
  let down = null;
  const filmAt = (i) => go(V0 + (1 - V0) * (E0 + (i + 0.5) * D));
  function open(it) {
    const was = playing;
    if (it.job) return dots[it.job + 1].click();
    if (it.to) {
      play(false);
      return $(it.to).scrollIntoView();
    }
    if (it.bare) return go(V0 + 0.004);
    const p = P[it.p],
      a = A[it.a];
    det.querySelector(".g").innerHTML = p
      ? `<img src="${it.img}" alt="3D scene for ${p[0]}"><div class="x"><h2 class="big" id="dt">${p[0]}</h2><p class="k">${p[1]}</p><p>${p[2]}</p><ul>${p[5].map((b) => `<li>${b}</li>`).join("")}</ul><p class="k">${p[6]}</p><div class="l">${lk(p)}<button id="see">See it in the film</button></div></div>`
      : `<div class="x" style="grid-column:1/-1;padding-right:80px"><h2 class="big" id="dt">${a[0]}</h2><p class="k">${a[1]}</p><p>${a[2]}, ${a[3]} read</p><div class="l"><a href="https://amulya157808.substack.com/p/${a[4]}">Read it on Substack</a></div></div>`;
    if (p)
      $("#see").onclick = () => {
        det.close();
        filmAt(it.p);
      };
    play(false);
    det.onclose = () => {
      if (was) play(true);
    };
    det.showModal();
  }
  $("#shut").onclick = () => det.close();
  det.onclick = (e) => {
    if (e.target === det) det.close();
  };
  const inWall = () => u > V0 * 0.5 && u < V0 * 0.86;
  cv.addEventListener("pointerdown", (e) => {
    down = { l: e.clientX, t: e.clientY, m: 0 };
    if (e.pointerType === "mouse") cv.setPointerCapture(e.pointerId);
  });
  cv.addEventListener("pointermove", (e) => {
    mx = (e.clientX / innerWidth) * 2 - 1;
    my = (e.clientY / pin.clientHeight) * 2 - 1;
    if (!down) return;
    const d = e.clientX - down.l,
      v = e.clientY - down.t;
    down.l = e.clientX;
    down.t = e.clientY;
    down.m += Math.abs(d) + Math.abs(v);
    if (down.m <= 8) return;
    if (intro && inWall()) intro.turnBy(-d * 0.0011);
    else yaw = Math.max(-1.1, Math.min(1.1, yaw + d * 0.0022 * Math.max(1, 900 / innerWidth)));
    if (e.pointerType === "mouse" && Math.abs(v) > Math.abs(d))
      jump(Math.min(len(), Math.max(0, scrollY - v * 3)));
    pos = scrollY;
  });
  for (const n of ["pointerup", "pointercancel"])
    addEventListener(
      n,
      () => {
        if (down?.m > 8) wait(inWall() ? 2200 : 500);
        setTimeout(() => (down = null));
      },
      { signal: sig },
    );
  cv.addEventListener("click", (e) => {
    if (!film || down?.m > 8) return;
    const x = (e.clientX / innerWidth) * 2 - 1,
      y = 1 - (e.clientY / pin.clientHeight) * 2;
    if (u < V0) {
      if (inWall()) {
        const i = intro.hit(x, y);
        if (i !== null) open(items[i]);
      } else go(V0 * 0.7);
    } else {
      const h = film.hit(x, y);
      if (h !== null) open(items[h]);
    }
  });
  if (matchMedia("(hover:none)").matches)
    cv.addEventListener("pointerup", () => {
      mx = my = 0;
    });

  /* sound, off until asked for: soft chords, and a note for each project */
  let ac = null,
    out = null,
    lastCh = -1;
  function tone(f, t, d, v, type = "sine") {
    const o = ac.createOscillator(),
      g = ac.createGain();
    o.type = type;
    o.frequency.value = f;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + d * 0.2);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + d + 0.05);
  }
  function chime(i) {
    if (!ac || ac.state !== "running") return;
    const f = [392, 440, 493.9, 587.3, 659.3, 784, 880, 987.8][i % 8];
    tone(f, ac.currentTime, 1.6, 0.12);
    tone(f * 2, ac.currentTime + 0.09, 1.3, 0.05);
  }
  let pad = 0;
  function sound() {
    if (!ac || ac.state !== "running") return;
    const t = ac.currentTime;
    if (t > pad) {
      pad = t + 5.2;
      const c = [
        [196, 246.9, 293.7],
        [164.8, 196, 246.9],
        [130.8, 164.8, 196],
        [146.8, 185, 220],
      ][((t / 5.2) | 0) % 4];
      for (const f of c) tone(f, t, 7, 0.05, "triangle");
    }
  }
  $("#snd").innerHTML = ic.off;
  $("#snd").onclick = async () => {
    const on = $("#snd").getAttribute("aria-pressed") !== "true";
    try {
      if (!ac) {
        ac = new AudioContext();
        out = ac.createGain();
        out.gain.value = 0.8;
        out.connect(ac.destination);
      }
      await (on ? ac.resume() : ac.suspend());
      $("#snd").setAttribute("aria-pressed", on);
      $("#snd").innerHTML = on ? ic.on : ic.off;
    } catch {}
  };

  function show(u) {
    let k = 0;
    CH.forEach((c, i) => {
      const f = Math.min(
          1,
          Math.max(0, Math.min((u - c[1]) / 0.009 + (i ? 0 : 1), (c[2] - u) / 0.009)),
        ),
        s = caps[i].style;
      s.opacity = f;
      s.visibility = f > 0.01 ? "visible" : "hidden";
      s.transform = `translateY(${(1 - f) * 14}px)`;
      if (i > 2 && c[3] && f > k) k = f;
      const e = i < CH.length - 1 ? CH[i + 1][1] : 1;
      dots[i].style.setProperty(
        "--p",
        Math.min(100, Math.max(0, ((u - c[1]) / (e - c[1])) * 100)) + "%",
      );
      if (f > 0.6 && i !== lastCh) {
        lastCh = i;
        if (i > 3) chime(i - 4);
      }
    });
    $("#shade").style.opacity = k;
    const f = 1 - Math.min(1, Math.abs(u - V0) / 0.009);
    $("#flash").style.opacity = f * f * (3 - 2 * f);
    const v = Math.min(1, Math.max(0, (u - 0.984) / 0.014));
    $("#veil").style.opacity = v * v * (3 - 2 * v);
    $("#hud").style.opacity = $("#top").style.opacity = 1 - v;
    $("#hud").style.visibility = $("#top").style.visibility = v > 0.98 ? "hidden" : "visible";
  }
  function tick(now) {
    if (sig.aborted) return;
    requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    document.documentElement.classList.toggle("after-film", scrollY >= stage.offsetHeight - 80);
    if (scrollY > stage.offsetHeight || document.hidden) return;
    if (playing) {
      const v = want();
      if (Math.abs(scrollY - set) > 2) wait(500);
      if (down || now < hold) {
        pos = set = scrollY;
        if (v >= 0.999 && !down) play(false);
      } else {
        const near = CH.slice(1).some((c) => v > c[1] + 0.008 && v < c[2] - 0.008);
        pos += len() * dt * (v > 0.965 ? 0.009 : near ? 0.0132 : 0.025);
        jump(pos);
        if (want() >= 0.999) site("smooth");
      }
    }
    const w = want();
    u = still.matches ? w : u + (w - u) * Math.min(1, dt * 7);
    if (Math.abs(w - u) > 0.25) u = w;
    if (!down && (playing ? now > hold : Math.abs(w - u) > 0.0004)) yaw *= Math.exp(-dt * 2.2);
    if (film) {
      if (u < V0) {
        film.R.setViewport(0, 0, pin.clientWidth, pin.clientHeight);
        intro.draw(u / V0, (now - t0) / 1000, mx, my, still.matches, yaw);
      } else film.draw((u - V0) / (1 - V0), now / 1000, mx, my, still.matches, yaw);
      sound();
      if (frames < 90 && ++frames > 20) {
        slow += dt;
        if (frames === 90 && slow / 70 > 0.03) film.slower();
      }
    }
    show(u);
  }
  play(false);
  try {
    film = makeFilm(cv);
    intro = makeIntro(film.R, items);
    const fit = () => {
      film.size();
      intro.size(cv.clientWidth, cv.clientHeight);
    };
    fit();
    addEventListener("resize", fit, { signal: sig });
  } catch (e) {
    ending.abort();
    throw e;
  }
  const t0 = performance.now();
  requestAnimationFrame(tick);
  if (film && !still.matches)
    setTimeout(() => {
      if (scrollY < 5 && !/^#./.test(location.hash)) play(true);
    }, 2100);

  return () => {
    ending.abort();
    film?.R.dispose();
  };
}
