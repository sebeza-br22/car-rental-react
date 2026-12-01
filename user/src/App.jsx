import { useState } from 'react';
import './App.css';

const cars = [
  {
    name: 'Toyota RAV4',
    category: 'SUV',
    price: 50,
    image: '/images/car3.jpg',
  },
  {
    name: 'Toyota Land Cruiser',
    category: 'Luxury',
    price: 120,
    image: '/images/car2.jpg',
  },
  {
    name: 'Toyota Corolla',
    category: 'Economy',
    price: 30,
    image: '/images/car1.jpg',
  },
];

const today = new Date().toISOString().split('T')[0];

export default function App() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [selectedCar, setSelectedCar] = useState(null);
  const [booking, setBooking] = useState({
    name: '',
    email: '',
    phone: '',
    pickupDate: '',
    returnDate: '',
    location: '',
  });
  const [confirmation, setConfirmation] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('MTN MoMo');
  const [paymentPhone, setPaymentPhone] = useState('');
  const [pendingReservation, setPendingReservation] = useState(null);
  const [page, setPage] = useState('cars');
  const [currentUser, setCurrentUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('carRentCurrentUser') || 'null'); }
    catch { return null; }
  });
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [registerForm, setRegisterForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [authMessage, setAuthMessage] = useState('');


  const filteredCars = cars.filter((car) => {
    const matchesSearch = car.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === 'All' || car.category === category;

    return matchesSearch && matchesCategory;
  });

  const rentalDays =
    booking.pickupDate && booking.returnDate
      ? Math.ceil(
          (new Date(`${booking.returnDate}T00:00:00`) -
            new Date(`${booking.pickupDate}T00:00:00`)) /
            (1000 * 60 * 60 * 24)
        )
      : 0;

  const totalPrice =
    selectedCar && rentalDays > 0
      ? selectedCar.price * rentalDays
      : 0;

  function openBooking(car) {
    if (!currentUser) {
      setSelectedCar(car);
      setAuthMessage('Please log in before booking a car.');
      setPage('login');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setSelectedCar(car);
    setConfirmation('');
    setPendingReservation(null);
    setPaymentPhone('');
    setPaymentMethod('MTN MoMo');
    setPage('booking');
    setBooking({
      name: '',
      email: '',
      phone: '',
      pickupDate: '',
      returnDate: '',
      location: '',
    });

    setTimeout(() => {
      document.getElementById('booking')?.scrollIntoView({
        behavior: 'smooth',
      });
    }, 0);
  }


  function handleLogin(event) {
    event.preventDefault();
    const email = loginForm.email.trim().toLowerCase();
    const password = loginForm.password;
    if (!email || !password) {
      setAuthMessage('Please enter your email and password.');
      return;
    }
    let users = [];
    try {
      users = JSON.parse(localStorage.getItem('carRentUsers') || '[]');
      if (!Array.isArray(users)) users = [];
    } catch {
      users = [];
    }
    const user = users.find((account) =>
      String(account.email || '').toLowerCase() === email &&
      (account.password === password || account.plainPassword === password)
    );
    if (!user) {
      setAuthMessage('Invalid email or password. If you registered on the HTML website, use the same email and password.');
      return;
    }
    const loggedInUser = {
      id: user.id ?? Date.now(),
      name: user.name || user.fullName || email.split('@')[0],
      email: user.email,
      role: user.role || 'customer',
    };
    localStorage.setItem('carRentCurrentUser', JSON.stringify(loggedInUser));
    setCurrentUser(loggedInUser);
    setAuthMessage('');
    setLoginForm({ email: '', password: '' });
    setPage(selectedCar ? 'booking' : 'cars');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleRegister(event) {
    event.preventDefault();
    const name = registerForm.name.trim();
    const email = registerForm.email.trim().toLowerCase();
    const password = registerForm.password;
    if (!name || !email || !password || !registerForm.confirmPassword) {
      setAuthMessage('Please complete all fields.');
      return;
    }
    if (password.length < 6) {
      setAuthMessage('Please use a password with at least 6 characters.');
      return;
    }
    if (password !== registerForm.confirmPassword) {
      setAuthMessage('The passwords do not match.');
      return;
    }
    let users = [];
    try {
      users = JSON.parse(localStorage.getItem('carRentUsers') || '[]');
      if (!Array.isArray(users)) users = [];
    } catch {
      users = [];
    }
    if (users.some((account) => String(account.email || '').toLowerCase() === email)) {
      setAuthMessage('An account with this email already exists. Please log in.');
      return;
    }
    const newUser = { id: Date.now(), name, email, password, role: 'customer' };
    localStorage.setItem('carRentUsers', JSON.stringify([...users, newUser]));
    const loggedInUser = { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role };
    localStorage.setItem('carRentCurrentUser', JSON.stringify(loggedInUser));
    setCurrentUser(loggedInUser);
    setRegisterForm({ name: '', email: '', password: '', confirmPassword: '' });
    setAuthMessage('');
    setPage(selectedCar ? 'booking' : 'cars');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleLogout() {
    localStorage.removeItem('carRentCurrentUser');
    setCurrentUser(null);
    setPage('cars');
    setSelectedCar(null);
    setPendingReservation(null);
    setConfirmation('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleBookingSubmit(event) {
    event.preventDefault();

    if (!selectedCar) return;

    if (rentalDays < 1) {
      setConfirmation('Please choose a return date after your pickup date.');
      return;
    }

    const reservation = {
      reference: `CR-${Date.now().toString().slice(-8)}`,
      car: selectedCar.name,
      dailyRate: selectedCar.price,
      rentalDays,
      totalPrice,
      ...booking,
      status: 'Pending',
      paymentStatus: 'Not paid',
      paymentMethod,
      createdAt: new Date().toISOString(),
    };

    setPendingReservation(reservation);
    setConfirmation('');
    setPage('payment');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleDemoPayment(event) {
    event.preventDefault();
    if (!pendingReservation) return;

    if (!paymentPhone.trim()) {
      setConfirmation('Enter the Mobile Money phone number for this demo.');
      return;
    }

    const completedReservation = {
      ...pendingReservation,
      paymentMethod,
      paymentPhone,
      status: 'Confirmed (Demo)',
      paymentStatus: 'Demo successful — no real money charged',
      paidAt: new Date().toISOString(),
    };

    try {
      const existingBookings = JSON.parse(
        localStorage.getItem('carRentCustomerBookings') || '[]'
      );
      localStorage.setItem(
        'carRentCustomerBookings',
        JSON.stringify([...existingBookings, completedReservation])
      );
    } catch (error) {
      console.error('Could not save demo reservation locally:', error);
      setConfirmation('We could not save this booking in this browser. Please try again.');
      return;
    }

    setPendingReservation(completedReservation);
    setConfirmation('');
    setPage('success');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function closeBooking() {
    setSelectedCar(null);
    setConfirmation('');
    setPendingReservation(null);
    setPaymentPhone('');
    setPage('cars');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div className="app">
      <header className="navbar">
        <a className="logo" href="#home">
          CARRENT<span>.</span>
        </a>

        <nav>
          <a href="#home" onClick={(event) => { event.preventDefault(); setPage('cars'); }}>Home</a>
          <a href="#cars" onClick={(event) => { event.preventDefault(); setPage('cars'); }}>Our Cars</a>
          {currentUser && <span style={{ color: '#e5eaf4', fontSize: 14 }}>Hi, {currentUser.name}</span>}
        </nav>

        {currentUser ? (
          <button type="button" className="login" onClick={handleLogout}>Log out</button>
        ) : (
          <button type="button" className="login" onClick={() => { setAuthMessage(''); setPage('login'); }}>Login</button>
        )}
      </header>

      {(page === 'login' || page === 'register') && (
        <>
          <section className="hero" style={{ minHeight: 230 }}>
            <div className="hero-content">
              <span className="eyebrow">CARRENT ACCOUNT</span>
              <h1 style={{ fontSize: 42 }}>{page === 'login' ? 'Welcome Back' : 'Create Account'}</h1>
              <p>{page === 'login' ? 'Log in to continue with your CarRent booking.' : 'Register to book cars and manage your reservations.'}</p>
            </div>
          </section>
          <section className="fleet">
            <form className="booking-form" onSubmit={page === 'login' ? handleLogin : handleRegister}>
              <h2 style={{ gridColumn: '1 / -1', marginTop: 0 }}>{page === 'login' ? 'Login' : 'Register'}</h2>
              {page === 'register' && <label>Full name<input required value={registerForm.name} onChange={(e) => setRegisterForm({ ...registerForm, name: e.target.value })} placeholder="Enter your full name" /></label>}
              <label>Email address<input required type="email" autoComplete="email" value={page === 'login' ? loginForm.email : registerForm.email} onChange={(e) => page === 'login' ? setLoginForm({ ...loginForm, email: e.target.value }) : setRegisterForm({ ...registerForm, email: e.target.value })} placeholder="you@example.com" /></label>
              <label>Password<input required type="password" autoComplete={page === 'login' ? 'current-password' : 'new-password'} value={page === 'login' ? loginForm.password : registerForm.password} onChange={(e) => page === 'login' ? setLoginForm({ ...loginForm, password: e.target.value }) : setRegisterForm({ ...registerForm, password: e.target.value })} placeholder={page === 'login' ? 'Enter your password' : 'Create a password (6+ characters)'} /></label>
              {page === 'register' && <label>Confirm password<input required type="password" autoComplete="new-password" value={registerForm.confirmPassword} onChange={(e) => setRegisterForm({ ...registerForm, confirmPassword: e.target.value })} placeholder="Confirm your password" /></label>}
              {authMessage && <p className="demo-notice" role="alert" style={{ gridColumn: '1 / -1' }}>{authMessage}</p>}
              <div className="booking-actions">
                <button className="primary-button" type="submit">{page === 'login' ? 'Login' : 'Create Account'}</button>
                <button className="cancel-button" type="button" onClick={() => { setAuthMessage(''); setPage('cars'); }}>Back to cars</button>
              </div>
              <p style={{ gridColumn: '1 / -1', textAlign: 'center' }}>
                {page === 'login' ? "Don't have an account? " : 'Already have an account? '}
                <button type="button" style={{ border: 0, background: 'none', color: '#2563eb', fontWeight: 700, cursor: 'pointer' }} onClick={() => { setAuthMessage(''); setPage(page === 'login' ? 'register' : 'login'); }}>
                  {page === 'login' ? 'Register here' : 'Login here'}
                </button>
              </p>
              <p style={{ gridColumn: '1 / -1', fontSize: 12, color: '#667085' }}>
                Local demo only: this form uses the browser's local storage. For secure real accounts, connect it to your PHP/MySQL API.
              </p>
            </form>
          </section>
        </>
      )}

      {page === 'cars' && <section className="hero" id="home">
        <div className="hero-content">
          <span className="eyebrow">
            YOUR JOURNEY STARTS HERE
          </span>

          <h1>Find the perfect car for your next journey.</h1>

          <p>
            Comfort, freedom, and reliability. Choose your car
            and let the road lead you somewhere great.
          </p>

          <a className="primary-button" href="#cars">
            Explore Our Cars ↗
          </a>
        </div>
      </section>}

      <main>
        {page === 'cars' && <section className="fleet" id="cars">
          <div className="section-heading">
            <div>
              <span className="eyebrow">OUR FLEET</span>
              <h2>Choose your ride</h2>
              <p>Find a car that fits your journey and budget.</p>
            </div>
          </div>

          <div className="filters">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search cars..."
              aria-label="Search cars"
            />

            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              aria-label="Filter by category"
            >
              <option value="All">All Categories</option>
              <option value="Economy">Economy</option>
              <option value="Luxury">Luxury</option>
              <option value="SUV">SUV</option>
            </select>

            <button
              type="button"
              className="primary-button"
              onClick={() => {
                setSearch('');
                setCategory('All');
              }}
            >
              Clear filters
            </button>
          </div>

          <div className="car-grid">
            {filteredCars.map((car) => (
              <article className="car-card" key={car.name}>
                <img src={car.image} alt={car.name} />

                <div className="car-info">
                  <span className="category">{car.category}</span>
                  <h3>{car.name}</h3>

                  <div className="price">
                    ${car.price}
                    <small> / day</small>
                  </div>

                  <button
                    type="button"
                    className="book-button"
                    onClick={() => openBooking(car)}
                  >
                    Book this car →
                  </button>
                </div>
              </article>
            ))}

            {filteredCars.length === 0 && (
              <p>No cars match your search. Try another name or category.</p>
            )}
          </div>
        </section>}

        {page === 'booking' && selectedCar && (
          <section className="fleet" id="booking">
            <div className="section-heading">
              <div>
                <span className="eyebrow">RESERVATION</span>
                <h2>Book your {selectedCar.name}</h2>
                <p>
                  Daily rate: ${selectedCar.price}. Complete the form
                  to save your booking request.
                </p>
              </div>
            </div>

            {confirmation && <p className="demo-notice" role="alert">{confirmation}</p>}
            <form className="booking-form" onSubmit={handleBookingSubmit}>
                <label>
                  Full name
                  <input
                    required
                    value={booking.name}
                    onChange={(event) =>
                      setBooking({ ...booking, name: event.target.value })
                    }
                    placeholder="Enter your full name"
                  />
                </label>

                <label>
                  Email address
                  <input
                    required
                    type="email"
                    value={booking.email}
                    onChange={(event) =>
                      setBooking({ ...booking, email: event.target.value })
                    }
                    placeholder="you@example.com"
                  />
                </label>

                <label>
                  Phone number
                  <input
                    required
                    type="tel"
                    value={booking.phone}
                    onChange={(event) =>
                      setBooking({ ...booking, phone: event.target.value })
                    }
                    placeholder="Enter your phone number"
                  />
                </label>

                <label>
                  Pickup location
                  <input
                    required
                    value={booking.location}
                    onChange={(event) =>
                      setBooking({ ...booking, location: event.target.value })
                    }
                    placeholder="Where will you pick up the car?"
                  />
                </label>

                <label>
                  Pickup date
                  <input
                    required
                    type="date"
                    min={today}
                    value={booking.pickupDate}
                    onChange={(event) =>
                      setBooking({
                        ...booking,
                        pickupDate: event.target.value,
                        returnDate:
                          booking.returnDate &&
                          booking.returnDate <= event.target.value
                            ? ''
                            : booking.returnDate,
                      })
                    }
                  />
                </label>

                <label>
                  Return date
                  <input
                    required
                    type="date"
                    min={booking.pickupDate || today}
                    value={booking.returnDate}
                    onChange={(event) =>
                      setBooking({ ...booking, returnDate: event.target.value })
                    }
                  />
                </label>

                <div className="booking-total">
                  <span>Estimated total</span>
                  <strong>
                    ${totalPrice.toLocaleString('en-US')}
                  </strong>
                  <small>
                    {rentalDays > 0
                      ? `${rentalDays} rental day(s)`
                      : 'Select valid pickup and return dates'}
                  </small>
                </div>

                <div className="booking-actions">
                  <button type="submit" className="primary-button">
                    Submit booking request
                  </button>

                  <button
                    type="button"
                    className="cancel-button"
                    onClick={closeBooking}
                  >
                    Cancel
                  </button>
                </div>
            </form>
          </section>
        )}

        {page === 'payment' && pendingReservation && (
          <section className="fleet" id="payment">
            <div className="section-heading">
              <span className="eyebrow">DEMO CHECKOUT</span>
              <h2>Mobile Money payment</h2>
              <p>Choose MTN MoMo or Airtel Money to simulate payment for your booking.</p>
            </div>
            <form className="payment-page" onSubmit={handleDemoPayment}>
              <h2>Booking summary</h2>
              <div className="success-details">
                <div><strong>Car:</strong> {pendingReservation.car}</div>
                <div><strong>Reference:</strong> {pendingReservation.reference}</div>
                <div><strong>Rental period:</strong> {pendingReservation.rentalDays} day(s)</div>
                <div><strong>Total:</strong> ${Number(pendingReservation.totalPrice).toLocaleString('en-US')}</div>
              </div>
              <p><strong>Select payment method</strong></p>
              <div className="payment-methods">
                <button type="button" className={`payment-method ${paymentMethod === 'MTN MoMo' ? 'selected' : ''}`} aria-pressed={paymentMethod === 'MTN MoMo'} onClick={() => setPaymentMethod('MTN MoMo')}>
                  <strong>MTN MoMo</strong><br /><span>MTN Mobile Money</span>
                </button>
                <button type="button" className={`payment-method ${paymentMethod === 'Airtel Money' ? 'selected' : ''}`} aria-pressed={paymentMethod === 'Airtel Money'} onClick={() => setPaymentMethod('Airtel Money')}>
                  <strong>Airtel Money</strong><br /><span>Airtel mobile wallet</span>
                </button>
              </div>
              <label>Mobile Money phone number
                <input type="tel" required value={paymentPhone} onChange={(event) => setPaymentPhone(event.target.value)} placeholder="e.g. 078 000 0000" />
              </label>
              <div className="demo-notice"><strong>Demo only:</strong> this simulates a successful payment in your browser. It does not contact MTN or Airtel and does not charge real money.</div>
              {confirmation && <p role="alert">{confirmation}</p>}
              <div className="booking-actions">
                <button type="submit" className="primary-button">Confirm demo payment</button>
                <button type="button" className="cancel-button" onClick={() => { setConfirmation(''); setPage('booking'); }}>Back to booking</button>
              </div>
            </form>
          </section>
        )}

        {page === 'success' && pendingReservation && (
          <section className="success-page" role="status">
            <div className="success-icon">✓</div>
            <span className="eyebrow">BOOKING COMPLETE</span>
            <h2>Booking successful!</h2>
            <p>Your booking has been saved and the demo payment was marked successful.</p>
            <div className="success-details">
              <div><strong>Booking reference:</strong> {pendingReservation.reference}</div>
              <div><strong>Car:</strong> {pendingReservation.car}</div>
              <div><strong>Customer:</strong> {pendingReservation.name}</div>
              <div><strong>Rental dates:</strong> {pendingReservation.pickupDate} to {pendingReservation.returnDate}</div>
              <div><strong>Payment method:</strong> {pendingReservation.paymentMethod}</div>
              <div><strong>Payment phone:</strong> {pendingReservation.paymentPhone}</div>
              <div><strong>Total:</strong> ${Number(pendingReservation.totalPrice).toLocaleString('en-US')}</div>
              <div><strong>Payment status:</strong> Demo successful — no real money charged</div>
            </div>
            <div className="booking-actions" style={{ justifyContent: 'center' }}>
              <button type="button" className="primary-button" onClick={closeBooking}>Back to cars</button>
            </div>
          </section>
        )}

        {page === 'cars' && <section className="about" id="about">
          <span className="eyebrow">WHY CARRENT?</span>
          <h2>Your journey. Your freedom.</h2>
          <p>
            Discover convenient car rentals for business,
            family trips, and everyday travel.
          </p>
          <a className="primary-button" href="#cars">
            Browse available cars
          </a>
        </section>}

        {page === 'cars' && <section className="contact" id="contact">
          <h2>Ready to hit the road?</h2>
          <p>Choose your car above to start a booking request.</p>
          <a className="primary-button" href="#cars">
            Find your car
          </a>
        </section>}
      </main>

      <footer>© 2026 CarRent. Drive your journey.</footer>
    </div>
  );
}