import { useState } from "react";
import LoginForm from "../components/LoginForm";
import OtpForm from "../components/OtpForm";
import RegisterForm from "../components/RegisterForm";

const AuthPage = () => {
  const [step, setStep] = useState("login"); // login | otp | register
  const [email, setEmail] = useState("");

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      {step === "login" && (
        <LoginForm
          onOtpRequested={(email) => {
            setEmail(email);
            setStep("otp");
          }}
          onRegister={() => setStep("register")}
        />
      )}

      {step === "otp" && (
        <OtpForm
          email={email}
          onVerified={() => (window.location.href = "/dashboard")}
        />
      )}

      {step === "register" && (
        <RegisterForm onDone={() => setStep("login")} />
      )}
    </div>
  );
};

export default AuthPage;