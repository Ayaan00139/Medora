# Medora

My very first full-stack web development project! Built early on while learning backend servers, databases, and APIs—nothing fancy or over-engineered, just a milestone of where I started.

## What It Does
Medora is a web platform designed to connect medical donors, NGOs, and people in need so unused medicines and medical equipment don't go to waste.

* **Dashboards:** Separate views for Admins, NGOs, Donors, and Needy users.
* **Medicine & Equipment Finder:** Browse and request available medical supplies.
* **Image & AI Integration:** Uses Cloudinary for uploads and `@google/genai` for assistance.

## Project Structure
* `frontend/` — HTML, CSS, and client-side assets.
* `server.js` — Node.js & Express backend server and MySQL routes.
* `package.json` — Dependencies and start scripts.

## Tech Used
* **Backend:** Node.js, Express
* **Database:** MySQL (`mysql2`)
* **Frontend:** HTML, CSS, JavaScript
* **Other:** Cloudinary, Google GenAI SDK

## How to Run
1. Install dependencies:
   ```bash
   npm install
   ```
2. Add your database and API keys to a `.env` file.
3. Start the server:
   ```bash
   npm start
   ```
