import {useEffect, useState} from 'react';
import {
  DEFAULT_USER,
  STATUS_BOOKED,
  STATUS_CANCELLED,
  formatDateVN,
  formatTimeRange,
} from './utils/format.js';

function ConfirmCancelDialog({booking, busy, onCancel, onConfirm}) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !busy) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [busy, onCancel]);

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={() => {
        if (!busy) onCancel();
      }}
    >
      <div
        className="modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cancel-dialog-title"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="cancel-dialog-title" className="modal-title">
          Xác nhận hủy lịch
        </h2>
        <p className="modal-body">
          Bạn có chắc chắn muốn hủy lịch <strong>{booking.title}</strong> tại{' '}
          <strong>{booking.roomName}</strong> ({formatDateVN(booking.date)} ·{' '}
          {formatTimeRange(booking.startTime, booking.endTime)}) không?
        </p>
        <div className="modal-actions">
          <button type="button" className="btn-secondary" onClick={onCancel} disabled={busy}>
            Giữ lại
          </button>
          <button type="button" className="btn-primary" onClick={onConfirm} disabled={busy}>
            {busy ? 'Đang hủy...' : 'Xác nhận hủy'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function MyBookingsView() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [pendingCancel, setPendingCancel] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadBookings = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`/api/bookings?owner=${encodeURIComponent(DEFAULT_USER)}`);
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Không thể tải danh sách lịch đặt phòng');
      }
      setBookings(data);
    } catch (err) {
      setError(err.message || 'Không thể kết nối máy chủ');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const confirmCancel = async () => {
    if (!pendingCancel) return;
    setCancelling(true);
    setError('');
    setFeedback('');

    try {
      const response = await fetch(`/api/bookings/${pendingCancel.id}/cancel`, {
        method: 'PATCH',
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || 'Không thể hủy lịch đặt phòng');
      }
      const cancelledTitle = pendingCancel.title;
      setPendingCancel(null);
      setFeedback(`Đã hủy lịch "${cancelledTitle}".`);
      await loadBookings();
    } catch (err) {
      setError(err.message || 'Không thể kết nối máy chủ');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <section aria-labelledby="my-bookings-heading">
      <h1 id="my-bookings-heading" className="page-title">
        Lịch của tôi
      </h1>

      {feedback && (
        <p className="feedback feedback-success" role="status">
          {feedback}
        </p>
      )}

      {error && (
        <p className="feedback feedback-error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p className="state-message">Đang tải lịch đã đặt...</p>
      ) : bookings.length === 0 ? (
        <p className="state-message">Bạn chưa có lịch đặt phòng nào.</p>
      ) : (
        <div className="card-grid">
          {bookings.map((booking) => {
            const isCancelled = booking.status === STATUS_CANCELLED;
            return (
              <article key={booking.id} className="card item-card">
                <h2 className="card-title">{booking.title}</h2>
                <p className="card-meta">{booking.roomName}</p>
                <p className="card-meta">
                  {formatDateVN(booking.date)} · {formatTimeRange(booking.startTime, booking.endTime)}
                </p>

                <div className="card-status">
                  <span className={`badge ${isCancelled ? 'badge-cancelled' : 'badge-booked'}`}>
                    {isCancelled ? STATUS_CANCELLED : STATUS_BOOKED}
                  </span>
                </div>

                {!isCancelled && (
                  <div className="card-actions">
                    <button
                      type="button"
                      className="btn-cancel"
                      onClick={() => setPendingCancel(booking)}
                    >
                      Hủy lịch
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {pendingCancel && (
        <ConfirmCancelDialog
          booking={pendingCancel}
          busy={cancelling}
          onCancel={() => setPendingCancel(null)}
          onConfirm={confirmCancel}
        />
      )}
    </section>
  );
}
