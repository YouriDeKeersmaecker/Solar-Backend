import type { Entity, ListResponse } from './common';
import type { System } from './system';

export interface Explorer extends Entity {
  explorerId: number;
  name: string;
  height: number;
  weight: number;
  system: Pick<System, 'systemId' | 'name'>; 
}

export interface ExplorerCreateInput {
  name: string;
  height: number;
  weight: number;
  systemId: number;
}

export interface ExplorerUpdateInput extends ExplorerCreateInput {}

export interface CreateExplorerRequest extends ExplorerCreateInput {}
export interface UpdateExplorerRequest extends ExplorerUpdateInput {}

export interface GetAllExplorersResponse extends ListResponse<Explorer> {}
export interface GetExplorerByIdResponse extends Explorer {}
export interface CreateExplorerResponse extends GetExplorerByIdResponse {}
export interface UpdateExplorerResponse extends GetExplorerByIdResponse {}
