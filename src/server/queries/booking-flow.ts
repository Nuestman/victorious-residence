import { and, asc, eq } from "drizzle-orm";

import { db } from "@/server/db";
import { duringRequest } from "@/server/db/request";
import {
  bedSpaces,
  residences,
  rooms,
  roomTypes,
  type BedSpaceStatus,
} from "@/server/db/schema";

export type BookableBed = {
  id: string;
  label: string;
  status: BedSpaceStatus;
};

export type BookableRoom = {
  roomId: string;
  roomLabel: string;
  floor: number | null;
  residenceName: string;
  roomTypeId: string;
  roomTypeName: string;
  capacity: number;
  pricePerBed: string;
  amenities: string[];
  beds: BookableBed[];
};

/** Active rooms (with every bed and its status) for the v2 bed picker. */
export async function listBookableRooms(
  residenceId?: string | null,
): Promise<BookableRoom[]> {
  await duringRequest();

  const conditions = [
    eq(rooms.isActive, true),
    eq(roomTypes.isActive, true),
    eq(residences.isActive, true),
  ];
  if (residenceId) {
    conditions.push(eq(rooms.residenceId, residenceId));
  }

  const rows = await db
    .select({
      roomId: rooms.id,
      roomLabel: rooms.label,
      floor: rooms.floor,
      residenceName: residences.name,
      roomTypeId: roomTypes.id,
      roomTypeName: roomTypes.name,
      capacity: roomTypes.capacity,
      pricePerBed: roomTypes.pricePerBed,
      amenities: roomTypes.amenities,
      roomTypeSort: roomTypes.sortOrder,
      bedId: bedSpaces.id,
      bedLabel: bedSpaces.label,
      bedStatus: bedSpaces.status,
    })
    .from(rooms)
    .innerJoin(roomTypes, eq(rooms.roomTypeId, roomTypes.id))
    .innerJoin(residences, eq(rooms.residenceId, residences.id))
    .innerJoin(bedSpaces, eq(bedSpaces.roomId, rooms.id))
    .where(and(...conditions))
    .orderBy(asc(roomTypes.sortOrder), asc(rooms.label), asc(bedSpaces.label));

  const byRoom = new Map<string, BookableRoom>();
  for (const row of rows) {
    const bed: BookableBed = {
      id: row.bedId,
      label: row.bedLabel,
      status: row.bedStatus,
    };
    const existing = byRoom.get(row.roomId);
    if (existing) {
      existing.beds.push(bed);
      continue;
    }
    byRoom.set(row.roomId, {
      roomId: row.roomId,
      roomLabel: row.roomLabel,
      floor: row.floor,
      residenceName: row.residenceName,
      roomTypeId: row.roomTypeId,
      roomTypeName: row.roomTypeName,
      capacity: row.capacity,
      pricePerBed: row.pricePerBed,
      amenities: row.amenities ?? [],
      beds: [bed],
    });
  }

  return Array.from(byRoom.values());
}
