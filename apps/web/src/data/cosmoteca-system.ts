export const solarSystem = {
  sceneWidth: 9000,
  sceneHeight: 5100,
  sunDiameter: 180,
  sunFocusX: 3300,
  verticalProjection: 0.69,
  planets: [
    { id: 'planet-01', worldSlug: null, profile: 'rocky', semiMajor: 140, eccentricity: 0.12, diameter: 12, period: 18, phase: 8 },
    { id: 'planet-02', worldSlug: null, profile: 'rocky', semiMajor: 215, eccentricity: 0.12, diameter: 16, period: 23, phase: 47 },
    { id: 'pendaria', worldSlug: 'pendaria', profile: 'world', semiMajor: 335, eccentricity: 0.12, diameter: 128, period: 29, phase: 15 },
    { id: 'planet-04', worldSlug: null, profile: 'rocky', semiMajor: 515, eccentricity: 0.12, diameter: 22, period: 36, phase: 126 },
    { id: 'planet-05', worldSlug: null, profile: 'rocky', semiMajor: 780, eccentricity: 0.12, diameter: 24, period: 46, phase: 190 },
    { id: 'planet-06', worldSlug: null, profile: 'gas-giant', semiMajor: 1160, eccentricity: 0.12, diameter: 112, period: 58, phase: 234 },
    { id: 'planet-07', worldSlug: null, profile: 'gas-giant', semiMajor: 1800, eccentricity: 0.12, diameter: 100, period: 72, phase: 278 },
    { id: 'planet-08', worldSlug: null, profile: 'ice-giant', semiMajor: 2500, eccentricity: 0.12, diameter: 72, period: 88, phase: 320 },
    { id: 'vastoria', worldSlug: 'vastoria', profile: 'world', semiMajor: 3620, eccentricity: 0.12, diameter: 256, period: 105, phase: 354 },
  ],
} as const;
