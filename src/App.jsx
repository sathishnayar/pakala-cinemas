import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { supabase } from './supabase';
import './App.css';

function App() {
  const [theatres, setTheatres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const particles = Array.from({ length: 25 }, (_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    delay: `${Math.random() * 8}s`,
    duration: `${5 + Math.random() * 10}s`,
    size: `${2 + Math.random() * 4}px`
  }));

  useEffect(() => {
    async function loadMovies() {
      const { data, error } = await supabase
        .from('movies')
        .select('*')
        .order('theatre_name');

      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }

      const theatreNames = {
        1: 'Rama Krishna Deluxe',
        2: 'Srinivasa Theatre'
      };

      const grouped = {};

      data.forEach((movie) => {
        const theatreName =
          theatreNames[movie.theatre_name] ||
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
          movies
        }))
      );

      setLoading(false);
    }

    loadMovies();
  }, []);

  return (
    <div className="app">

      {/* NAVBAR */}
      <header className="navbar">
        <h2>🎬 PAKALA CINEMAS</h2>
        <span>YOUR LOCAL MOVIE GUIDE</span>
      </header>

      {/* HERO SECTION */}
      <section className="hero">

        <div className="particles">
          {particles.map((particle) => (
            <span
              key={particle.id}
              className="particle"
              style={{
                left: particle.left,
                animationDelay: particle.delay,
                animationDuration: particle.duration,
                width: particle.size,
                height: particle.size
              }}
            />
          ))}
        </div>

        <div className="light-beam beam-one"></div>
        <div className="light-beam beam-two"></div>

        <motion.div
          className="hero-content"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2 }}
        >
          <p className="hero-small">
            WELCOME TO THE WORLD OF ENTERTAINMENT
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
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
          >
            EXPLORE MOVIES ↓
          </motion.a>
        </motion.div>

        <div className="scroll-indicator">
          <span></span>
          SCROLL TO EXPLORE
        </div>
      </section>

      {/* THEATRES SECTION */}
      <main className="theatres-section" id="theatres">

        <motion.div
          className="section-heading"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <p>NOW SHOWING IN PAKALA</p>
          <h2>OUR THEATRES</h2>
        </motion.div>

        {loading && <p>Loading movies...</p>}

        {error && <p>Database error: {error}</p>}

        {!loading && !error && theatres.length === 0 && (
          <p>No movies added yet. Please check back soon!</p>
        )}

        <div className="theatres">
          {theatres.map((theatre, theatreIndex) => (
            <motion.section
              className="theatre-card"
              key={theatre.id}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.7,
                delay: theatreIndex * 0.2
              }}
            >
              <div className="theatre-header">
                <span className="theatre-icon">🎥</span>

                <h2>{theatre.name}</h2>

                <span className="live-badge">
                  NOW SHOWING
                </span>
              </div>

              {theatre.movies.map((movie) => (
                <motion.div
                  className="movie-card"
                  key={movie.id}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6 }}
                >
                  <div className="poster-container">
                    {movie.poster_url ? (
                      <img
                        src={movie.poster_url}
                        alt={movie.movie_name}
                        className="movie-poster"
                      />
                    ) : (
                      <div className="movie-poster placeholder-poster">
                        🎬
                      </div>
                    )}
                  </div>

                  <div className="movie-details">

                    <h3>{movie.movie_name}</h3>

                    <p className="movie-language">
                      🎞️ {movie.language} Movie
                    </p>

                    <div className="divider"></div>

                    <h4>SHOW TIMINGS</h4>

                    <div className="timings">
                      {(movie.show_timings || '')
                        .split(',')
                        .map((time, index) => (
                          <motion.span
                            className="time-button"
                            key={index}
                            whileHover={{
                              scale: 1.08,
                              y: -3
                            }}
                          >
                            {time.trim()}
                          </motion.span>
                        ))}
                    </div>

                    {movie.ticket_price != null && (
                      <p className="movie-language">
                        🎟️ Ticket Price: ₹{movie.ticket_price}
                      </p>
                    )}

                  </div>
                </motion.div>
              ))}
            </motion.section>
          ))}
        </div>
      </main>

      {/* FOOTER */}
      <footer>
        <h2>🎬 PAKALA CINEMAS</h2>

        <p>
          Bringing the magic of cinema closer to you.
        </p>

        <div className="footer-line"></div>

        <small>
          © 2026 PAKALA CINEMAS | MADE FOR MOVIE LOVERS 🍿
        </small>
      </footer>

    </div>
  );
}

export default App;