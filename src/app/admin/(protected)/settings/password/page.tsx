import { ChangePasswordForm } from "@/components/admin/change-password-form";

export const dynamic = "force-dynamic";

export default function ChangePasswordPage() {
  return (
    <div className="py-4">
      <ChangePasswordForm />
    </div>
  );
}
