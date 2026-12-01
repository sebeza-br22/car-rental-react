import React, { useEffect, useMemo, useState } from 'react';

import { getCars } from './api.js';



const starterCars = [

  { id: 'corolla', name: 'Toyota Corolla', image: 'images/car1.jpg', category: 'Economy', price: 40, transmission: 'Automatic', seats: '5 Seats', fuel: 'Petrol', description: 'Reliable, comfortable and fuel-efficient.', available: true },

  { id: 'bmw', name: 'BMW 3 Series', image: 'images/car2.jpg', category: 'Luxury', price: 60, transmission: 'Automatic', seats: '5 Seats', fuel: 'Petrol', description: 'A stylish, comfortable car with excellent performance.', available: true },

  { id: 'rav4', name: 'Toyota RAV4', image: 'images/car3.jpg', category: 'SUV', price: 55, transmission: 'Automatic', seats: '5 Seats', fuel: 'Petrol', description: 'A spacious and versatile SUV for city and family trips.', available: true }

];

const read = (key, fallback) => { try { const value = JSON.parse(localStorage.getItem(key)); return value ?? fallback; } catch { return fallback; } };

const money = value => '$' + (Number(value) || 0).toLocaleString('en-US');



function CarForm({ initial, onSave, onClose }) {

  const [form, setForm] = useState(initial || { name:'', image:'images/car4.jpg', category:'SUV', price:'', transmission:'Automatic', seats:'5 Seats', fuel:'Petrol', description:'', available:true });

  const update = e => setForm({ ...form, [e.target.name]: e.target.value });

  function submit(e) {

    e.preventDefault();

    if (!form.name.trim() || !form.image.trim() || !form.category.trim() || !Number.isFinite(Number(form.price)) || Number(form.price) <= 0) return;

    onSave({ ...form, id: initial?.id || `${form.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'') || 'car'}-${Date.now().toString(36)}`, name:form.name.trim(), price:Number(form.price), available: initial ? form.available : true });

  }

  return <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}><form className="modal" onSubmit={submit}>

    <div className="modal-heading"><div><span className="eyebrow">FLEET MANAGEMENT</span><h2>{initial ? 'Edit car' : 'Add a car'}</h2></div><button className="icon-button" type="button" onClick={onClose} aria-label="Close">×</button></div>

    <label>Car name<input name="name" value={form.name} onChange={update} required placeholder="e.g. Honda CR-V" /></label>

    <div className="form-grid"><label>Daily price ($)<input name="price" type="number" min="1" step="1" value={form.price} onChange={update} required /></label><label>Category<select name="category" value={form.category} onChange={update}><option>Economy</option><option>Luxury</option><option>SUV</option><option>Van</option></select></label></div>

    <label>Image path<input name="image" value={form.image} onChange={update} required placeholder="images/car4.jpg" /><small>Use an image path from your project's public/images folder.</small></label>

    <div className="form-grid"><label>Transmission<input name="transmission" value={form.transmission} onChange={update} required /></label><label>Seats<input name="seats" value={form.seats} onChange={update} required /></label></div>

    <label>Fuel type<input name="fuel" value={form.fuel} onChange={update} required /></label><label>Description<textarea name="description" value={form.description} onChange={update} rows="3" /></label>

    <div className="modal-actions"><button className="button button-light" type="button" onClick={onClose}>Cancel</button><button className="button button-primary" type="submit">{initial ? 'Save changes' : 'Add car'}</button></div>

  </form></div>;

}



export default function App() {

  const [user] = useState(() => read('carRentCurrentUser', null));

  const [users, setUsers] = useState(() => read('carRentUsers', []));

  const [bookings, setBookings] = useState(() => read('carRentBookings', []));

  const [cars, setCars] = useState(() => { const saved = read('carRentCars', null); return Array.isArray(saved) ? saved : starterCars; });

  // Load the car list from the MySQL-backed PHP API.
  useEffect(() => {
    let cancelled = false;

    async function loadCars() {
      try {
        const databaseCars = await getCars();
        if (!cancelled) {
          setCars(databaseCars);
        }
      } catch (error) {
        console.error('Could not load cars from the database:', error);
        if (!cancelled) {
          setNotice('Could not load cars from the database. Showing saved cars instead.');
        }
      }
    }

    loadCars();
    return () => {
      cancelled = true;
    };
  }, []);


  const [query, setQuery] = useState('');

  const [status, setStatus] = useState('all');

  const [carModal, setCarModal] = useState(null);

  const [notice, setNotice] = useState('');

  const [active, setActive] = useState('overview');



  useEffect(() => { if (!Array.isArray(read('carRentCars', null))) localStorage.setItem('carRentCars', JSON.stringify(cars)); }, []);

  useEffect(() => { localStorage.setItem('carRentCars', JSON.stringify(cars)); }, [cars]);

  useEffect(() => { localStorage.setItem('carRentBookings', JSON.stringify(bookings)); }, [bookings]);



  const filteredBookings = useMemo(() => bookings.filter(b => {

    const text = [b.reference, b.fullName, b.email, b.selectedCar, b.carName, b.id].filter(Boolean).join(' ').toLowerCase();

    const state = String(b.status || b.paymentStatus || (b.paid ? 'Paid' : 'Pending')).toLowerCase();

    return text.includes(query.toLowerCase()) && (status === 'all' || state === status.toLowerCase());

  }), [bookings, query, status]);



  if (!user || user.role !== 'admin') {

    return <main className="auth-message"><div className="auth-mark">CR</div><h1>Admin sign-in required</h1><p>Sign in with your CarRent administrator account to open this dashboard.</p><button className="button button-primary" onClick={() => { window.location.href = '/admin-login.html'; }}>Go to admin login</button><small>If your login page is outside this React project, copy it into the <code>public</code> folder first.</small></main>;

  }



  const customers = users.filter(u => u.role !== 'admin');

  const paidBookings = bookings.filter(b => String(b.status || b.paymentStatus || '').toLowerCase() === 'paid' || b.paid === true);

  const revenue = paidBookings.reduce((sum, b) => sum + (Number(b.total ?? b.totalPrice ?? b.amount) || 0), 0);

  const saveCar = car => { setCars(old => { const exists = old.some(item => item.id === car.id); return exists ? old.map(item => item.id === car.id ? car : item) : [...old, car]; }); setCarModal(null); setNotice(carModal?.id ? 'Car details updated.' : 'Car added to your fleet.'); };

  const toggleCar = car => { setCars(old => old.map(item => item.id === car.id ? { ...item, available: item.available === false } : item)); setNotice(`${car.name} availability updated.`); };

  const removeCar = car => { if (window.confirm(`Delete ${car.name}? This removes it from the car list saved in this browser.`)) { setCars(old => old.filter(item => item.id !== car.id)); setNotice(`${car.name} deleted.`); } };

  const removeBooking = booking => { const ref = booking.reference || booking.id; if (window.confirm(`Delete booking ${ref || ''}?`)) setBookings(old => old.filter(item => item !== booking)); };

  const logout = () => { localStorage.removeItem('carRentCurrentUser'); window.location.href = '/admin-login.html'; };



  return <div className="app-shell">

    <aside className="sidebar"><a className="brand" href="#overview"><span className="brand-symbol">CR</span><span>CarRent<small>ADMIN CONSOLE</small></span></a><div className="side-label">WORKSPACE</div><nav className="side-nav">

      {[['overview','▦','Overview'],['cars','▣','Car management'],['bookings','▤','Bookings'],['customers','♙','Customers']].map(([id,icon,label]) => <button key={id} className={active===id?'nav-item selected':'nav-item'} onClick={() => {setActive(id); document.getElementById(id)?.scrollIntoView({behavior:'smooth',block:'start'});}}><span>{icon}</span>{label}{id==='bookings' && bookings.length>0 && <b>{bookings.length}</b>}</button>)}

    </nav><div className="sidebar-bottom"><div className="avatar">{(user.name || 'A').slice(0,1).toUpperCase()}</div><div className="profile"><strong>{user.name || 'Administrator'}</strong><small>Administrator</small></div><button className="logout-button" onClick={logout} title="Log out">↗</button></div></aside>

    <main className="main-content" id="overview"><header className="topbar"><div className="breadcrumb">CarRent <span>/</span> Admin</div><div className="topbar-right"><span className="live-dot"/> Local dashboard <div className="avatar avatar-small">{(user.name || 'A').slice(0,1).toUpperCase()}</div></div></header>

      <section className="page-heading"><div><span className="eyebrow">YOUR BUSINESS AT A GLANCE</span><h1>Admin dashboard</h1><p>Manage your fleet, customer bookings, and business activity.</p></div><button className="button button-primary" onClick={() => setCarModal({mode:'add'})}>＋ Add new car</button></section>

      {notice && <div className="notice" role="status"><span>✓</span>{notice}<button onClick={() => setNotice('')} aria-label="Dismiss">×</button></div>}

      <section className="stats-grid" aria-label="Business statistics">

        <Stat icon="▤" label="Total bookings" value={bookings.length} note="All reservations"/><Stat icon="♙" label="Customers" value={customers.length} note="Registered customers"/><Stat icon="$" label="Paid revenue" value={money(revenue)} note={`${paidBookings.length} paid booking${paidBookings.length===1?'':'s'}`}/><Stat icon="▣" label="Cars in fleet" value={cars.length} note={`${cars.filter(c=>c.available!==false).length} currently available`}/>

      </section>

      <section className="section-card" id="cars"><div className="section-heading"><div><span className="eyebrow">FLEET</span><h2>Car management</h2><p>Add, update availability, edit details, or remove a vehicle.</p></div><button className="button button-outline" onClick={() => setCarModal({mode:'add'})}>＋ Add car</button></div>

        {cars.length===0 ? <div className="empty-state"><div className="empty-icon">▣</div><h3>Your fleet is empty</h3><p>Add your first car to start building your fleet.</p><button className="button button-primary" onClick={() => setCarModal({mode:'add'})}>Add your first car</button></div> : <div className="car-grid">{cars.map(car => <article className="car-card" key={car.id}><div className="car-image-wrap"><img src={car.image} alt={car.name} onError={e => {e.currentTarget.style.visibility='hidden'; e.currentTarget.parentElement.classList.add('image-missing');}}/><span className={car.available===false?'status-pill unavailable':'status-pill available'}><i/>{car.available===false?'Unavailable':'Available'}</span><span className="category-pill">{car.category || 'Car'}</span></div><div className="car-body"><div className="car-title-row"><h3>{car.name}</h3><div className="car-price">{money(car.price)}<small>/day</small></div></div><div className="spec-list"><span>⚙ {car.transmission || '—'}</span><span>♙ {car.seats || '—'}</span><span>⛽ {car.fuel || '—'}</span></div><p className="car-description">{car.description || 'No description provided.'}</p><div className="car-actions"><button className="button button-light" onClick={() => setCarModal(car)}>Edit</button><button className={car.available===false?'button button-available':'button button-unavailable'} onClick={() => toggleCar(car)}>{car.available===false?'Mark available':'Mark unavailable'}</button><button className="button button-delete" onClick={() => removeCar(car)}>Delete</button></div></div></article>)}</div>}

      </section>

      <section className="section-card" id="bookings"><div className="section-heading"><div><span className="eyebrow">RESERVATIONS</span><h2>Booking management</h2><p>Search reservations and filter by payment status.</p></div><span className="count-chip">{filteredBookings.length} results</span></div><div className="table-controls"><div className="search-field"><span>⌕</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search customer, car or reference…" aria-label="Search bookings"/></div><select value={status} onChange={e=>setStatus(e.target.value)} aria-label="Filter booking status"><option value="all">All statuses</option><option value="paid">Paid</option><option value="pending">Pending</option></select></div><div className="table-scroll"><table><thead><tr><th>Reference</th><th>Customer</th><th>Car</th><th>Dates</th><th>Total</th><th>Status</th><th>Action</th></tr></thead><tbody>{filteredBookings.map((b,i)=>{const state=String(b.status||b.paymentStatus||(b.paid?'Paid':'Pending'));return <tr key={b.reference||b.id||i}><td><strong>{b.reference||b.id||`Booking ${i+1}`}</strong></td><td>{b.fullName||b.name||'—'}<small className="cell-sub">{b.email||''}</small></td><td>{b.selectedCar||b.carName||b.car||'—'}</td><td>{b.pickupDate||b.startDate||'—'}<small className="cell-sub">to {b.returnDate||b.endDate||'—'}</small></td><td>{money(b.total??b.totalPrice??b.amount)}</td><td><span className={state.toLowerCase()==='paid'?'table-status paid':'table-status pending'}>{state}</span></td><td><button className="text-danger" onClick={()=>removeBooking(b)}>Delete</button></td></tr>})}{filteredBookings.length===0&&<tr><td colSpan="7"><div className="table-empty">No bookings match your search.</div></td></tr>}</tbody></table></div></section>

      <section className="section-card" id="customers"><div className="section-heading"><div><span className="eyebrow">PEOPLE</span><h2>Customer management</h2><p>Registered accounts saved in this browser.</p></div><span className="count-chip">{customers.length} customers</span></div><div className="table-scroll"><table><thead><tr><th>Customer</th><th>Email</th><th>Customer ID</th><th>Bookings</th><th>Role</th></tr></thead><tbody>{customers.map((c,i)=>{const count=bookings.filter(b=>(b.email||'').toLowerCase()===(c.email||'').toLowerCase()).length;return <tr key={c.id||c.email||i}><td><div className="customer-name"><span className="customer-avatar">{(c.name||c.fullName||'?').slice(0,1).toUpperCase()}</span><strong>{c.name||c.fullName||'Customer'}</strong></div></td><td>{c.email||'—'}</td><td>{c.id||c.userId||'—'}</td><td>{count}</td><td><span className="role-pill">Customer</span></td></tr>})}{customers.length===0&&<tr><td colSpan="5"><div className="table-empty">No customers registered yet.</div></td></tr>}</tbody></table></div></section>

      <footer className="footer">© 2026 CarRent <span>Admin dashboard · Prototype using browser storage</span></footer>

    </main>

    {carModal && <CarForm initial={carModal.mode==='add'?null:carModal} onSave={saveCar} onClose={() => setCarModal(null)}/>}

  </div>;

}

function Stat({icon,label,value,note}) { return <article className="stat-card"><div className="stat-icon">{icon}</div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-note">{note}</div></article>; }
