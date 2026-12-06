import { Shell, PageHeading } from "@/components/shell";
import { requireActor } from "@/lib/session";
import { changePassword } from "@/lib/actions";

export default async function ChangePassword({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; setup?: string }>;
}) {
  const actor = await requireActor(undefined, true);
  const params = await searchParams;
  return (
    <Shell actor={actor} active="Account">
      <PageHeading
        eyebrow="ACCOUNT SECURITY"
        title="Change your password"
        description={
          params.setup
            ? "Before continuing, replace the initial password provided by your coach."
            : "Choose a password that you do not use elsewhere."
        }
      />
      <section className="panel form-panel password-panel">
        <div className="panel-heading">
          <span className="icon-box">✳</span>
          <div>
            <h2>Your password</h2>
            <p>After saving, sign in again on all devices.</p>
          </div>
        </div>
        {params.error && (
          <div className="alert error" role="alert">
            Check your current password and choose a matching new password of at
            least 12 characters.
          </div>
        )}
        <form action={changePassword} className="form-stack">
          <label>
            Current password
            <input
              name="currentPassword"
              type="password"
              autoComplete="current-password"
              required
            />
          </label>
          <label>
            New password
            <input
              name="newPassword"
              type="password"
              autoComplete="new-password"
              minLength={12}
              maxLength={128}
              required
            />
          </label>
          <label>
            Confirm new password
            <input
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              minLength={12}
              maxLength={128}
              required
            />
          </label>
          <button className="button primary">Update password</button>
        </form>
      </section>
    </Shell>
  );
}
