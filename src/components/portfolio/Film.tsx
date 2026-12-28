import { useEffect } from "react";

const SKIP_WITHOUT_SCRIPTS =
  "#stage{display:none}html:not(.after-film) #site header{opacity:1!important;visibility:visible!important}";

/** The opening film. The scenes live in src/film and load after the page itself. */
export function Film() {
  useEffect(() => {
    let stop: (() => void) | undefined;
    let gone = false;
    import("@/film/player.js")
      .then(({ startFilm }) => {
        if (!gone) stop = startFilm();
      })
      .catch((error) => {
        // No WebGL or a failed download: leave the film out and show the site.
        console.warn("The film could not start", error);
        document.documentElement.classList.add("after-film", "no-film");
      });
    return () => {
      gone = true;
      stop?.();
    };
  }, []);

  return (
    <>
      <noscript>
        <style>{SKIP_WITHOUT_SCRIPTS}</style>
      </noscript>
      <section id="stage" aria-label="Film">
        <div id="pin">
          <canvas
            id="cv"
            role="img"
            aria-label="Animated 3D scene: a ring of project screens opens onto a curved wall of work, then the camera glides down a tree-lined avenue in Dallas past seven projects as day turns to night"
          />
          <div id="shade" />
          <div id="flash" />
          <div id="veil" />
          <div id="top">
            <a href="#stage" id="again">
              <i>a.</i>Amulya Rayabhagi
            </a>
            <a className="s" href="#home" id="skip">
              Skip film
            </a>
          </div>
          <div id="caps" />
          <div id="hud">
            <button type="button" className="b" id="play" aria-label="Play film" />
            <div id="dots" />
            <button type="button" className="b" id="snd" aria-pressed="false" aria-label="Sound" />
          </div>
        </div>
      </section>
      <dialog id="det" aria-labelledby="dt">
        <button type="button" id="shut" aria-label="Close">
          &times;
        </button>
        <div className="g" />
      </dialog>
    </>
  );
}

/** Attribution required by the character model's license. */
export function FilmCredit() {
  return (
    <p id="credit">
      Film character based on{" "}
      <a href="https://sketchfab.com/3d-models/zelinne-the-olive-night-muse-3a4f836736c84a03bc1ce8e8d705d076">
        ZELINNE // The Olive Night Muse
      </a>{" "}
      by Atahan3D, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Outfit
      changed and model simplified.
    </p>
  );
}
