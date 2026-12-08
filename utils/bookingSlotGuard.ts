import moment from "moment";
import { getCustomerBookingsAPI } from "@/api/bookingControllers";

export interface ExistingBookingItem {
  id?: string | number;
  serviceId?: string | number;
  service_id?: string | number;
  service?: { id?: string | number } | null;
  scheduledAt?: string;
  status?: string;
}

const INACTIVE_BOOKING_STATUSES = new Set([
  "CANCELLED",
  "CANCELED",
  "REJECTED",
  "FAILED",
  "EXPIRED",
]);

export const DUPLICATE_BOOKING_ERROR =
  "You already have an active booking for this service at the selected date and time slot.";

export const extractCustomerBookingsList = (
  res: unknown,
): ExistingBookingItem[] => {
  const payload = res as {
    data?:
      | ExistingBookingItem[]
      | { bookings?: ExistingBookingItem[]; data?: ExistingBookingItem[] };
    bookings?: ExistingBookingItem[];
  } | null;

  if (!payload) return [];
  if (Array.isArray(payload)) return payload as ExistingBookingItem[];
  if (Array.isArray(payload.bookings)) return payload.bookings;
  if (Array.isArray(payload.data)) return payload.data;
  if (payload.data && Array.isArray(payload.data.bookings)) {
    return payload.data.bookings;
  }
  if (payload.data && Array.isArray(payload.data.data)) {
    return payload.data.data;
  }
  return [];
};

/**
 * Extracts wall-clock date|time key matching booking payload formatting (`YYYY-MM-DD|HH:mm`).
 */
export const getScheduledSlotKey = (scheduledAt?: string | null): string => {
  if (!scheduledAt) return "";
  const str = String(scheduledAt).trim();
  if (!str) return "";
  const m = str.includes("T") ? moment.utc(str) : moment(str);
  return m.isValid() ? m.format("YYYY-MM-DD|HH:mm") : "";
};

export const buildServiceSlotKey = (
  dateStr: string,
  timeStr: string,
): string => {
  if (!dateStr || !timeStr) return "";
  return `${dateStr.trim()}|${timeStr.trim().slice(0, 5)}`;
};

export const getBookedSlotKeysForService = (
  bookings: ExistingBookingItem[],
  serviceId: string | number | null | undefined,
): Set<string> => {
  const targetServiceId = Number(serviceId);
  const slotKeys = new Set<string>();
  if (!targetServiceId || Number.isNaN(targetServiceId)) return slotKeys;

  bookings.forEach((booking) => {
    const status = String(booking?.status || "").trim().toUpperCase();
    if (INACTIVE_BOOKING_STATUSES.has(status)) return;

    const bookingServiceId = Number(
      booking?.serviceId ?? booking?.service?.id ?? booking?.service_id,
    );
    if (bookingServiceId !== targetServiceId) return;

    const slotKey = getScheduledSlotKey(booking?.scheduledAt);
    if (slotKey) slotKeys.add(slotKey);
  });

  return slotKeys;
};

export const fetchCustomerExistingBookings = async (): Promise<
  ExistingBookingItem[]
> => {
  try {
    const res = await getCustomerBookingsAPI(undefined, 1, 100, "POOJA");
    return extractCustomerBookingsList(res);
  } catch {
    return [];
  }
};
