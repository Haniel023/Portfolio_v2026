import SignOut from "./SignOut";

const Door = ({ children }: { children: React.ReactNode }) => (
  <main className="mag studio studio-door">
    <div className="sheet tape door door-wide">{children}</div>
  </main>
);

export const SetupGuide = () => (
  <Door>
    <h1>Connect the database</h1>
    <p>The studio needs a Supabase project to save to. This is a one-time setup.</p>
    <ol>
      <li>
        Create a project at <a href="https://supabase.com/dashboard">supabase.com/dashboard</a>.
      </li>
      <li>
        Open <strong>SQL Editor</strong>, paste everything from <code>supabase/schema.sql</code> and press Run.
      </li>
      <li>
        Open <strong>Authentication → Users → Add user</strong> and create your login. Tick “Auto confirm user”.
      </li>
      <li>
        Back in the SQL Editor, run this with your email, so only you can edit:
        <code className="block">
          insert into public.admins (user_id) select id from auth.users where email = &apos;you@example.com&apos;;
        </code>
      </li>
      <li>
        Add the two lines from <code>.env.local.example</code> to your <code>.env.local</code>, fill in the project URL
        and the publishable key, and restart the site. On Vercel, add the same two values under Environment Variables and redeploy.
      </li>
    </ol>
  </Door>
);

export const NeedsSchema = ({ detail }: { detail: string }) => (
  <Door>
    <h1>The database isn’t ready</h1>
    <p>
      If this is a new project, run <code>supabase/schema.sql</code> in the Supabase SQL Editor, then reload. Free
      projects also pause after a quiet week; you can wake yours up from the Supabase dashboard.
    </p>
    <p className="error">{detail}</p>
    <SignOut />
  </Door>
);

export const NotAllowed = ({ email }: { email: string }) => (
  <Door>
    <h1>This account can’t edit the site</h1>
    <p>
      You’re logged in as {email}, but it isn’t on the admin list. If this is you, run this in the Supabase SQL Editor
      and reload:
    </p>
    <code className="block">
      insert into public.admins (user_id) select id from auth.users where email = &apos;{email}&apos;;
    </code>
    <SignOut />
  </Door>
);
