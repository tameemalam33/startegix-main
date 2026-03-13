import { useContext } from "react";
import { AuthContext } from "../context/authContextInstance";
import { useNavigate } from "react-router-dom";

function GatedSection({
  children,
  lockedPreview,
  message = "Sign up or login to continue reading this content.",
  actionLabel = "Signup Now",
}) {
  const { user, loading } = useContext(AuthContext);
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="flex min-h-40 items-center justify-center text-sm text-slate-500">
        <p>Loading content...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="relative">
        <div className="max-h-[360px] overflow-hidden">
          {lockedPreview ? (
            <div>{lockedPreview}</div>
          ) : (
            <div className="blur-[5px]">{children}</div>
          )}
        </div>
        <div className="absolute inset-x-5 bottom-5 flex flex-col items-center gap-3 rounded-2xl border border-slate-200 bg-white/85 p-5 text-center shadow-soft backdrop-blur">
          <p>{message}</p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate("/signup")}
              className="rounded-md bg-brand-500 px-4 py-2 text-sm font-semibold text-white"
            >
              {actionLabel}
            </button>
            <button
              onClick={() => navigate("/login")}
              className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700"
            >
              Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  return children;
}

export default GatedSection;
