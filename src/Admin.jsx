import { useEffect, useState } from 'react';
import { supabase } from './supabase';
import './Admin.css';

function Admin() {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [movies, setMovies] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [form, setForm] = useState({});

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [loginLoading, setLoginLoading] = useState(false);
  const [moviesLoading, setMoviesLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState('');

  // AUTHENTICATION
  useEffect(() => {
    let mounted = true;

    async function checkSession() {
      try {
        const { data, error } = await supabase.auth.getSession();

        if (!mounted) return;

        if (error) {
          setMessage(error.message);
        }

        setSession(data?.session || null);
      } catch (error) {
        if (mounted) setMessage(error.message);
      } finally {
        if (mounted) setAuthLoading(false);
      }
    }

    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (mounted) {
        setSession(newSession);
        setMessage('');
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // LOAD MOVIES AFTER LOGIN
  useEffect(() => {
    if (session) {
      loadMovies();
    } else {
      setMovies([]);
      setSelectedMovie(null);
    }
  }, [session]);

  // LOGIN
  async function login(e) {
    e.preventDefault();

    setLoginLoading(true);
    setMessage('');

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setMessage(error.message);
      }
    } catch (error) {
      setMessage(error.message || 'Unable to connect to Supabase.');
    } finally {
      setLoginLoading(false);
    }
  }

  // LOGOUT
  async function logout() {
    setMessage('');

    const { error } = await supabase.auth.signOut();

    if (error) {
      setMessage(error.message);
      return;
    }

    setSession(null);
    setMovies([]);
    setSelectedMovie(null);
    setForm({});
  }

  // FETCH MOVIES
  async function loadMovies() {
    setMoviesLoading(true);
    setMessage('');

    try {
      const { data, error } = await supabase
        .from('movies')
        .select('*')
        .order('theatre_name');

      if (error) {
        setMessage('Movie loading failed: ' + error.message);
        return;
      }

      setMovies(data || []);
    } catch (error) {
      setMessage('Error: ' + error.message);
    } finally {
      setMoviesLoading(false);
    }
  }

  // SELECT MOVIE
  function selectMovie(movie) {
    setSelectedMovie(movie);

    setForm({
      description: movie.description || '',
      genre: movie.genre || '',
      director: movie.director || '',
      duration: movie.duration || '',
      rating: movie.rating || '',
      movie_cast: movie.movie_cast || '',
      poster_url: movie.poster_url || '',
      language: movie.language || '',
      show_timings: Array.isArray(movie.show_timings)
        ? movie.show_timings.join(', ')
        : movie.show_timings || '',
      ticket_price: movie.ticket_price ?? '',
    });

    setMessage('');
  }

  // FORM CHANGES
  function handleChange(e) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // SAVE MOVIE
  async function saveMovie(e) {
    e.preventDefault();

    if (!selectedMovie) return;

    setSaving(true);
    setMessage('');

    try {
      const updatedMovie = {
        description: form.description,
        genre: form.genre,
        director: form.director,
        duration: form.duration,
        rating: form.rating,
        movie_cast: form.movie_cast,
        poster_url: form.poster_url,
        language: form.language,
        show_timings: form.show_timings,
        ticket_price:
          form.ticket_price === ''
            ? null
            : Number(form.ticket_price),
      };

      if (
        form.ticket_price !== '' &&
        !Number.isFinite(Number(form.ticket_price))
      ) {
        setMessage('Please enter a valid ticket price.');
        return;
      }

      const { data, error } = await supabase
        .from('movies')
        .update(updatedMovie)
        .eq('movie_name', selectedMovie.movie_name)
        .eq('theatre_name', selectedMovie.theatre_name)
        .select();

      if (error) {
        setMessage('Save failed: ' + error.message);
        return;
      }

      if (!data || data.length === 0) {
        setMessage(
          'No movie was updated. Check your Supabase permissions and RLS policies.'
        );
        return;
      }

      const updated = data[0];

      setMovies((previous) =>
        previous.map((movie) =>
          movie.movie_name === selectedMovie.movie_name &&
          movie.theatre_name === selectedMovie.theatre_name
            ? updated
            : movie
        )
      );

      setSelectedMovie(updated);

      setForm({
        description: updated.description || '',
        genre: updated.genre || '',
        director: updated.director || '',
        duration: updated.duration || '',
        rating: updated.rating || '',
        movie_cast: updated.movie_cast || '',
        poster_url: updated.poster_url || '',
        language: updated.language || '',
        show_timings: Array.isArray(updated.show_timings)
          ? updated.show_timings.join(', ')
          : updated.show_timings || '',
        ticket_price: updated.ticket_price ?? '',
      });

      setMessage('Movie updated successfully!');
    } catch (error) {
      setMessage('Unexpected error: ' + error.message);
    } finally {
      setSaving(false);
    }
  }

  // AUTH LOADING
  if (authLoading) {
    return (
      <div className="admin-login">
        <p>Checking admin session...</p>
      </div>
    );
  }

  // LOGIN PAGE
  if (!session) {
    return (
      <div className="admin-login">
        <form className="admin-login-box" onSubmit={login}>
          <h1>PAKALA CINEMAS</h1>

          <p className="admin-subtitle">
            Movie Management System
          </p>

          <h2>Admin Login</h2>

          <label>Email Address</label>

          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="username"
          />

          <label>Password</label>

          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />

          <button type="submit" disabled={loginLoading}>
            {loginLoading ? 'LOGGING IN...' : 'LOGIN'}
          </button>

          {message && (
            <p className="admin-message">{message}</p>
          )}
        </form>
      </div>
    );
  }

  // ADMIN DASHBOARD
  return (
    <div className="admin-dashboard">
      <header className="admin-header">
        <div>
          <h1>PAKALA CINEMAS</h1>
          <p>Admin Dashboard</p>
        </div>

        <button onClick={logout}>
          LOGOUT
        </button>
      </header>

      <main className="admin-content">
        {/* MOVIE LIST */}
        <section className="admin-movie-list">
          <h2>YOUR MOVIES</h2>

          {moviesLoading && (
            <p>Loading movies...</p>
          )}

          {movies.map((movie, index) => (
            <button
              type="button"
              key={`${movie.theatre_name}-${movie.movie_name}-${index}`}
              className={
                selectedMovie === movie
                  ? 'selected-movie'
                  : ''
              }
              onClick={() => selectMovie(movie)}
            >
              <strong>{movie.movie_name}</strong>

              <span>
                Theatre {movie.theatre_name}
              </span>
            </button>
          ))}

          {!moviesLoading && movies.length === 0 && (
            <p>No movies found.</p>
          )}

          <button
            type="button"
            onClick={loadMovies}
            disabled={moviesLoading}
          >
            REFRESH MOVIES
          </button>
        </section>

        {/* MOVIE EDITOR */}
        <section className="admin-editor">
          <h2>EDIT MOVIE DETAILS</h2>

          {!selectedMovie ? (
            <p>Select a movie from the left side.</p>
          ) : (
            <form onSubmit={saveMovie}>
              <h3>{selectedMovie.movie_name}</h3>

              <p className="admin-theatre">
                Theatre {selectedMovie.theatre_name}
              </p>

              <label>Movie Description</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows="5"
                placeholder="Enter movie storyline"
              />

              <label>Genre</label>
              <input
                name="genre"
                value={form.genre}
                onChange={handleChange}
                placeholder="Example: Action, Drama"
              />

              <label>Director</label>
              <input
                name="director"
                value={form.director}
                onChange={handleChange}
                placeholder="Director name"
              />

              <label>Duration</label>
              <input
                name="duration"
                value={form.duration}
                onChange={handleChange}
                placeholder="Example: 2h 30m"
              />

              <label>Rating</label>
              <input
                name="rating"
                value={form.rating}
                onChange={handleChange}
                placeholder="Example: 8/10"
              />

              <label>Cast</label>
              <input
                name="movie_cast"
                value={form.movie_cast}
                onChange={handleChange}
                placeholder="Actor names"
              />

              <label>Poster URL</label>
              <input
                name="poster_url"
                value={form.poster_url}
                onChange={handleChange}
                placeholder="Enter poster image URL"
              />

              <label>Language</label>
              <input
                name="language"
                value={form.language}
                onChange={handleChange}
                placeholder="Movie language"
              />

              <label>Show Timings</label>
              <input
                name="show_timings"
                value={form.show_timings}
                onChange={handleChange}
                placeholder="Example: 10 AM, 2 PM, 6 PM"
              />

              <label>Ticket Price (₹)</label>
              <input
                type="number"
                name="ticket_price"
                value={form.ticket_price}
                onChange={handleChange}
                placeholder="Enter ticket price"
              />

              <button type="submit" disabled={saving}>
                {saving ? 'SAVING...' : 'SAVE CHANGES'}
              </button>
            </form>
          )}

          {message && (
            <p className="admin-message">{message}</p>
          )}
        </section>
      </main>
    </div>
  );
}

export default Admin;