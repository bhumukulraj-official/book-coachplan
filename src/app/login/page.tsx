import { LoginForm } from "@/components/login-form";
export default function LoginPage() {
  return (
    <main className="login-page">
      <div className="login-panel">
        <div className="login-brand">
          <span className="brand-mark">✳</span>
          <span>
            coach<span className="brand-light">plan</span>
          </span>
        </div>
        <div className="login-content">
          <p className="eyebrow">WELCOME TO COACHPLAN</p>
          <h1>
            Good to see
            <br />
            <em>you again.</em>
          </h1>
          <p className="login-intro">
            Your space for thoughtful plans and everyday progress.
          </p>
          <LoginForm demo={process.env.NODE_ENV !== "production"} />
        </div>
        <p className="login-foot">
          Not medical advice. Calories are coach-entered values.
        </p>
      </div>
      <div className="login-aside">
        <div className="login-art">
          <span className="art-icon">✳</span>
          <p>BETTER DAYS START HERE</p>
          <h2>
            A little structure.
            <br />
            <em>A lot of possibility.</em>
          </h2>
          <div className="art-line" />
          <p>ONE WEEK AT A TIME</p>
        </div>
        <span className="aside-foot">
          MADE FOR COACHES & THEIR PEOPLE &nbsp; · &nbsp; COACHPLAN
        </span>
      </div>
    </main>
  );
}
