export default function AboutPage() {
  return (
    <div className="prose">
      <h1>About DevAsk</h1>
      <p>
        DevAsk is a small question and answer site for developers, in the spirit of Stack Overflow. You can ask a
        question, write answers, vote, save questions for later and earn reputation when your answers help.
      </p>

      <h2>How it works</h2>
      <ul>
        <li>
          <strong>Questions</strong> have a category, tags, a difficulty and an optional bounty. You can search them and
          filter them by category, tag, status, difficulty, votes and age.
        </li>
        <li>
          <strong>Answers</strong> can be written, edited and deleted by their author. You manage them on the "My
          answers" page.
        </li>
        <li>
          <strong>Accepting an answer</strong> is how the author of a question closes it. The question becomes "solved",
          and the author of the answer receives 15 reputation plus the bounty.
        </li>
        <li>
          <strong>Reputation</strong> grows when others vote for your posts or accept your answers. It is shown on your
          profile and on the dashboard.
        </li>
      </ul>

      <h2>Your data</h2>
      <p>
        Accounts use Firebase Authentication. The questions and answers are stored in your browser (a fake API with
        simulated network delay), so your changes stay after a refresh, but they are visible only on this device.
        Saved questions work without an account. After you log in, they are added to your account.
      </p>

      <h2>Works offline</h2>
      <p>
        DevAsk is a progressive web app. You can install it, and pages you have visited keep working without a
        connection.
      </p>
    </div>
  )
}
