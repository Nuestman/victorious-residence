import { and, asc, desc, eq, gte, ne, or, sql } from "drizzle-orm";

import { getPaymentBalance, parseMoneyAmount } from "@/lib/booking";
import { formatDayMonth } from "@/lib/dates";
import { datePrefsOf } from "@/lib/settings";
import { db } from "@/server/db";
import { duringRequest } from "@/server/db/request";
import {
  bedSpaces,
  bookings,
  rooms,
  roomTypes,
  users,
} from "@/server/db/schema";
import { getAppSettings } from "@/server/settings";

function startOfWeek(date: Date) {
  const value = new Date(date);
  const day = value.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  value.setHours(0, 0, 0, 0);
  value.setDate(value.getDate() + diff);
  return value;
}

/**
 * Active bookings with money still owed (unpaid applications or partial deposits).
 * Excludes FAILED and fully paid rows.
 */
export async function listOutstandingBalances(options?: {
  residenceId?: string | null;
}) {
  await duringRequest();

  const conditions = [
    or(
      eq(bookings.paymentStatus, "PENDING"),
      eq(bookings.paymentStatus, "SUCCESS"),
    ),
    sql`coalesce((${bookings.amountPaid})::numeric, 0) < (${bookings.amount})::numeric`,
  ];

  if (options?.residenceId) {
    conditions.push(eq(bookings.residenceId, options.residenceId));
  }

  return db
    .select({
      id: bookings.id,
      amount: bookings.amount,
      amountPaid: bookings.amountPaid,
      paymentStatus: bookings.paymentStatus,
      paymentReference: bookings.paymentReference,
      reviewedAt: bookings.reviewedAt,
      createdAt: bookings.createdAt,
      updatedAt: bookings.updatedAt,
      residentId: bookings.residentId,
      residentName: users.fullName,
      residentEmail: users.email,
      residentPhone: users.phone,
      residentAvatarUrl: users.avatarUrl,
      bedLabel: bedSpaces.label,
      bedStatus: bedSpaces.status,
      roomLabel: rooms.label,
      roomTypeName: roomTypes.name,
    })
    .from(bookings)
    .innerJoin(users, eq(bookings.residentId, users.id))
    .innerJoin(bedSpaces, eq(bookings.bedSpaceId, bedSpaces.id))
    .innerJoin(rooms, eq(bedSpaces.roomId, rooms.id))
    .innerJoin(roomTypes, eq(rooms.roomTypeId, roomTypes.id))
    .where(and(...conditions))
    .orderBy(desc(bookings.updatedAt), asc(users.fullName));
}

export async function listRecentPaymentActivity(options?: {
  residenceId?: string | null;
  limit?: number;
}) {
  await duringRequest();

  const conditions = [
    ne(bookings.paymentStatus, "FAILED"),
    or(
      sql`coalesce((${bookings.amountPaid})::numeric, 0) > 0`,
      sql`${bookings.paymentReference} is not null`,
    ),
  ];

  if (options?.residenceId) {
    conditions.push(eq(bookings.residenceId, options.residenceId));
  }

  return db
    .select({
      id: bookings.id,
      amount: bookings.amount,
      amountPaid: bookings.amountPaid,
      paymentStatus: bookings.paymentStatus,
      paymentReference: bookings.paymentReference,
      receiptUrl: bookings.receiptUrl,
      closedReason: bookings.closedReason,
      reviewNote: bookings.reviewNote,
      reviewedAt: bookings.reviewedAt,
      createdAt: bookings.createdAt,
      updatedAt: bookings.updatedAt,
      residentName: users.fullName,
      residentEmail: users.email,
      residentAvatarUrl: users.avatarUrl,
      bedLabel: bedSpaces.label,
      roomLabel: rooms.label,
      roomTypeName: roomTypes.name,
    })
    .from(bookings)
    .innerJoin(users, eq(bookings.residentId, users.id))
    .innerJoin(bedSpaces, eq(bookings.bedSpaceId, bedSpaces.id))
    .innerJoin(rooms, eq(bedSpaces.roomId, rooms.id))
    .innerJoin(roomTypes, eq(rooms.roomTypeId, roomTypes.id))
    .where(and(...conditions))
    .orderBy(desc(bookings.updatedAt))
    .limit(options?.limit ?? 40);
}

export async function getPaymentsDashboard(options?: {
  residenceId?: string | null;
}) {
  await duringRequest();
  const settings = await getAppSettings();

  const residenceId = options?.residenceId ?? null;
  const activeConditions = [
    or(
      eq(bookings.paymentStatus, "PENDING"),
      eq(bookings.paymentStatus, "SUCCESS"),
    ),
  ];
  if (residenceId) {
    activeConditions.push(eq(bookings.residenceId, residenceId));
  }

  const activeBookings = await db
    .select({
      id: bookings.id,
      amount: bookings.amount,
      amountPaid: bookings.amountPaid,
      paymentStatus: bookings.paymentStatus,
      updatedAt: bookings.updatedAt,
      reviewedAt: bookings.reviewedAt,
    })
    .from(bookings)
    .where(and(...activeConditions));

  let expectedRevenue = 0;
  let totalCollected = 0;
  let outstandingBalance = 0;
  let residentsWithBalance = 0;

  for (const row of activeBookings) {
    const balance = getPaymentBalance(row.amount, row.amountPaid);
    expectedRevenue += balance.full;
    totalCollected += balance.paid;
    if (balance.remaining > 0) {
      outstandingBalance += balance.remaining;
      residentsWithBalance += 1;
    }
  }

  const collectionRate =
    expectedRevenue > 0
      ? Math.round((totalCollected / expectedRevenue) * 1000) / 10
      : 0;

  const weekStarts: Date[] = [];
  const newestWeek = startOfWeek(new Date());
  for (let i = 4; i >= 0; i -= 1) {
    const start = new Date(newestWeek);
    start.setDate(newestWeek.getDate() - i * 7);
    weekStarts.push(start);
  }

  const windowStart = weekStarts[0] ?? newestWeek;
  const paidInWindowConditions = [
    ne(bookings.paymentStatus, "FAILED"),
    sql`coalesce((${bookings.amountPaid})::numeric, 0) > 0`,
    gte(bookings.updatedAt, windowStart),
  ];
  if (residenceId) {
    paidInWindowConditions.push(eq(bookings.residenceId, residenceId));
  }

  const paidRows = await db
    .select({
      amountPaid: bookings.amountPaid,
      updatedAt: bookings.updatedAt,
      reviewedAt: bookings.reviewedAt,
    })
    .from(bookings)
    .where(and(...paidInWindowConditions));

  const weeklyCollections = weekStarts.map((start, index) => {
    const end =
      index < weekStarts.length - 1
        ? weekStarts[index + 1]!
        : new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000);
    let total = 0;
    for (const row of paidRows) {
      const when = row.reviewedAt ?? row.updatedAt;
      if (when >= start && when < end) {
        total += parseMoneyAmount(row.amountPaid ?? 0) ?? 0;
      }
    }
    return {
      label: formatDayMonth(start, settings),
      total,
      isLatest: index === weekStarts.length - 1,
    };
  });

  const outstanding = await listOutstandingBalances({ residenceId });
  const recentTransactions = await listRecentPaymentActivity({
    residenceId,
    limit: 30,
  });

  return {
    stats: {
      expectedRevenue,
      totalCollected,
      outstandingBalance,
      residentsWithBalance,
      collectionRate,
      activeBookings: activeBookings.length,
    },
    weeklyCollections,
    outstandingPreview: outstanding.slice(0, 5),
    outstanding,
    recentTransactions,
    datePrefs: datePrefsOf(settings),
  };
}

export async function getBookingForReminder(bookingId: string) {
  await duringRequest();

  const [row] = await db
    .select({
      id: bookings.id,
      amount: bookings.amount,
      amountPaid: bookings.amountPaid,
      paymentStatus: bookings.paymentStatus,
      residenceId: bookings.residenceId,
      residentId: bookings.residentId,
      residentName: users.fullName,
      residentEmail: users.email,
      bedLabel: bedSpaces.label,
      roomLabel: rooms.label,
      roomTypeName: roomTypes.name,
    })
    .from(bookings)
    .innerJoin(users, eq(bookings.residentId, users.id))
    .innerJoin(bedSpaces, eq(bookings.bedSpaceId, bedSpaces.id))
    .innerJoin(rooms, eq(bedSpaces.roomId, rooms.id))
    .innerJoin(roomTypes, eq(rooms.roomTypeId, roomTypes.id))
    .where(
      and(
        eq(bookings.id, bookingId),
        ne(bookings.paymentStatus, "FAILED"),
      ),
    )
    .limit(1);

  return row ?? null;
}
