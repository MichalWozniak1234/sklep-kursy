export interface Category {
  id: number;
  name: string;
  icon: string;
  isVisibleOnPortal: boolean;
}

export interface CreateCategoryRequest {
  name: string;
  icon: string;
  isVisibleOnPortal: boolean;
}

export interface UpdateCategoryRequest {
  id: number;
  name: string;
  icon: string;
  isVisibleOnPortal: boolean;
}
