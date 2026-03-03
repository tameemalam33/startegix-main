import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthModal from "../components/AuthModal";

function Signup() {
  const [open, setOpen] = useState(true);
  const navigate = useNavigate();

  const handleClose = () => {
    setOpen(false);
    navigate("/");
  };

  return (
    <AuthModal
      isOpen={open}
      onClose={handleClose}
      defaultMode="signup"
    />
  );
}

export default Signup;