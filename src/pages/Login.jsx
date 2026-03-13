import { useNavigate } from "react-router-dom";
import AuthModal from "../components/AuthModal";

function Login() {
  const navigate = useNavigate();

  const handleClose = () => {
    navigate("/", { replace: true });
  };

  return (
    <AuthModal
      isOpen
      onClose={handleClose}
      defaultMode="login"
    />
  );
}

export default Login;
