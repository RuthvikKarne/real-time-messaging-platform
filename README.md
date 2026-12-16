<div align="center">
  <img src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80" alt="Banner" style="border-radius: 12px; margin-bottom: 20px; width: 100%; max-width: 800px;"/>
  
  <h1 align="center">Real-Time Messaging Application</h1>
  <p align="center">
    <strong>A full-stack real-time chat application.</strong>
  </p>

  <p align="center">
    <img src="https://img.shields.io/badge/Spring_Boot-3.4.5-6DB33F?style=for-the-badge&logo=springboot&logoColor=white" alt="Spring Boot" />
    <img src="https://img.shields.io/badge/Java-21-ED8B00?style=for-the-badge&logo=java&logoColor=white" alt="Java" />
    <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" />
    <img src="https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
    <img src="https://img.shields.io/badge/Redis-DC382D?style=for-the-badge&logo=redis&logoColor=white" alt="Redis" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind" />
  </p>
</div>

<br />

<p align="center">
  <a href="https://github.com/RuthvikKarne/real-time-messaging-platform/actions/workflows/frontend-ci.yml"><img src="https://github.com/RuthvikKarne/real-time-messaging-platform/actions/workflows/frontend-ci.yml/badge.svg" alt="Project CI" /></a>
</p>

<h2>🌟 Overview</h2>
<p>
  This project is a modern real-time chat application featuring a <strong>React 19 (Vite)</strong> frontend and a <strong>Spring Boot 3</strong> backend. The system utilizes a hybrid architecture: REST APIs handle stateless transactions like authentication and chat history, while <strong>WebSockets (STOMP over SockJS)</strong> provide instant duplex message delivery, typing indicators, and real-time presence tracking.
</p>

<hr />

<h2>🏗️ Architecture & Tech Stack</h2>

<table width="100%">
  <tr>
    <td width="50%" valign="top">
      <h3>Frontend (React + Vite)</h3>
      <ul>
        <li><strong>React 19:</strong> Functional components & hooks.</li>
        <li><strong>Tailwind CSS:</strong> Highly customized UI tokens.</li>
        <li><strong>StompJS & SockJS:</strong> Real-time STOMP WebSocket client.</li>
        <li><strong>State Management:</strong> Context APIs (AuthContext, ChatContext) for active session state.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>Backend (Spring Boot)</h3>
      <ul>
        <li><strong>Java 21 & Spring Boot 3.4.x:</strong> REST API and WebSocket backend.</li>
        <li><strong>Spring Security + JWT:</strong> Stateless API and WebSocket handshake authentication.</li>
        <li><strong>MongoDB:</strong> Document storage for users, messages, and chat rooms.</li>
        <li><strong>Redis:</strong> User presence tracking and session management.</li>
        <li><strong>Spring WebSockets:</strong> STOMP message broker for real-time events.</li>
      </ul>
    </td>
  </tr>
</table>

<div align="center">
  <img src="./docs/architecture.svg" width="100%" alt="Animated architecture diagram: React client uses REST and STOMP with Spring Boot; MongoDB persists chat data and Redis tracks presence." />
</div>

<p align="center"><a href="#local-quality-checks">Run the project locally</a> · <a href="https://github.com/RuthvikKarne/real-time-messaging-platform/actions/workflows/frontend-ci.yml">View CI</a></p>

<hr />

<h2>🚀 Key Features</h2>
<ul>
  <li>💬 <strong>Real-Time Messaging:</strong> Instant delivery across direct and group chat rooms using WebSockets.</li>
  <li>🟢 <strong>Presence Tracking:</strong> Live online/offline status updates powered by Redis session management.</li>
  <li>⌨️ <strong>Typing Indicators:</strong> See when someone is actively typing in a chat.</li>
  <li>🔒 <strong>Secure Auth:</strong> JWT-based authentication for both REST calls and STOMP connections.</li>
  <li>🎨 <strong>Responsive UI:</strong> Contact modals, group settings, and responsive layouts.</li>
</ul>

<hr />

<h2 id="local-quality-checks">🧪 Quality Checks</h2>
<p>The backend suite covers authentication conflicts, password hashing, username/email login, invalid credentials, and Spring context startup.</p>

<pre><code>cd realtimechatapplication/ChatBot
bash ./mvnw --batch-mode test
</code></pre>

<p>The frontend checks run from the repository root:</p>
<pre><code>npm ci
npm run lint
npm run build
</code></pre>

<p>All four checks run in GitHub Actions on pushes and pull requests.</p>

<h2>💻 Quick Start (Local Development)</h2>

<h3>1. Backend Setup</h3>
<p>Ensure you have Java 21, Docker, and Maven installed. These commands start the backend and its MongoDB and Redis dependencies locally.</p>
<pre><code># 1. Navigate to the backend directory
cd realtimechatapplication/ChatBot

# 2. Copy the environment variables template
cp .env.example .env

# 3. Start MongoDB and Redis using Docker Compose
docker compose up -d mongodb redis

# 4. Run the Spring Boot application (loads .env automatically)
./mvnw spring-boot:run
</code></pre>
<p><em>The backend will be available at <code>http://localhost:8080</code>.</em></p>

<h3>2. Frontend Setup</h3>
<p>In a second terminal, return to the repository root before starting the Vite frontend.</p>
<pre><code># 1. Navigate to the project root
cd ..

# 2. Install dependencies
npm install

# 3. Start the Vite development server
npm run dev
</code></pre>
<p><em>The frontend will be available at <code>http://localhost:5173</code>.</em></p>

<hr />

<h2>🧪 Tests</h2>
<p>The backend currently includes one Spring Boot application context smoke test. Run it from the backend directory:</p>
<pre><code>cd realtimechatapplication/ChatBot
./mvnw test
</code></pre>
<p>This verifies that the Spring context loads with the test profile; it does not cover the REST endpoints, JWT rules, or WebSocket message flows. The frontend has lint and production build scripts:</p>
<pre><code># From the repository root
npm run lint
npm run build
</code></pre>

<hr />

<h2>📡 WebSocket (STOMP) API</h2>
<ul>
  <li><strong>Endpoint:</strong> <code>http://localhost:8080/ws</code> (Token passed in STOMP headers)</li>
  <li><strong>Subscribe Channels:</strong> 
    <ul>
      <li><code>/topic/room/{roomId}</code> (Room Broadcasts)</li>
      <li><code>/user/queue/messages</code> (Private Delivery)</li>
      <li><code>/topic/presence</code> (Online/Offline events)</li>
    </ul>
  </li>
  <li><strong>Send Destinations:</strong>
    <ul>
      <li><code>/app/chat.send</code> (Group Messages)</li>
      <li><code>/app/chat.private</code> (Direct Messages)</li>
      <li><code>/app/typing</code> (Typing Indicators)</li>
    </ul>
  </li>
</ul>

<br />
<div align="center">
  <p>Built with ❤️ using Spring Boot & React.</p>
</div>
