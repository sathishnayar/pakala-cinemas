import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { supabase } from './supabase';
import './App.css';

const THEATRE_NAMES = {
  1: 'Rama Krishna Deluxe',
  2: 'Srinivasa Theatre',
};

function App() {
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

      const result = Object.entries(grouped).map(
        ([name, movies], index) => ({
          id: index,
          name,
          movies,
        })
      );

      setTheatres(result);
      setLoading(false);
    }

    loadMovies();

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="app">

      {/* NAVBAR */}
      <header className="navbar">
        <a href="#" className="brand">
          <span className="brand-icon">🎬</span>
          <span>PAKALA <b>CINEMAS</b></span>
        </a>

        <nav>
          <a href="#">HOME</a>
          <a href="#theatres">THEATRES</a>
          <a href="#about">ABOUT</a>
        </nav>

        <a href="#theatres" className="nav-button">
          NOW SHOWING
        </a>
      </header>

      {/* HERO */}
      <section className="hero">
        <div className="hero-glow"></div>

        <div className="particles">
          {Array.from({ length: 25 }, (_, index) => (
            <span
              key={`particle-${index}`}
              className="particle"
              style={{
                left: `${(index * 37) % 100}%`,
                animationDelay: `${index * 0.3}s`,
                animationDuration: `${6 + (index % 5)}s`,
              }}
            />
          ))}
        </div>

        <motion.div
          className="hero-content"
          initial={{ opacity: 0, y: 35 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
        >
          <p className="hero-small">
            ✦ WELCOME TO THE WORLD OF ENTERTAINMENT ✦
          </p>

          <h1 className="pakala-title">PAKALA</h1>

          <h2 className="cinemas-title">CINEMAS</h2>

          <div className="hero-line"></div>

          <p className="hero-description">
            YOUR TOWN. YOUR THEATRES. YOUR MOVIES.
          </p>

          <motion.a
            href="#theatres"
            className="explore-button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.96 }}
          >
            EXPLORE MOVIES ↓
          </motion.a>
        </motion.div>

        <div className="scroll-indicator">
          <span></span>
          SCROLL TO EXPLORE
        </div>
      </section>

      {/* THEATRES */}
      <main className="theatres-section" id="theatres">

        <motion.div
          className="section-heading"
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <p className="section-overline">
            NOW SHOWING IN PAKALA
          </p>

          <h2>
            OUR <span>THEATRES</span>
          </h2>

          <p className="section-description">
            Discover the latest movies playing in your town.
          </p>
        </motion.div>

        {loading && (
          <div className="status-message">
            <div className="loader"></div>
            Loading movies...
          </div>
        )}

        {error && (
          <p className="status-message error-message">
            Database error: {error}
          </p>
        )}

        {!loading && !error && theatres.length === 0 && (
          <p className="status-message">
            No movies added yet. Please check back soon!
          </p>
        )}

        <div className="theatres">

          {theatres.map((theatre) => (
            <motion.section
              className="theatre-card"
              key={theatre.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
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

              <div className="movies-grid">

                {theatre.movies.map((movie, movieIndex) => (
                  <motion.article
                    className="movie-card"
                    key={movie.id ?? `${theatre.id}-${movieIndex}`}
                    whileHover={{ y: -8 }}
                    transition={{ duration: 0.3 }}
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
                        🎞️ {movie.language} Movie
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
                              key={`${movie.id ?? movieIndex}-time-${index}`}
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
                ))}

              </div>

            </motion.section>
          ))}

        </div>
      </main>

      {/* ABOUT */}
      <section className="about-section" id="about">

        <motion.div
          className="about-content"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <p>THE MAGIC OF CINEMA</p>

          <h2>
            YOUR TOWN.
            <span> YOUR ENTERTAINMENT.</span>
          </h2>

          <p className="about-description">
            Bringing the magic of cinema closer to you.
            Find movies, theatres and show timings in Pakala
            all in one place.
          </p>
        </motion.div>

      </section>

      {/* FOOTER */}
      <footer className="footer">

        <h2 className="footer-brand">
          🎬 PAKALA <span>CINEMAS</span>
        </h2>

        <p>
          Bringing the magic of cinema closer to you.
        </p>

        <div className="footer-line"></div>

        <small>
          © 2026 PAKALA CINEMAS. ALL RIGHTS RESERVED.
        </small>

        <p className="owner-credit">
          Website Owned &amp; Developed by <strong>SASH</strong>
        </p>
<p className="owner-credit">
  Website Owned &amp; Developed by <strong>SASH</strong>
</p>
      </footer>

    </div>
  );
}

export default App;