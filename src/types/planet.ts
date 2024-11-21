// planet.ts
import type { ListResponse } from './common';

export interface Planet {
  planetId: number;
  name: string;
  livable: boolean;
  oxygenLevels: number;
}

export interface PlanetCreateInput {
  name: string;
  livable: boolean;
  oxygenLevels: number;
  systemId: number;
  resourceIds: number[]; 
}

export interface PlanetUpdateInput extends PlanetCreateInput {}

export interface CreatePlanetRequest extends PlanetCreateInput {}
export interface UpdatePlanetRequest extends PlanetUpdateInput {}

export interface GetAllPlanetsResponse extends ListResponse<Planet> {}
export interface GetPlanetByIdResponse extends Planet {}
export interface CreatePlanetResponse extends GetPlanetByIdResponse {}
export interface UpdatePlanetResponse extends GetPlanetByIdResponse {}
