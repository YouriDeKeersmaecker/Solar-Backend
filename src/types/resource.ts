import type { ListResponse } from './common';
import type { Planet } from './planet';

export interface Resource {
  resourceId: number; 
  name: string;
  hazardous: boolean;
  type: string;
  planets: Pick<Planet, 'planetId' | 'name'>[]; 
}

export interface ResourceCreateInput {
  name: string;
  hazardous: boolean;
  type: string;
  planetIds: number[];
}

export interface ResourceUpdateInput extends ResourceCreateInput {}

export interface CreateResourceRequest extends ResourceCreateInput {}
export interface UpdateResourceRequest extends ResourceUpdateInput {}

export interface GetAllResourcesResponse extends ListResponse<Resource> {}
export interface GetResourceByIdResponse extends Resource {}
export interface CreateResourceResponse extends GetResourceByIdResponse {}
export interface UpdateResourceResponse extends GetResourceByIdResponse {}
