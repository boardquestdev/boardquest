import { UserPlus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

interface AddStudentButtonProps {
  onClick?: () => void;
}

export default function AddStudentButton({ onClick }: AddStudentButtonProps = {}) {
  const navigate = useNavigate();

  return (
    <Button
      type="button"
      size="sm"
      onClick={onClick || (() => navigate("/settings?tab=add-student&create=true"))}
      className="cursor-pointer font-medium gap-1.5"
    >
      <UserPlus aria-hidden="true" />
      <span>Enroll New Student</span>
    </Button>
  );
}
