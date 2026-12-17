
function Loader({ message = "Loading Craftora..." }) {
  return (
    <div className="craftora-loader">
      <div className="craftora-spinner" />
      <p>{message}</p>

      <style>{`
        .craftora-loader {
          min-height: 250px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 16px;
          background: var(--warm-ivory, #F7F1E5);
        }

        .craftora-spinner {
          width: 42px;
          height: 42px;
          border: 3px solid rgba(197, 155, 39, 0.2);
          border-top-color: #C59B27;
          border-radius: 50%;
          animation: craftora-spin 0.8s linear infinite;
        }

        .craftora-loader p {
          color: #1E3557;
          font-size: 0.9rem;
          font-weight: 500;
        }

        @keyframes craftora-spin {
          to {
            transform: rotate(360deg);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .craftora-spinner {
            animation-duration: 2s;
          }
        }
      `}</style>
    </div>
  );
}

export default Loader;
