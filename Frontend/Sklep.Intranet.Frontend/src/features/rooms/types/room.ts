export interface Room {
  id: number;
  name: string;
  capacity: number;
  isOnline: boolean;
  isComputerRoom: boolean;
  allowsConcurrentMeetings: boolean;
  isActive: boolean;
  sortOrder: number;
}

export interface CreateRoomRequest {
  name: string;
  capacity: number;
  isOnline: boolean;
  isComputerRoom: boolean;
  allowsConcurrentMeetings: boolean;
  isActive: boolean;
  sortOrder: number;
}

export interface UpdateRoomRequest extends CreateRoomRequest {
  id: number;
}
