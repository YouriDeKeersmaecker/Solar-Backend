import type { Entity, ListResponse } from './common';

export interface System extends Entity {
  systemId: number;
  name: string;
}

export interface SystemCreateInput {
  name: string;
}

export interface SystemUpdateInput extends SystemCreateInput {}

export interface CreateSystemRequest extends SystemCreateInput {}
export interface UpdateSystemRequest extends SystemUpdateInput {}

export interface GetAllSystemsResponse extends ListResponse<System> {}
export interface GetSystemByIdResponse extends System {}
export interface CreateSystemResponse extends GetSystemByIdResponse {}
export interface UpdateSystemResponse extends GetSystemByIdResponse {}
