import {useEffect, useState} from 'react';
import DatePicker from './DatePicker.jsx';
import {DEFAULT_BOOKING_DATE, DEFAULT_USER} from './utils/format.js';

export default function BookingForm({initialRoomId = '1', initialDate = DEFAULT_BOOKING_DATE}) {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState({
    roomId: String(initialRoomId),
    owner: DEFAULT_USER,
    title: '',
    date: initialDate,
    startTime: '09:00',
    endTime: '10:00',
  });
  const [status, setStatus] = useState({type: '', text: ''});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      roomId: String(initialRoomId),
      date: initialDate,
    }));
  }, [initialRoomId, initialDate]);

  useEffect(() => {
    let active = true;
    fetch('/api/rooms')
      .then((response) => {
        if (!response.ok) throw new Error('Không thể tải danh sách phòng họp');
        return response.json();
      })
      .then((data) => {
        if (!active) return;
        setRooms(data);
      })
      .catch((error) => {
        if (!active) return;
        setStatus({type: 'error', text: error.message});
      });
    return () => {
      active = false;
    };
  }, []);

  const updateField = (name) => (value) => {
    setForm((prev) => ({...prev, [name]: value}));
  };

  const submit = async (event) => {
    event.preventDefault();
    const trimmedTitle = form.title.trim();
    if (!trimmedTitle) {
      setStatus({type: 'error', text: 'Vui lòng nhập nội dung cuộc họp'});
      return;
    }
    if (!form.date || !form.startTime || !form.endTime || form.endTime <= form.startTime) {
      setStatus({type: 'error', text: 'Giờ kết thúc phải sau giờ bắt đầu'});
      return;
    }

    setSubmitting(true);
    setStatus({type: '', text: ''});
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify({...form, title: trimmedTitle}),
      });
      const result = await response.json();
      if (response.ok) {
        setStatus({type: 'success', text: 'Đã đặt phòng'});
        setForm((prev) => ({...prev, title: ''}));
      } else {
        setStatus({type: 'error', text: result.error || 'Không thể đặt phòng'});
      }
    } catch {
      setStatus({type: 'error', text: 'Không thể kết nối máy chủ, vui lòng thử lại'});
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section aria-labelledby="booking-heading">
      <h1 id="booking-heading" className="page-title">
        Đặt phòng
      </h1>
      <form className="card form-card" onSubmit={submit} noValidate>
        <div className="form-field">
          <label htmlFor="booking-room">Phòng</label>
          <select
            id="booking-room"
            className="form-control"
            value={form.roomId}
            onChange={(event) => updateField('roomId')(event.target.value)}
          >
            {rooms.map((room) => (
              <option key={room.id} value={String(room.id)}>
                {room.name} ({room.capacity} người)
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="booking-title">Nội dung</label>
          <input
            id="booking-title"
            className="form-control"
            type="text"
            placeholder="Ví dụ: Họp kế hoạch tuần"
            value={form.title}
            onChange={(event) => updateField('title')(event.target.value)}
            required
          />
        </div>

        <div className="form-field">
          <span className="field-label">Ngày</span>
          <DatePicker
            id="booking-date"
            className="form-control form-date-picker"
            value={form.date}
            onChange={updateField('date')}
            ariaLabel="Chọn ngày đặt phòng"
          />
        </div>

        <div className="form-row">
          <div className="form-field">
            <label htmlFor="booking-start">Từ</label>
            <input
              id="booking-start"
              className="form-control"
              type="time"
              value={form.startTime}
              onChange={(event) => updateField('startTime')(event.target.value)}
              required
            />
          </div>
          <div className="form-field">
            <label htmlFor="booking-end">Đến</label>
            <input
              id="booking-end"
              className="form-control"
              type="time"
              value={form.endTime}
              onChange={(event) => updateField('endTime')(event.target.value)}
              required
            />
          </div>
        </div>

        <button type="submit" className="btn-primary form-submit" disabled={submitting}>
          {submitting ? 'Đang đặt...' : 'Đặt phòng'}
        </button>

        {status.text && (
          <p
            className={`feedback ${status.type === 'success' ? 'feedback-success' : 'feedback-error'}`}
            role={status.type === 'error' ? 'alert' : 'status'}
          >
            {status.text}
          </p>
        )}
      </form>
    </section>
  );
}
