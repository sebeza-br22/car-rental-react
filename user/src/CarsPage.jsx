
import { useState } from 'react';
import { Link } from 'react-router-dom';
import '../App.css';

const cars = [
  {
    name: 'Toyota RAV4',
    category: 'SUV',
    price: 50,
    image:
      'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Toyota Land Cruiser',
    category: 'Luxury',
    price: 120,
    image:
      'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Toyota Corolla',
    category: 'Economy',
    price: 30,
    image:
      'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?auto=format&fit=crop&w=900&q=80',
  },
];

export default function CarsPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const filteredCars = cars.filter((car) => {
    const matchesSearch = car.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === 'All' || car.category === category;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="app">
      <header className="navbar">
        <Link className="logo" to="/">
          CARRENT<span>.</span>
        </Link>

        <nav>
          <Link to="/">Home</Link>
          <Link to="/cars">Our Cars</Link>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </nav>

        <Link className="login" to="/cars">
          Find a Car
        </Link>
      </header>

      <section className="hero" id="home">
        <div className="hero-content">
          <span className="eyebrow">YOUR JOURNEY STARTS HERE</span>
          <h1>Find the perfect car for your next journey.</h1>
          <p>
            Comfort, freedom, and reliability. Choose your car
            and let the road lead you somewhere great.
          </p>
          <a className="primary-button" href="#cars">
            Explore Our Cars ↗
          </a>
        </div>
      </section>

      <main>
        <section className="fleet" id="cars">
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
            >
              <option value="All">All</option>
              <option value="Economy">Economy</option>
              <option value="Luxury">Luxury</option>
              <option value="SUV">SUV</option>
            </select>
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

                  <Link
                    className="book-button"
                    to={`/booking?car=${encodeURIComponent(car.name)}&price=${car.price}`}
                  >
                    Book this car →
                  </Link>
                </div>
              </article>
            ))}

            {filteredCars.length === 0 && (
              <p>No cars match your search.</p>
            )}
          </div>
        </section>

        <section className="about" id="about">
          <span className="eyebrow">WHY CARRENT?</span>
          <h2>Your journey. Your freedom.</h2>
          <p>
            Discover convenient car rentals for business,
            family trips, and everyday travel.
          </p>
        </section>

        <section className="contact" id="contact">
          <h2>Ready to hit the road?</h2>
          <p>Contact our team to arrange your next rental.</p>
          <a
            className="primary-button"
            href="mailto:info@carrent.example"
          >
            Contact CarRent
          </a>
        </section>
      </main>

      <footer>© 2026 CarRent. Drive your journey.</footer>
    </div>
  );
}
