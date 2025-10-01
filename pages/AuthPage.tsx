import React, { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useLanguage } from "../contexts/LanguageContext";
import { useNotification } from "../contexts/NotificationContext";
import { LogoIcon } from "../components/Icons";

const AuthPage: React.FC = () => {
  const [authMode, setAuthMode] = useState<"login" | "register" | "forgot">("login");
  const { t } = useLanguage();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-blue-900 mb-4">{t("welcome")}</h1>
          <LogoIcon className="w-24 h-24 mx-auto text-blue-900" />
          <h2 className="text-2xl font-semibold text-blue-800 mt-4">{t("appName")}</h2>
          <p className="text-blue-700 text-sm mt-1">{t("tagline")}</p>
        </div>

        {authMode === "login" && <LoginForm setAuthMode={setAuthMode} />}
        {authMode === "register" && <RegisterForm setAuthMode={setAuthMode} />}
        {authMode === "forgot" && <ForgotPasswordForm setAuthMode={setAuthMode} />}
      </div>
    </div>
  );
};

const LoginForm: React.FC<{ setAuthMode: (mode: "login" | "register" | "forgot") => void }> = ({
  setAuthMode,
}) => {
  const { login } = useAuth();
  const { t } = useLanguage();
  const { showNotification } = useNotification();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(email, password);
    } catch (err) {
      showNotification(t("invalidCredentials"), "error");
    }
  };

  return (
    <div className="bg-slate-50 p-8 rounded-lg shadow-md">
      <h3 className="text-2xl font-bold text-center text-gray-800 mb-6">{t("login")}</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="email"
          placeholder={t("email")}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
        <input
          type="password"
          placeholder={t("password")}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition"
        >
          {t("login")}
        </button>
      </form>
      <div className="text-center mt-4">
        <button
          onClick={() => setAuthMode("forgot")}
          className="text-sm text-blue-600 hover:underline"
        >
          {t("forgotPassword")}
        </button>
      </div>
      <div className="text-center mt-4 text-sm">
        {t("noAccount")}{" "}
        <button
          onClick={() => setAuthMode("register")}
          className="font-semibold text-blue-600 hover:underline"
        >
          {t("register")}
        </button>
      </div>
    </div>
  );
};

const RegisterForm: React.FC<{ setAuthMode: (mode: "login" | "register" | "forgot") => void }> = ({
  setAuthMode,
}) => {
  const { register } = useAuth();
  const { t } = useLanguage();
  const { showNotification } = useNotification();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      showNotification(t("passwordTooShort"), "error");
      return;
    }
    if (password !== confirmPassword) {
      showNotification(t("passwordsDoNotMatch"), "error");
      return;
    }
    try {
      await register(fullName, email, password);
      showNotification(t("registrationSuccess"));
      setAuthMode("login");
    } catch (err) {
      showNotification("Email already registered", "error");
    }
  };

  return (
    <div className="bg-slate-50 p-8 rounded-lg shadow-md">
      <h3 className="text-2xl font-bold text-center text-gray-800 mb-6">{t("register")}</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          placeholder={t("fullName")}
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
        <input
          type="email"
          placeholder={t("email")}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
        <input
          type="password"
          placeholder={`${t("password")} (${t("min6Chars")})`}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
        <input
          type="password"
          placeholder={t("confirmPassword")}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition"
        >
          {t("register")}
        </button>
      </form>
      <div className="text-center mt-4 text-sm">
        {t("alreadyHaveAccount")}{" "}
        <button
          onClick={() => setAuthMode("login")}
          className="font-semibold text-blue-600 hover:underline"
        >
          {t("login")}
        </button>
      </div>
    </div>
  );
};

const ForgotPasswordForm: React.FC<{ setAuthMode: (mode: "login" | "register" | "forgot") => void }> =
  ({ setAuthMode }) => {
    const { t } = useLanguage();
    const { showNotification } = useNotification();
    const [email, setEmail] = useState("");

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      // TODO: bisa diganti pakai sendPasswordResetEmail dari firebase/auth
      showNotification(t("passwordResetLinkSent"));
      setAuthMode("login");
    };

    return (
      <div className="bg-slate-50 p-8 rounded-lg shadow-md">
        <h3 className="text-2xl font-bold text-center text-gray-800 mb-6">
          {t("forgotPassword")}
        </h3>
        <p className="text-center text-gray-600 mb-4">
          Enter your email to receive a password reset link.
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            placeholder={t("email")}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition"
          >
            {t("send")}
          </button>
        </form>
        <div className="text-center mt-4 text-sm">
          <button
            onClick={() => setAuthMode("login")}
            className="font-semibold text-blue-600 hover:underline"
          >
            Back to {t("login")}
          </button>
        </div>
      </div>
    );
  };

export default AuthPage;
