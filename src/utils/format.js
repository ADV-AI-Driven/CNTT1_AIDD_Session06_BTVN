export const DEFAULT_USER = 'Nam';
export const DEFAULT_ROOM_VIEW_DATE = '2026-12-14';
export const DEFAULT_BOOKING_DATE = '2026-12-16';
export const STATUS_BOOKED = 'Đã đặt';
export const STATUS_CANCELLED = 'Đã hủy';

/**
 * Chuyển ngày từ YYYY-MM-DD sang DD/MM/YYYY để hiển thị cho người dùng.
 */
export const formatDateVN = (isoDate) => {
  if (typeof isoDate !== 'string') return '';
  const match = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return isoDate;
  return `${match[3]}/${match[2]}/${match[1]}`;
};

/**
 * Định dạng khoảng giờ theo chuẩn HH:MM–HH:MM (dấu gạch dài không khoảng trắng).
 */
export const formatTimeRange = (startTime, endTime) => `${startTime}\u2013${endTime}`;
