import { useEffect, useState } from "react";
import { useAuth } from "../contexts/useAuth";
import { useNavigate } from "react-router";

function ProfilePage() {
  const { email, token, expireSession } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    active: 0,
    percentage: 0,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchProfileStats() {
      setIsLoading(true);
      setError("");

      try {
        const response = await fetch("/api/tasks?limit=99", {
          headers: {
            "X-CSRF-TOKEN": token,
          },
          credentials: "include",
        });

        if (response.status === 401) {
          expireSession();
          navigate("/login", { replace: true });
          return;
        }

        if (!response.ok) {
          throw new Error("Failed to load profile statistics.");
        }

        const data = await response.json();
        const tasks = data.tasks || [];

        const total = tasks.length;
        const completed = tasks.filter(
          (todo) => todo.isCompleted
        ).length;
        const active = total - completed;
        const percentage =
          total === 0 ? 0 : Math.round((completed / total) * 100);

        setStats({
          total,
          completed,
          active,
          percentage,
        });
      } catch (error) {
        setError(error.message);
      } finally {
        setIsLoading(false);
      }
    }

    if (token) {
      fetchProfileStats();
    }
  }, [token, expireSession, navigate]);

  return (
    <main>
      <h2>My Profile</h2>

      <p>
        <strong>Name:</strong> {email}
      </p>

      {isLoading ? (
        <p>Loading profile statistics...</p>
      ) : error ? (
        <p role="alert">{error}</p>
      ) : (
        <section>
          <h3>Todo Statistics</h3>

          <p>Total todos: {stats.total}</p>
          <p>Completed todos: {stats.completed}</p>
          <p>Active todos: {stats.active}</p>
          <p>Completion rate: {stats.percentage}%</p>
        </section>
      )}
    </main>
  );
}

export default ProfilePage;