export interface ListResponse<T> {
  items: T[];
}
  
export interface IdParams {
  systemId?: number; 
  starId?: number;
  explorerId?: number;
  planetId?: number;
  resourceId?: number;
}