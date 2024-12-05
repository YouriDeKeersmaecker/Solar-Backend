import type { ListResponse } from './common';
import type { System } from './system';
import type { Prisma } from '@prisma/client';

export interface Explorer {
  explorerId: number;
  name: string;
  height: number;
  weight: number;
  email: string;
  password_hash: string;
  roles: Prisma.JsonValue;
  system: Pick<System, 'systemId' | 'name'>; 
}

export interface ExplorerCreateInput {
  name: string;
  height: number;
  weight: number;
  email: string;
  password: string;
  systemId: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
}

export interface GetExplorerRequest {
  explorerId: number | 'me';
}

export interface PublicExplorer extends 
  Pick<Explorer, 'explorerId' | 'name' | 'email'> {}

export interface ExplorerUpdateInput extends 
  Pick<ExplorerCreateInput, 'name' | 'height' | 'weight' | 'email' | 'systemId'> {}

export interface RegisterExplorerRequest {
  name: string;
  height: number;
  weight: number;
  email: string;
  password: string;
  systemId: number;
}

export interface UpdateExplorerRequest extends 
  Pick<RegisterExplorerRequest, 'name' | 'height' | 'weight' | 'email' | 'systemId'> {}

export interface GetAllExplorersResponse extends ListResponse<PublicExplorer> {}
export interface GetExplorerByIdResponse extends PublicExplorer {}
export interface RegisterExplorerResponse extends GetExplorerByIdResponse {}
export interface UpdateExplorerResponse extends GetExplorerByIdResponse {}

