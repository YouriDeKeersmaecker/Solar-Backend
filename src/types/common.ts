export interface Entity {
}
  
export interface ListResponse<T> {
  items: T[];
}
  
export interface IdParams {
  systemId?: number; 
  starId?: number;
  explorerId?: number;
}