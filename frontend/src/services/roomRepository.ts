import { Room, RoomStatus, RoomReview } from '../types/room';
import { INITIAL_ROOMS } from '../data/initialRooms';

const STORAGE_KEY = 'holastay_rooms_data_v2';

class RoomRepository {
  private listeners: Array<() => void> = [];

  private getStoredRooms(): Room[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) {
        const parsed = JSON.parse(data) as Room[];
        // Verify that cached rooms have modern schema (e.g. distanceToVnuKm exists)
        if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].distanceToVnuKm !== undefined) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Failed to read from localStorage', e);
    }
    // Initialize default data
    this.saveRooms(INITIAL_ROOMS);
    return INITIAL_ROOMS;
  }

  private saveRooms(rooms: Room[]): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(rooms));
      this.notifyListeners();
    } catch (e) {
      console.error('Failed to save to localStorage', e);
    }
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notifyListeners(): void {
    this.listeners.forEach(fn => fn());
  }

  public getAllRooms(): Room[] {
    return this.getStoredRooms();
  }

  public getPublicRooms(): Room[] {
    return this.getStoredRooms().filter(r => r.isVisible);
  }

  public getRoomById(id: string): Room | undefined {
    return this.getStoredRooms().find(r => r.id === id);
  }

  public createRoom(roomData: Omit<Room, 'id' | 'createdAt' | 'updatedAt'>): Room {
    const rooms = this.getStoredRooms();
    const newRoom: Room = {
      ...roomData,
      id: `room-${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
    };
    const updated = [newRoom, ...rooms];
    this.saveRooms(updated);
    return newRoom;
  }

  public updateRoom(id: string, updates: Partial<Room>): Room | undefined {
    const rooms = this.getStoredRooms();
    const index = rooms.findIndex(r => r.id === id);
    if (index === -1) return undefined;

    const updatedRoom: Room = {
      ...rooms[index],
      ...updates,
      updatedAt: new Date().toISOString().split('T')[0],
    };
    rooms[index] = updatedRoom;
    this.saveRooms(rooms);
    return updatedRoom;
  }

  public deleteRoom(id: string): boolean {
    const rooms = this.getStoredRooms();
    const filtered = rooms.filter(r => r.id !== id);
    if (filtered.length !== rooms.length) {
      this.saveRooms(filtered);
      return true;
    }
    return false;
  }

  public toggleVisibility(id: string): Room | undefined {
    const rooms = this.getStoredRooms();
    const room = rooms.find(r => r.id === id);
    if (!room) return undefined;
    return this.updateRoom(id, { isVisible: !room.isVisible });
  }

  public updateStatus(id: string, status: RoomStatus): Room | undefined {
    return this.updateRoom(id, { status });
  }

  public verifyRoomNow(id: string, verifiedBy = 'Nhóm kiểm định HolaStay (Demo)'): Room | undefined {
    const today = new Date().toISOString().split('T')[0];
    return this.updateRoom(id, {
      isVerified: true,
      verifiedAt: today,
      verifiedBy,
      status: 'available',
    });
  }

  public addReview(roomId: string, review: RoomReview): Room | undefined {
    const room = this.getRoomById(roomId);
    if (!room) return undefined;
    const existingReviews = room.reviews || [];
    const updatedReviews = [review, ...existingReviews];
    return this.updateRoom(roomId, { reviews: updatedReviews });
  }

  public resetToDefault(): Room[] {
    this.saveRooms(INITIAL_ROOMS);
    return INITIAL_ROOMS;
  }

  public getStats() {
    const rooms = this.getStoredRooms();
    const totalRooms = rooms.length;
    const availableRooms = rooms.filter(r => r.status === 'available' && r.isVisible).length;
    const occupiedRooms = rooms.filter(r => r.status === 'occupied').length;
    const needsVerification = rooms.filter(r => r.status === 'needs_verification').length;
    const totalVerified = rooms.filter(r => r.isVerified).length;
    const avgRent = totalRooms > 0
      ? Math.round(rooms.reduce((acc, r) => acc + r.baseRent, 0) / totalRooms)
      : 0;

    return {
      totalRooms,
      availableRooms,
      occupiedRooms,
      needsVerification,
      totalVerified,
      avgRent,
    };
  }
}

export const roomRepository = new RoomRepository();
