import React from "react";
import { Sparkles, X } from "lucide-react";
import cuties from "../assets/cuties.png";

const FinovaCharacter = ({
  type = "girl",
  message = "Hi Samiksha! 👋",
  subMessage = "Let's make your money smarter today.",
  showMessage = true,
  onClose,
}) => {
  /*
    cuties.png is a 2 × 3 character collage:

    ┌─────────────┬─────────────┐
    │    girl     │     boy     │
    │   laptop    │    hoodie   │
    ├─────────────┼─────────────┤
    │     boy     │    girl     │
    │ headphones  │   flower    │
    ├─────────────┼─────────────┤
    │    girl     │     boy     │
    │   sunset    │    table    │
    └─────────────┴─────────────┘
  */

  const characterPositions = {
    girl:
      "0% 0%",

    boy:
      "100% 0%",

    boy2:
      "0% 50%",

    girl2:
      "100% 50%",

    girl3:
      "0% 100%",

    boy3:
      "100% 100%",
  };

  const position =
    characterPositions[type] || characterPositions.girl;

  return (
    <>
      <div className="finova-character-wrapper">

        {/* Message Bubble */}
        {showMessage && (
          <div className="finova-character-message">

            <div className="message-top">
              <div className="message-icon">
                <Sparkles size={13} />
              </div>

              <span>Finova AI</span>

              {onClose && (
                <button
                  className="message-close"
                  onClick={onClose}
                  aria-label="Close"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <div className="message-title">
              {message}
            </div>

            <div className="message-subtitle">
              {subMessage}
            </div>

            <div className="message-tail" />
          </div>
        )}

        {/* Character */}
        <div className="finova-character-container">

          <div className="character-glow" />

          <div
            className="finova-character-image"
            style={{
              backgroundImage: `url(${cuties})`,
              backgroundPosition: position,
            }}
          />

          {/* Small AI badge */}
          <div className="character-ai-badge">
            <Sparkles size={13} />
          </div>

        </div>
      </div>

      <style>{`

        /* =====================================================
           FINOVA CHARACTER
           Everything is inside this ONE JSX file
        ===================================================== */

        .finova-character-wrapper {
          position: fixed;
          right: 28px;
          bottom: 24px;

          width: 190px;

          display: flex;
          flex-direction: column;
          align-items: flex-end;

          z-index: 999;

          pointer-events: none;

          animation: finovaCharacterAppear .55s ease-out;
        }

        /* =====================================================
           MESSAGE
        ===================================================== */

        .finova-character-message {
          width: 190px;

          padding: 13px 14px;

          margin-bottom: 8px;

          position: relative;

          border-radius: 16px;

          background: rgba(255, 255, 255, .97);

          border: 1px solid #e5e9f3;

          box-shadow:
            0 14px 40px rgba(39, 55, 90, .18);

          color: #14233d;

          backdrop-filter: blur(15px);

          pointer-events: auto;
        }

        .message-top {
          display: flex;
          align-items: center;
          gap: 7px;

          margin-bottom: 7px;
        }

        .message-icon {
          width: 23px;
          height: 23px;

          display: flex;
          align-items: center;
          justify-content: center;

          border-radius: 7px;

          background: linear-gradient(
            135deg,
            #4d7cff,
            #8659ef
          );

          color: white;
        }

        .message-top span {
          font-size: 10px;
          font-weight: 800;

          color: #6673e8;

          text-transform: uppercase;
          letter-spacing: .5px;
        }

        .message-close {
          margin-left: auto;

          width: 23px;
          height: 23px;

          border: none;
          border-radius: 50%;

          background: #f1f3f8;

          color: #7a879d;

          display: flex;
          align-items: center;
          justify-content: center;

          cursor: pointer;

          pointer-events: auto;
        }

        .message-close:hover {
          background: #e8ebf3;
          color: #18263e;
        }

        .message-title {
          font-size: 14px;

          font-weight: 800;

          line-height: 1.35;

          color: #14233d;

          margin-bottom: 4px;
        }

        .message-subtitle {
          font-size: 10.5px;

          line-height: 1.45;

          color: #72809a;
        }

        .message-tail {
          position: absolute;

          bottom: -7px;
          right: 36px;

          width: 14px;
          height: 14px;

          background: white;

          border-right: 1px solid #e5e9f3;
          border-bottom: 1px solid #e5e9f3;

          transform: rotate(45deg);
        }

        /* =====================================================
           CHARACTER CONTAINER
        ===================================================== */

        .finova-character-container {
          width: 145px;
          height: 145px;

          position: relative;

          display: flex;
          align-items: center;
          justify-content: center;
        }

        /* =====================================================
           CHARACTER IMAGE
        ===================================================== */

        .finova-character-image {
          width: 135px;
          height: 135px;

          position: relative;

          border-radius: 50%;

          overflow: hidden;

          background-repeat: no-repeat;

          /*
            Image is 2 columns × 3 rows.
            Therefore:
            width  = 200%
            height = 300%
          */

          background-size: 200% 300%;

          border: 4px solid rgba(255, 255, 255, .95);

          box-shadow:
            0 12px 35px rgba(50, 65, 110, .25);

          z-index: 2;

          animation: characterFloat 4s ease-in-out infinite;
        }

        /* =====================================================
           GLOW
        ===================================================== */

        .character-glow {
          position: absolute;

          width: 120px;
          height: 120px;

          border-radius: 50%;

          background:
            radial-gradient(
              circle,
              rgba(116, 91, 255, .30),
              rgba(116, 91, 255, 0)
            );

          filter: blur(12px);

          z-index: 1;

          animation: glowPulse 3s ease-in-out infinite;
        }

        /* =====================================================
           AI BADGE
        ===================================================== */

        .character-ai-badge {
          position: absolute;

          right: 4px;
          bottom: 8px;

          width: 31px;
          height: 31px;

          border-radius: 50%;

          display: flex;
          align-items: center;
          justify-content: center;

          background: linear-gradient(
            135deg,
            #407cff,
            #8659ef
          );

          color: white;

          border: 3px solid white;

          box-shadow:
            0 7px 18px rgba(71, 91, 230, .35);

          z-index: 4;
        }

        /* =====================================================
           ANIMATIONS
        ===================================================== */

        @keyframes characterFloat {

          0% {
            transform: translateY(0) rotate(0deg);
          }

          50% {
            transform: translateY(-7px) rotate(-1deg);
          }

          100% {
            transform: translateY(0) rotate(0deg);
          }

        }

        @keyframes glowPulse {

          0% {
            transform: scale(.95);
            opacity: .55;
          }

          50% {
            transform: scale(1.08);
            opacity: .9;
          }

          100% {
            transform: scale(.95);
            opacity: .55;
          }

        }

        @keyframes finovaCharacterAppear {

          from {
            opacity: 0;
            transform: translateY(25px) scale(.92);
          }

          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }

        }

        /* =====================================================
           DARK MODE
        ===================================================== */

        .dark-mode .finova-character-message {
          background: rgba(13, 27, 46, .97);

          border-color: #243954;

          color: #f4f7ff;

          box-shadow:
            0 18px 45px rgba(0, 0, 0, .35);
        }

        .dark-mode .message-title {
          color: #f5f7ff;
        }

        .dark-mode .message-subtitle {
          color: #91a2bc;
        }

        .dark-mode .message-close {
          background: #17283d;
          color: #9baac0;
        }

        .dark-mode .message-close:hover {
          background: #20344d;
          color: white;
        }

        .dark-mode .message-tail {
          background: #0d1b2e;
          border-color: #243954;
        }

        .dark-mode .finova-character-image {
          border-color: #172941;

          box-shadow:
            0 15px 40px rgba(0, 0, 0, .38);
        }

        .dark-mode .character-ai-badge {
          border-color: #0d1b2e;
        }

        /* =====================================================
           TABLET
        ===================================================== */

        @media (max-width: 1100px) {

          .finova-character-wrapper {
            right: 18px;
            bottom: 18px;

            transform: scale(.88);
            transform-origin: bottom right;
          }

        }

        /* =====================================================
           MOBILE
        ===================================================== */

        @media (max-width: 700px) {

          .finova-character-wrapper {
            right: 12px;
            bottom: 12px;

            transform: scale(.72);
            transform-origin: bottom right;
          }

        }

        @media (max-width: 480px) {

          .finova-character-wrapper {
            display: none;
          }

        }

      `}</style>
    </>
  );
};

export default FinovaCharacter;