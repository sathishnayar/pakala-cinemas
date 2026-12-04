import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { supabase } from './supabase';
import Admin from './Admin';
import './App.css';

const THEATRE_NAMES = {
  1: 'Rama Krishna Deluxe',
  2: 'Srinivasa Theatre',
};

function CinemaAnimation() {
  const [showAnimation, setShowAnimation] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowAnimation(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  if (!showAnimation) return null;

  const particles = [];

  // POPCORN
  for (let i = 0; i < 18; i++) {
    const angle = (i * 137.5) * (Math.PI / 180);
    const distance = 120 + (i % 5) * 65;

    particles.push({
      id: `popcorn-${i}`,
      type: 'popcorn',
      emoji: '🍿',
      x: Math.cos(angle) * distance,
      y: Math.sin(angle) * distance,
      delay: (i % 5) * 0.04,
      size: 15 + (i % 4) * 5,
    });
  }

  // MOVIE TICKETS
  for (let i = 0; i < 12; i++) {
    const angle = (i * 137.5 + 30) * (Math.PI / 180);
    const distance = 150 + (i % 4) * 70;

    particles.push({
      id: `ticket-${i}`,
      type: 'ticket',
      emoji: '🎟️',
      x: Math.cos(angle) * distance,
      y: Math.sin(angle) * distance,
      delay: (i % 4) * 0.05,
      size: 20,
    });
  }

  // PAPER CONFETTI
  for (let i = 0; i < 30; i++) {
    const angle = (i * 137.5 + 60) * (Math.PI / 180);
    const distance = 100 + (i % 6) * 65;

    particles.push({
      id: `paper-${i}`,
      type: 'paper',
      x: Math.cos(angle) * distance,
      y: Math.sin(angle) * distance,
      delay: (i % 6) * 0.04,
      size: 1,
    });
  }

  return (
    <div className="party-animation" aria-hidden="true">
      {particles.map((particle) => (
        <span
          key={particle.id}
          className={`party-particle ${particle.type}`}
          style={{
            '--x': `${particle.x}px`,
            '--y': `${particle.y}px`,
            '--delay': `${particle.delay}s`,
            fontSize: `${particle.size}px`,
          }}
        >
          {particle.emoji || ''}
        </span>
      ))}
    </div>
  );
}

function Home() {
  const [theatres, setTheatres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadMovies() {
      setLoading(true);
      setError('');

      const { data, error } = await supabase
        .from('movies')
        .select('*')
        .order('theatre_name');

      if (!active) return;

      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }

      const grouped = {};

      (data || []).forEach((movie) => {
        const theatreName =
          THEATRE_NAMES[movie.theatre_name] ||
          `Theatre ${movie.theatre_name}`;

        if (!grouped[theatreName]) {
          grouped[theatreName] = [];
        }

        grouped[theatreName].push(movie);
      });

      setTheatres(
        Object.entries(grouped).map(([name, movies], index) => ({
          id: index,
          name,
          movies,
        }))
      );

      setLoading(false);
    }

    loadMovies();

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="app">

      <CinemaAnimation />

      {/* NAVBAR */}
      <header className="navbar">
        <a href="#" className="brand">
          <span className="brand-icon">🎬</span>
          <span>
            PAKALA <b>CINEMAS</b>
          </span>
        </a>

        <nav>
          <a href="#">HOME</a>
          <a href="#theatres">THEATRES</a>
          <a href="#about">ABOUT</a>
        </nav>

        <div className="nav-actions">
          <a href="#theatres" className="nav-button">
            NOW SHOWING
          </a>

          <a href="/admin" className="admin-nav-button">
            <span>⚙</span>
            ADMIN PANEL
          </a>
        </div>
      </header>

      {/* HERO */}
      <section className="hero">
        <div className="hero-content">
          <motion.p
            className="hero-subtitle"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            WELCOME TO YOUR LOCAL CINEMA
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            PAKALA <span>CINEMAS</span>
          </motion.h1>

          <motion.p
            className="hero-description"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.7 }}
          >
            Your town. Your theatres. Your movies.
            <br />
            Discover what's playing in Pakala.
          </motion.p>

          <motion.a
            href="#theatres"
            className="hero-button"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            EXPLORE MOVIES →
          </motion.a>
        </div>
      </section>

      {/* THEATRES */}
      <main id="theatres" className="main-content">
        <div className="section-heading">
          <p className="section-subtitle">
            THE BIG SCREEN EXPERIENCE
          </p>

          <h2>NOW SHOWING</h2>

          <div className="heading-line"></div>

          <p>
            Discover the latest movies playing in Pakala.
          </p>
        </div>

        {loading && (
          <div className="status-message">
            <div className="loader"></div>
            <p>Loading movies...</p>
          </div>
        )}

        {error && (
          <div className="error-message">
            Unable to load movies: {error}
          </div>
        )}

        {!loading && !error && theatres.length === 0 && (
          <div className="empty-message">
            <span>🎬</span>
            <h3>No movies available right now</h3>
            <p>Please check again later.</p>
          </div>
        )}

        <div className="theatres">
          {theatres.map((theatre) => (
            <motion.section
              className="theatre-card"
              key={theatre.id}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <div className="theatre-header">
                <div className="theatre-heading">
                  <span className="theatre-icon">🎥</span>

                  <div>
                    <p className="theatre-subtitle">
                      PAKALA CINEMA EXPERIENCE
                    </p>

                    <h2>{theatre.name}</h2>
                  </div>
                </div>

                <span className="live-badge">
                  <span></span>
                  NOW SHOWING
                </span>
              </div>

              <div className="movie-showcase-grid">
                {theatre.movies.map((movie, movieIndex) => (
                  <div
                    className="movie-showcase"
                    key={
                      movie.id ??
                      `${theatre.id}-${movieIndex}`
                    }
                  >
                    {/* MOVIE POSTER */}
                    <motion.article
                      className="movie-card"
                      whileHover={{ y: -5 }}
                      transition={{ duration: 0.25 }}
                    >
                      <div className="poster-container">
                        {movie.poster_url ? (
                          <img
                            src={movie.poster_url}
                            alt={movie.movie_name || 'Movie poster'}
                            className="movie-poster"
                            loading="lazy"
                          />
                        ) : (
                          <div className="movie-poster placeholder-poster">
                            🎬
                          </div>
                        )}

                        <div className="poster-overlay">
                          <span>NOW SHOWING</span>
                        </div>
                      </div>

                      <div className="movie-details">
                        <h3>{movie.movie_name}</h3>

                        <p className="movie-language">
                          🎞️ {movie.language || 'Language not specified'} Movie
                        </p>

                        <div className="movie-divider"></div>

                        <h4>SHOW TIMINGS</h4>

                        <div className="timings">
                          {(movie.show_timings || '')
                            .split(',')
                            .filter((time) => time.trim())
                            .map((time, index) => (
                              <span
                                className="time-button"
                                key={`${movieIndex}-time-${index}`}
                              >
                                {time.trim()}
                              </span>
                            ))}
                        </div>

                        {movie.ticket_price != null && (
                          <div className="ticket-price">
                            <span>TICKET PRICE</span>
                            <strong>₹{movie.ticket_price}</strong>
                          </div>
                        )}
                      </div>
                    </motion.article>

                    {/* MOVIE SPOTLIGHT */}
                    <motion.div
                      className="movie-about"
                      initial={{ opacity: 0, x: 25 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6 }}
                    >
                      <p className="movie-about-label">
                        ✦ MOVIE SPOTLIGHT
                      </p>

                      <h2>{movie.movie_name}</h2>

                      <div className="movie-about-line"></div>

                      <h3>ABOUT THE MOVIE</h3>

                      <p className="movie-synopsis">
                        {movie.description ||
                          `Discover ${movie.movie_name}, now showing at ${theatre.name}, Pakala. Experience the magic of cinema on the big screen.`}
                      </p>

                      <div className="movie-info-grid">
                        {movie.genre && (
                          <div className="movie-info-item">
                            <span>GENRE</span>
                            <strong>{movie.genre}</strong>
                          </div>
                        )}

                        {movie.director && (
                          <div className="movie-info-item">
                            <span>DIRECTOR</span>
                            <strong>{movie.director}</strong>
                          </div>
                        )}

                        {movie.duration && (
                          <div className="movie-info-item">
                            <span>DURATION</span>
                            <strong>{movie.duration}</strong>
                          </div>
                        )}

                        {movie.rating && (
                          <div className="movie-info-item">
                            <span>RATING</span>
                            <strong>⭐ {movie.rating}</strong>
                          </div>
                        )}

                        {movie.language && (
                          <div className="movie-info-item">
                            <span>LANGUAGE</span>
                            <strong>{movie.language}</strong>
                          </div>
                        )}

                        {movie.movie_cast && (
                          <div className="movie-info-item cast-info">
                            <span>CAST</span>
                            <strong>{movie.movie_cast}</strong>
                          </div>
                        )}
                      </div>

                      <div className="movie-about-footer">
                        🎬 NOW PLAYING AT {theatre.name.toUpperCase()}
                      </div>
                    </motion.div>
                  </div>
                ))}
              </div>
            </motion.section>
          ))}
        </div>
      </main>

      {/* ABOUT */}
      <section id="about" className="about-section">
        <p className="section-subtitle">ABOUT US</p>

        <h2>YOUR LOCAL CINEMA GUIDE</h2>

        <p>
          Pakala Cinemas helps you discover the movies playing
          at your local theatres. Check movie details, show timings
          and ticket prices in one place.
        </p>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <h2 className="footer-brand">
          🎬 PAKALA <span>CINEMAS</span>
        </h2>

        <p>Your town. Your theatres. Your movies.</p>

        <div className="footer-divider"></div>

        <p className="footer-credit">
          Developed &amp; Owned by Sash
        </p>

        <p className="footer-copyright">
          © {new Date().getFullYear()} Pakala Cinemas. All rights reserved.
        </p>
      </footer>
    </div>
  );
}

function App() {
  const isAdmin = window.location.pathname === '/admin';

  return isAdmin ? <Admin /> : <Home />;
}

export default App;