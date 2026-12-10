import { Link } from "react-router";

function NotFoundPage() {
  return (
    <main>
      <h2>404 - Page Not Found</h2>

      <p>Sorry, the page you're looking for doesn't exist.</p>

      <Link to="/">Return to the home page</Link>
      {" | "}
      <Link to="/todos">Go to your todos</Link>
    </main>
  );
}

export default NotFoundPage;