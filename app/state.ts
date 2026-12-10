// Shared, mutable state between the DOM story and the WebGL world.
// The world reads it every frame; nothing here triggers React renders.
export const journey = {
  t: 0, // story time: chapter index + progress, set by the world from scroll
  hold: 0, // 0..1 while the "press and hold" gate is being held
  started: false,
  ring: "one", // which ring is picked in the Second Age
  door: false, // the Doors of Durin are open
};
