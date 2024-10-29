export const EXPLORERS = [
  {
    explorerId: 1,
    name: 'John Doe',
    height: 180,
    weight: 75,
    systemId: 101,
  },
  {
    explorerId: 2,
    name: 'Jane Smith',
    height: 165,
    weight: 65,
    systemId: 102,
  },
];

export const SYSTEMS = [
  {
    systemId: 101,
    galaxy: 'Milky Way',
    starId: 201,
  },
  {
    systemId: 102,
    galaxy: 'Andromeda',
    starId: 202,
  },
];

export const STARS = [
  {
    starId: 201,
    name: 'Alpha Centauri',
    class: 'G-type',
    systemId: 101,
  },
  {
    starId: 202,
    name: 'Betelgeuse',
    class: 'Red Supergiant',
    systemId: 102,
  },
];

export const PLANETS = [
  {
    planetId: 301,
    name: 'Earth',
    livable: true,
    oxygenLevels: 21,
    systemId: 101,
  },
  {
    planetId: 302,
    name: 'Mars',
    livable: false,
    oxygenLevels: 0,
    systemId: 101,
  },
  {
    planetId: 303,
    name: 'Proxima b',
    livable: true,
    oxygenLevels: 15,
    systemId: 102,
  },
];

export const PLANETRECOURSES = [
  {
    recourseId: 401,
    planetId: 301,
  },
  {
    recourseId: 402,
    planetId: 301,
  },
  {
    recourseId: 401,
    planetId: 302,
  },
  {
    recourseId: 403,
    planetId: 303,
  },
];

export const RECOURSES = [
  {
    recourseId: 401,
    name: 'Water',
    hazardous: false,
    type: 'Liquid',
  },
  {
    recourseId: 402,
    name: 'Iron',
    hazardous: false,
    type: 'Metal',
  },
  {
    recourseId: 403,
    name: 'Methane',
    hazardous: true,
    type: 'Gas',
  },
];
