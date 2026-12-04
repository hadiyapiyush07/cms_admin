import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Lock, Eye, EyeOff, ArrowLeft, AlertCircle, CheckCircle2 } from "lucide-react";

const styles = `
  .cp-root * { box-sizing: border-box; }
  .cp-root {
    min-height: calc(100dvh - 4rem);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
  }

  .cp-card {
    background: #ffffff;
    border: 1.5px solid #e2e8f0;
    border-radius: 22px;
    padding: 1.75rem 2rem;
    width: 100%;
    max-width: 430px;
    box-shadow: 0 10px 35px rgba(15, 23, 42, 0.08);
    transform: translateY(10px);
    opacity: 0;
    transition: all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  .cp-card.visible { transform: translateY(0); opacity: 1; }

  .cp-icon-wrap {
    width: 48px;
    height: 48px;
    border-radius: 14px;
    margin: 0 auto 0.9rem;
    background: linear-gradient(135deg, #2563eb, #0ea5e9);
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 6px 18px rgba(37, 99, 235, 0.28);
  }
  .cp-title {
    font-size: 1.4rem;
    font-weight: 800;
    color: #0f172a;
    text-align: center;
    margin-bottom: 0.25rem;
    letter-spacing: -0.02em;
    line-height: 1.2;
  }
  .cp-subtitle {
    font-size: 0.82rem;
    color: #64748b;
    text-align: center;
    margin-bottom: 1.25rem;
  }

  .cp-alert {
    padding: 0.65rem 0.9rem;
    border-radius: 11px;
    font-size: 0.82rem;
    font-weight: 500;
    margin-bottom: 1rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  .cp-alert.error { background: #fff1f2; border: 1.5px solid #fecdd3; color: #dc2626; }
  .cp-alert.success { background: #f0fdf4; border: 1.5px solid #bbf7d0; color: #16a34a; }

  .cp-field { margin-bottom: 0.85rem; }
  .cp-label {
    display: block;
    font-size: 0.72rem;
    font-weight: 700;
    color: #334155;
    margin-bottom: 0.35rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
  .cp-input-wrap { position: relative; }
  .cp-input {
    width: 100%;
    border: 1.5px solid #e2e8f0;
    border-radius: 12px;
    padding: 0.7rem 2.65rem 0.7rem 0.95rem;
    font-size: 0.88rem;
    color: #0f172a;
    background: #f8fafc;
    transition: all 0.2s;
    outline: none;
  }
  .cp-input:focus {
    border-color: #2563eb;
    background: #ffffff;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
  }
  .cp-input:disabled { opacity: 0.6; }
  .cp-eye {
    position: absolute;
    right: 0.85rem;
    top: 50%;
    transform: translateY(-50%);
    background: none;
    border: none;
    cursor: pointer;
    color: #64748b;
    display: flex;
    align-items: center;
    padding: 0;
    transition: color 0.2s;
  }
  .cp-eye:hover { color: #2563eb; }

  .cp-divider {
    border: none;
    border-top: 1.5px solid #f1f5f9;
    margin: 0.95rem 0;
  }

  .cp-btn {
    width: 100%;
    padding: 0.78rem 1rem;
    border: none;
    border-radius: 12px;
    cursor: pointer;
    font-size: 0.92rem;
    font-weight: 700;
    background: linear-gradient(135deg, #2563eb, #0ea5e9);
    color: #ffffff;
    transition: all 0.2s;
    box-shadow: 0 4px 16px rgba(37, 99, 235, 0.28);
    margin-top: 0.2rem;
  }
  .cp-btn:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 8px 22px rgba(37, 99, 235, 0.36);
  }
  .cp-btn:disabled { opacity: 0.55; cursor: not-allowed; transform: none; }

  .cp-back {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.35rem;
    margin-top: 0.85rem;
    font-size: 0.82rem;
    color: #64748b;
    font-weight: 500;
    cursor: pointer;
    border: none;
    background: none;
    transition: color 0.2s;
    width: 100%;
  }
  .cp-back:hover { color: #2563eb; }

  .cp-spinner {
    display: inline-block;
    width: 15px;
    height: 15px;
    border-radius: 50%;
    border: 2.5px solid rgba(255, 255, 255, 0.35);
    border-top-color: #ffffff;
    animation: cp-spin 0.7s linear infinite;
    vertical-align: middle;
    margin-right: 6px;
  }
  @keyframes cp-spin { to { transform: rotate(360deg); } }

  @media (max-width: 1023px) {
    .cp-root { min-height: calc(100dvh - 7rem); }
  }
  @media (max-width: 767px) {
    .cp-root { min-height: calc(100dvh - 6.5rem); }
  }
  @media (max-width: 639px) {
    .cp-root { min-height: calc(100dvh - 6rem); }
    .cp-card { padding: 1.5rem 1.25rem; border-radius: 18px; }
  }
`;

// Reusable password input with its own visibility toggle
const PasswordInput = ({ label, name, value, onChange, disabled }) => {
  const [show, setShow] = useState(false);

  return (
    <div className="cp-field">
      <label htmlFor={name} className="cp-label">{label}</label>
      <div className="cp-input-wrap">
        <input
          id={name}
          name={name}
          type={show ? "text" : "password"}
          value={value}
          onChange={onChange}
          required
          disabled={disabled}
          placeholder="••••••••"
          className="cp-input"
        />
        <button
          type="button"
          onClick={() => setShow(!show)}
          className="cp-eye"
          tabIndex={-1}
          aria-label={show ? "Hide password" : "Show password"}
        >
          {show ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
    </div>
  );
};

const ChangePassword = () => {
  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 40);
    return () => clearTimeout(t);
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (formData.newPassword !== formData.confirmPassword) {
      setError("New passwords do not match");
      return;
    }
    if (formData.newPassword.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem("authToken");
      const response = await axios.post(
        "https://cms-backend-wl7u.onrender.com/api/auth/change-password",
        {
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.success) {
        setSuccess("Password changed successfully!");
        setTimeout(() => navigate(-1), 2000);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to change password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{styles}</style>
      <div className="cp-root">
        <div className={`cp-card${visible ? " visible" : ""}`}>
          <div className="cp-icon-wrap">
            <Lock size={22} color="#ffffff" strokeWidth={2.2} />
          </div>
          <h2 className="cp-title">Change Password</h2>
          <p className="cp-subtitle">Keep your account secure with a strong password</p>

          {error && (
            <div className="cp-alert error">
              <AlertCircle size={15} className="flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
          {success && (
            <div className="cp-alert success">
              <CheckCircle2 size={15} className="flex-shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <PasswordInput
              label="Current Password"
              name="currentPassword"
              value={formData.currentPassword}
              onChange={handleChange}
              disabled={loading}
            />
            <hr className="cp-divider" />
            <PasswordInput
              label="New Password"
              name="newPassword"
              value={formData.newPassword}
              onChange={handleChange}
              disabled={loading}
            />
            <PasswordInput
              label="Confirm New Password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              disabled={loading}
            />

            <button type="submit" disabled={loading} className="cp-btn">
              {loading ? <><span className="cp-spinner" />Changing…</> : "Change Password"}
            </button>
          </form>

          <button type="button" onClick={() => navigate(-1)} className="cp-back">
            <ArrowLeft size={14} /> Go Back
          </button>
        </div>
      </div>
    </>
  );
};

export default ChangePassword;
