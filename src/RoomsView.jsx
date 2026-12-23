import {useEffect, useState} from 'react';
import DatePicker from './DatePicker.jsx';
import {DEFAULT_ROOM_VIEW_DATE, formatTimeRange} from './utils/format.js';

export default function RoomsView({onBookRoom}) {
  const [date, setDate] = useState(DEFAULT_ROOM_VIEW_DATE);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!date) return;
    let active = true;
    setLoading(true);
    setError('');

    fetch(`/api/rooms?date=${encodeURIComponent(date)}`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || 'Không thể tải danh sách phòng họp');
        }
        return data;
      })
      .then((data) => {
        if (!active) return;
        setRooms(data);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Không thể kết nối máy chủ');
      })
      .finally(() => {
        if (!active) return;
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [date]);

  return (
    <section aria-labelledby="rooms-heading">
      <h1 id="rooms-heading" className="page-title">
        Phòng họp
      </h1>

      <div className="toolbar">
        <DatePicker
          id="rooms-date-filter"
          className="date-pill"
          prefix="Ngày: "
          value={date}
          onChange={setDate}
          ariaLabel="Chọn ngày xem tình trạng phòng họp"
        />
      </div>

      {error && (
        <p className="feedback feedback-error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p className="state-message">Đang tải danh sách phòng họp...</p>
      ) : rooms.length === 0 ? (
        <p className="state-message">Hiện chưa có phòng họp nào.</p>
      ) : (
        <div className="card-grid">
          {rooms.map((room) => {
            const bookedSlots = room.bookings ?? [];
            return (
              <article key={room.id} className="card item-card">
                <h2 className="card-title">{room.name}</h2>
                <p className="card-meta">Sức chứa: {room.capacity} người</p>

                <div className="card-slots">
                  {bookedSlots.length === 0 ? (
                    <p className="card-slot">Còn trống cả ngày</p>
                  ) : (
                    bookedSlots.map((slot) => (
                      <p key={slot.id} className="card-slot">
                        {formatTimeRange(slot.startTime, slot.endTime)} đã đặt
                      </p>
                    ))
                  )}
                </div>

                <div className="card-actions">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => onBookRoom(room.id, date)}
                  >
                    Đặt phòng này
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
