import type { Entity, ListResponse } from './common';
import type { System } from './system';

export interface Star extends Entity {
  starId: number;
  name: string;
  class: string;
  system: Pick<System, 'systemId' | 'name'>; 
}

export interface StarCreateInput {
  name: string;
  class: string;
  systemId: number;
}

export interface StarUpdateInput extends StarCreateInput {}

export interface CreateStarRequest extends StarCreateInput {}
export interface UpdateStarRequest extends StarUpdateInput {}

export interface GetAllStarsResponse extends ListResponse<Star> {}
export interface GetStarByIdResponse extends Star {}
export interface CreateStarResponse extends GetStarByIdResponse {}
export interface UpdateStarResponse extends GetStarByIdResponse {}
