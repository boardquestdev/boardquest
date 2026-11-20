import { UserPlus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import MarronButton from "./MarronButton";

interface AddStudentButtonProps {
  onClick?: () => void;
}

export default function AddStudentButton({ onClick }: AddStudentButtonProps = {}) {
  const navigate = useNavigate();

  return (
    <MarronButton
      icon={<UserPlus size={18} />}
      label="Enroll New Student"
      onClick={onClick || (() => navigate("/settings?tab=add-student&create=true"))}
    />
  );
}
