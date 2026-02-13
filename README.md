# ⏳ Time Reminder Electron

> **"Master Your Time, Own Your Day."**

Time Reminder is a sleek, modern, and unobtrusive desktop application designed to keep you on track with your daily schedule. Built with Electron, it silently runs in the background and gracefully nudges you when it's time to shift gears.

With a beautiful glassmorphism interface and smart notifications, productivity has never looked this good.

---

## ✨ Features that Fascinate

-   **🔔 Smart Reminders**: Automatically detects when a new task starts and notifies you with a system notification and a gentle popup.
-   **🔊 Audio Alerts**: Never miss a beat with custom retro-game style alarm sounds.
-   **📅 Flexible Scheduling**: Set tasks for specific days of the week or your entire routine.
-   **💎 Glassmorphism Design**: A stunning, modern dark-mode interface that feels premium and native.
-   **Tray Integration**: Minimizes to your system tray to keep your workspace clutter-free.

---

## 📸 See It in Action

### 1. The Command Center
Your main dashboard displays the current time, the active task, and your full schedule at a glance. The active task is highlighted with a glowing border so you always know what to focus on.

![Dashboard](screenshots/Screenshot_180.jpg)

### 2. Effortless Task Management
Adding a new task is simple. Just set the time, describe your mission, and select the days it applies to. 

![Add Task Modal](screenshots/Screenshot_181.jpg)

### 3. Smart Notifications
When the time comes, Time Reminder wakes up to let you know. Whether it's a meeting, a coding block, or a lunch break, you'll be alerted instantly.

![Notification Popup](screenshots/Screenshot_182.jpg)

---

## 🚀 Getting Started

### Prerequisites
-   Node.js installed on your machine.
-   Git.

### Installation

1.  **Clone the repository**
    ```bash
    git clone https://github.com/yourusername/time-reminder-electron.git
    cd time-reminder-electron
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

3.  **Run the application**
    ```bash
    npm start
    ```

### Packaging for Release
To build the app for your OS:
```bash
# Example for Windows
npx electron-packager . TimeReminder --platform=win32 --arch=x64
```

---

## 🛠 Tech Stack

-   **Electron**: For cross-platform desktop capabilities.
-   **HTML5 & CSS3**: Custom-built UI with no heavy frameworks.
-   **Vanilla JavaScript**: Lightweight and fast renderer logic.
-   **Node.js**: Backend process management.

---

## 📝 Configuration

Your schedule is automatically saved to your system's user data folder, but you can also find a `tasks.json` in the app directory to see the structure:

```json
[
  {
    "id": 1,
    "start": "09:00",
    "end": "12:00",
    "task": "Deep Work",
    "days": [1, 2, 3, 4, 5] // Mon-Fri
  }
]
```

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

**Happy Coding!** 🚀
