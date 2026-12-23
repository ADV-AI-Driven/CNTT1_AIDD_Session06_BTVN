import {useState} from 'react';
import BookingForm from './BookingForm.jsx';
import RoomsView from './RoomsView.jsx';
import MyBookingsView from './MyBookingsView.jsx';
import {DEFAULT_BOOKING_DATE} from './utils/format.js';

const NAV_ITEMS = [
  {key: 'booking', label: 'Đặt phòng'},
  {key: 'rooms', label: 'Phòng họp'},
  {key: 'my-bookings', label: 'Lịch của tôi'},
];

export default function App() {
  const [activeTab, setActiveTab] = useState('booking');
  const [bookingPreset, setBookingPreset] = useState({
    roomId: '1',
    date: DEFAULT_BOOKING_DATE,
  });

  const handleBookRoom = (roomId, date) => {
    setBookingPreset({roomId: String(roomId), date});
    setActiveTab('booking');
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-inner">
          <span className="brand">Đặt phòng họp</span>
          <nav className="nav" aria-label="Điều hướng chính">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  className={`nav-link ${isActive ? 'nav-link-active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => setActiveTab(item.key)}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="main-content">
        {activeTab === 'booking' && (
          <BookingForm
            initialRoomId={bookingPreset.roomId}
            initialDate={bookingPreset.date}
          />
        )}
        {activeTab === 'rooms' && <RoomsView onBookRoom={handleBookRoom} />}
        {activeTab === 'my-bookings' && <MyBookingsView />}
      </main>
    </div>
  );
}
