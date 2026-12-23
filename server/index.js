import {createServer} from 'node:http';
import {db} from './db.js';

const STATUS_BOOKED = 'Đã đặt';
const STATUS_CANCELLED = 'Đã hủy';
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const CANCEL_PATH_PATTERN = /^\/api\/bookings\/(\d+)\/cancel$/;
const MAX_BODY_BYTES = 16 * 1024;

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

const isValidDate = (value) => {
  if (typeof value !== 'string' || !DATE_PATTERN.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
};

const isValidTime = (value) => typeof value === 'string' && TIME_PATTERN.test(value);

const readJsonBody = async (request) => {
  const chunks = [];
  let totalBytes = 0;
  for await (const chunk of request) {
    totalBytes += chunk.length;
    if (totalBytes > MAX_BODY_BYTES) {
      throw new Error('PAYLOAD_TOO_LARGE');
    }
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return JSON.parse(raw);
};

const handleGetRooms = (url, response) => {
  const date = url.searchParams.get('date');
  const rooms = db.prepare('SELECT id, name, capacity FROM rooms ORDER BY id ASC').all();

  if (date === null || date === '') {
    return send(response, 200, rooms);
  }
  if (!isValidDate(date)) {
    return send(response, 400, {error: 'Ngày không hợp lệ'});
  }

  const bookedSlots = db
    .prepare(
      `SELECT id, room_id AS roomId, start_time AS startTime, end_time AS endTime
       FROM bookings
       WHERE date = ? AND status = ?
       ORDER BY start_time ASC, end_time ASC`,
    )
    .all(date, STATUS_BOOKED);

  const slotsByRoom = new Map();
  for (const slot of bookedSlots) {
    if (!slotsByRoom.has(slot.roomId)) slotsByRoom.set(slot.roomId, []);
    slotsByRoom.get(slot.roomId).push({id: slot.id, startTime: slot.startTime, endTime: slot.endTime});
  }

  const result = rooms.map((room) => ({
    ...room,
    bookings: slotsByRoom.get(room.id) ?? [],
  }));
  return send(response, 200, result);
};

const handleGetBookings = (url, response) => {
  const owner = url.searchParams.get('owner')?.trim() ?? '';
  const date = url.searchParams.get('date')?.trim() ?? '';

  const conditions = [];
  const params = [];

  if (owner) {
    conditions.push('b.owner = ?');
    params.push(owner);
  }
  if (date) {
    if (!isValidDate(date)) {
      return send(response, 400, {error: 'Ngày không hợp lệ'});
    }
    conditions.push('b.date = ?');
    params.push(date);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = db
    .prepare(
      `SELECT b.id, b.room_id AS roomId, r.name AS roomName, b.owner, b.title,
              b.date, b.start_time AS startTime, b.end_time AS endTime, b.status
       FROM bookings b
       JOIN rooms r ON r.id = b.room_id
       ${whereClause}
       ORDER BY CASE WHEN b.status = ? THEN 0 ELSE 1 END, b.date ASC, b.start_time ASC, b.id ASC`,
    )
    .all(...params, STATUS_BOOKED);

  return send(response, 200, rows);
};

const handleCreateBooking = async (request, response) => {
  let payload;
  try {
    payload = await readJsonBody(request);
  } catch (error) {
    if (error instanceof Error && error.message === 'PAYLOAD_TOO_LARGE') {
      return send(response, 413, {error: 'Dữ liệu gửi lên quá lớn'});
    }
    return send(response, 400, {error: 'Dữ liệu không hợp lệ'});
  }

  const roomId = Number(payload?.roomId);
  const owner = typeof payload?.owner === 'string' ? payload.owner.trim() : '';
  const title = typeof payload?.title === 'string' ? payload.title.trim() : '';
  const date = typeof payload?.date === 'string' ? payload.date.trim() : '';
  const startTime = typeof payload?.startTime === 'string' ? payload.startTime.trim() : '';
  const endTime = typeof payload?.endTime === 'string' ? payload.endTime.trim() : '';

  if (
    !Number.isInteger(roomId) ||
    roomId <= 0 ||
    !owner ||
    !title ||
    !isValidDate(date) ||
    !isValidTime(startTime) ||
    !isValidTime(endTime) ||
    endTime <= startTime
  ) {
    return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
  }

  const roomExists = db.prepare('SELECT id FROM rooms WHERE id = ?').get(roomId);
  if (!roomExists) {
    return send(response, 400, {error: 'Phòng họp không tồn tại'});
  }

  const clash = db
    .prepare(
      `SELECT id FROM bookings
       WHERE room_id = ? AND date = ? AND status = ? AND start_time < ? AND end_time > ?`,
    )
    .get(roomId, date, STATUS_BOOKED, endTime, startTime);

  if (clash) {
    return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});
  }

  const info = db
    .prepare(
      `INSERT INTO bookings (room_id, owner, title, date, start_time, end_time, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(roomId, owner, title, date, startTime, endTime, STATUS_BOOKED);

  return send(response, 201, {ok: true, id: Number(info.lastInsertRowid), status: STATUS_BOOKED});
};

const handleCancelBooking = (bookingId, response) => {
  const existing = db.prepare('SELECT id, status FROM bookings WHERE id = ?').get(bookingId);
  if (!existing) {
    return send(response, 404, {error: 'Không tìm thấy lịch đặt phòng'});
  }
  if (existing.status === STATUS_CANCELLED) {
    return send(response, 409, {error: 'Lịch này đã được hủy trước đó'});
  }

  db.prepare('UPDATE bookings SET status = ? WHERE id = ?').run(STATUS_CANCELLED, bookingId);
  return send(response, 200, {ok: true, id: bookingId, status: STATUS_CANCELLED});
};

createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://localhost');

    if (request.method === 'GET' && url.pathname === '/api/rooms') {
      return handleGetRooms(url, response);
    }
    if (request.method === 'GET' && url.pathname === '/api/bookings') {
      return handleGetBookings(url, response);
    }
    if (request.method === 'POST' && url.pathname === '/api/bookings') {
      return await handleCreateBooking(request, response);
    }

    const cancelMatch = url.pathname.match(CANCEL_PATH_PATTERN);
    if (request.method === 'PATCH' && cancelMatch) {
      return handleCancelBooking(Number(cancelMatch[1]), response);
    }

    return send(response, 404, {error: 'Không tìm thấy'});
  } catch (error) {
    console.error('Server error:', error);
    return send(response, 500, {error: 'Lỗi hệ thống, vui lòng thử lại'});
  }
}).listen(5191, () => console.log('API: http://localhost:5191'));
