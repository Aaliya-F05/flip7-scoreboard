interface WelcomePageProps {
  onStart: () => void;
}

export function WelcomePage({ onStart }: WelcomePageProps) {
  return (
    <main className="welcome-page">
      <div className="welcome-logo-wrap">
        <img
          src="/flip7-logo.png"
          alt="Flip 7 - The Greatest Card Game of All Time"
          className="welcome-logo-img"
        />
        <h1 className="welcome-subtitle">SCOREBOARD</h1>
      </div>

      <button
        type="button"
        className="btn-primary welcome-start-btn"
        onClick={onStart}
      >
        Let&rsquo;s Start !
      </button>
    </main>
  );
}
