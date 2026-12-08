/**
 * Shared, mutable state between the hero's scroll code (DOM) and its particle
 * scene (WebGL, SceneStage). Kept outside React on purpose: it is written and
 * read every frame and must never trigger re-renders.
 */
export const sceneState = {
  /** 0 → 1 : the orbit ring → a dotted sphere; the hero holds it part-way,
   *  which reads as a swirling cloud */
  morph: 0,
  /** a sideways nudge, as a share of the screen's width (+ = right) */
  shift: 0,
  /** 0 → 1 : the scene hidden, while the campus film fills the screen, so
   *  nothing shows through the film's soft bottom edge */
  veil: 0,
};
