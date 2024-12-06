import type { Entity, ListResponse } from './common';

export interface Resource extends Entity{
  name: string;
  hazardous: boolean;
  type: string;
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
