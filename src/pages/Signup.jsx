import { useNavigate } from "react-router-dom";
import AuthModal from "../components/AuthModal";

function Signup() {
  const navigate = useNavigate();

  const handleClose = () => {
    navigate("/", { replace: true });
  };

  return (
    <AuthModal
      isOpen
      onClose={handleClose}
      defaultMode="signup"
    />
  );
}

export default Signup;
