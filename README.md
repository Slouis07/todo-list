# Todo List

A polished, responsive todo application for creating, organizing, completing, editing, and deleting personal tasks. The app also includes authenticated sessions, task search and sorting, status filters, pagination, profile statistics, and clear loading and error states.

## Live Demo

No public deployment is configured yet. Once the application is deployed, the live URL will be listed here.

## Features

- Create new todos
- Mark todos as complete or active
- Edit and delete existing todos
- Search todos by title
- Filter tasks by all, active, or completed status
- Sort tasks and change the sort direction
- Navigate through paginated task results
- View task totals, completed tasks, active tasks, and completion progress
- Sign in and maintain an authenticated session
- Responsive layouts for desktop and mobile devices
- Loading, validation, session-expiration, and API error feedback

## Screenshots

### Desktop

![Todo List app on desktop](https://github.com/user-attachments/assets/21e4adb0-170b-4d76-a2ad-d860e8fa0753)

### Mobile

![Todo List app on mobile](https://github.com/user-attachments/assets/7e776c50-635b-4425-81b2-e2f29a3f89a8)

## Technologies Used

- [React 19](https://react.dev/)
- [React Router](https://reactrouter.com/)
- [Vite](https://vite.dev/)
- JavaScript (ES modules)
- CSS
- [Oxlint](https://oxc.rs/docs/guide/usage/linter.html)
- REST API integration

## Getting Started

### Prerequisites

- Node.js 18 or newer
- npm
- Access to the application's backend API

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/Slouis07/todo-list.git
   cd todo-list
   ```

2. Install the dependencies:

   ```bash
   npm install
   ```

3. Configure the backend API URL. Create or update `.env` in the project root:

   ```env
   VITE_TARGET=https://your-api-url.example.com
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local URL printed by Vite, typically `http://localhost:3001`.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Vite development server with API proxying. |
| `npm run build` | Creates an optimized production build in `dist/`. |
| `npm run preview` | Serves the production build locally for preview. |
| `npm run lint` | Runs Oxlint across the project. |

## Testing and Quality Assurance

The application was tested in an authenticated Chromium browser against the configured backend.

### Responsive and cross-device checks

| Viewport | Result |
| --- | --- |
| 1440 x 900 desktop | No horizontal overflow |
| 1024 x 768 laptop/tablet | No horizontal overflow |
| 768 x 1024 tablet portrait | No horizontal overflow |
| 844 x 390 mobile/tablet landscape | No horizontal overflow |
| 390 x 844 mobile portrait | No horizontal overflow |
| 320 x 568 narrow mobile portrait | No horizontal overflow |

Desktop and mobile screenshots demonstrate the authenticated task workspace. Native iOS and Android devices, Safari, and Firefox should receive an additional device check before production release because this automated pass used Chromium.

### Functionality checks

- [x] Empty task submission is disabled
- [x] Todo creation connects to the API
- [x] Newly created todos remain action-safe until server confirmation
- [x] Todo completion state can be toggled
- [x] Todo text can be edited through the API
- [x] Todo deletion removes temporary test tasks
- [x] All, Active, and Completed filters switch correctly
- [x] Todos, Profile, and About navigation works
- [x] Session-expiration and API failure feedback are displayed
- [x] Temporary CRUD test tasks are cleaned up after testing

### Accessibility and security checks

- Navigation, form controls, task checkboxes, edit buttons, delete buttons, and pagination follow a visible keyboard focus order
- Interactive controls have visible focus styles
- Task controls include meaningful accessible names
- Reduced-motion preferences are supported
- Todo input has a 120-character limit and rejects blank titles
- React escapes rendered task content by default
- Mutating API requests include the session CSRF token and credentials

Run the following commands before release:

```bash
npm run lint
npm run build
npm run preview
```

## Design Decisions

The interface uses a clean, task-focused layout with green accents, neutral surfaces, small rounded corners, and restrained shadows. The design keeps the most frequent actions close to the task list while avoiding dense visual clutter.

CSS is organized by feature areas, including navigation, task entry, filtering and sorting controls, task rows, authentication pages, and profile information. Responsive rules reduce spacing, wrap controls, and keep form elements usable on small screens. Accessible labels, button states, and `role="alert"` messages provide clear feedback for keyboard and screen-reader users.

## Future Improvements

- Deploy the frontend and backend to a production environment
- Add due dates, reminders, priorities, and labels
- Support drag-and-drop task ordering
- Add dark mode and additional theme options
- Allow account registration and password recovery
- Add automated unit, integration, and end-to-end tests
- Improve offline support and add optimistic synchronization
- Add data export and import

## License

This project is licensed under the [MIT License](LICENSE).

## Contact

- GitHub: [@Slouis07](https://github.com/Slouis07)
