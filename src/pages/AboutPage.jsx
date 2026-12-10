function AboutPage() {
  return (
    <main>
      <h2>About This App</h2>

      <p>
        This todo application helps users organize, manage, and track
        their tasks.
      </p>

      <h3>Features</h3>
      <ul>
        <li>Create, edit, and complete todos.</li>
        <li>Search and sort tasks.</li>
        <li>Filter tasks by completion status.</li>
        <li>Manage your account with authentication.</li>
      </ul>

      <h3>Technologies</h3>
      <p>
        This application is built with React, React Router, and Vite.
        React manages the user interface, React Router handles
        navigation, and Vite provides the development and build tools.
      </p>
    </main>
  );
}

export default AboutPage;