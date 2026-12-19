import { useNavigate } from "react-router-dom";
import { ArrowLeft, Home, Search } from "lucide-react";

function NotFound() {
  const navigate = useNavigate();

  return (
    <>
      <style>{`
        .not-found-page {
          min-height: 100vh;

          display: flex;
          align-items: center;
          justify-content: center;

          padding: 30px;

          background: var(--background);
          color: var(--text-primary);
        }

        .not-found-container {
          width: 100%;
          max-width: 520px;

          text-align: center;
        }

        .not-found-number {
          margin: 0;

          font-family: "Plus Jakarta Sans", sans-serif;

          font-size: clamp(90px, 15vw, 160px);

          line-height: 1;

          font-weight: 900;

          letter-spacing: -8px;

          background:
            linear-gradient(
              135deg,
              var(--primary),
              var(--accent)
            );

          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .not-found-icon {
          width: 60px;
          height: 60px;

          margin: 20px auto;

          display: flex;
          align-items: center;
          justify-content: center;

          border-radius: 18px;

          color: var(--primary);

          background: var(--primary-soft);

          border: 1px solid var(--border);
        }

        .not-found-container h1 {
          margin: 15px 0 8px;

          font-family: "Plus Jakarta Sans", sans-serif;

          font-size: 25px;
          font-weight: 800;
        }

        .not-found-container p {
          max-width: 400px;

          margin: 0 auto;

          color: var(--text-secondary);

          font-size: 12px;
          line-height: 1.7;
        }

        .not-found-actions {
          display: flex;
          justify-content: center;

          gap: 10px;

          margin-top: 25px;
        }

        .not-found-button {
          display: flex;
          align-items: center;
          justify-content: center;

          gap: 7px;

          padding: 11px 16px;

          border-radius: 10px;

          border: 1px solid var(--border);

          font-size: 11px;
          font-weight: 700;

          cursor: pointer;

          transition: 0.2s ease;
        }

        .not-found-button:hover {
          transform: translateY(-2px);
        }

        .not-found-primary {
          color: white;

          border-color: transparent;

          background:
            linear-gradient(
              135deg,
              #3882f6,
              #8b5cf6
            );

          box-shadow:
            0 8px 20px rgba(56, 130, 246, 0.2);
        }

        .not-found-secondary {
          color: var(--text-primary);

          background: var(--card);
        }

        @media (max-width: 500px) {

          .not-found-page {
            padding: 20px;
          }

          .not-found-container h1 {
            font-size: 21px;
          }

          .not-found-container p {
            font-size: 11px;
          }

          .not-found-actions {
            flex-direction: column;
          }

          .not-found-button {
            width: 100%;
          }
        }
      `}</style>

      <div className="not-found-page">

        <div className="not-found-container">

          <div className="not-found-number">
            404
          </div>

          <div className="not-found-icon">
            <Search size={25} />
          </div>

          <h1>
            Page not found
          </h1>

          <p>
            The page you're looking for doesn't exist,
            has been moved, or the URL is incorrect.
          </p>

          <div className="not-found-actions">

            <button
              className="not-found-button not-found-primary"
              onClick={() => navigate("/dashboard")}
            >
              <Home size={14} />
              Go to Dashboard
            </button>

            <button
              className="not-found-button not-found-secondary"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft size={14} />
              Go Back
            </button>

          </div>

        </div>

      </div>
    </>
  );
}

export default NotFound;