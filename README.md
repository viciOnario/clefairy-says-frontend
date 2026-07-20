Clefairy Says - Frontend Client 🎮

[English](#english) | [Español](#español)

---

## English

### Description
A Single Page Application (SPA) that acts as the client for the "Clefairy Says" memory game. The application features a secure dashboard for authenticated operators and the core game engine. The UI follows a strict minimalist and industrial aesthetic, prioritizing raw functionality and logic over decorative elements.

### Tech Stack
* **Library:** React 18
* **Build Tool:** Vite
* **Language:** TypeScript
* **Routing:** React Router v6
* **Linting:** ESLint

### Architecture & Design Patterns
* **Component-Based Architecture:** UI broken down into modular pages (`Login`, `Dashboard`, `Game`).
* **State Machine Pattern:** The core game engine utilizes React state to transition strictly between defined operational phases (`IDLE`, `SHOWING`, `WAITING`, `GAMEOVER`).
* **Controlled Components:** Form inputs in the authentication layer are tightly coupled to the component's state, ensuring a single source of truth.
* **Client-Side Routing:** Seamless view transitions without full page reloads, implementing protected routes that verify JWT presence before granting access.

### Setup Instructions
1. Ensure the backend API is running on port 3000.
2. Install dependencies: `npm install`
3. Start the development server: `npm run dev`

---

## Español

### Descripción
Una Single Page Application (SPA) que actúa como cliente para el juego de memoria "Clefairy Says". La aplicación cuenta con un dashboard seguro para operadores autenticados y el motor central del juego. La interfaz gráfica sigue una estricta estética minimalista e industrial, priorizando la funcionalidad cruda y la lógica sobre los elementos decorativos.

### Tecnologías
* **Librería:** React 18
* **Herramienta de Build:** Vite
* **Lenguaje:** TypeScript
* **Enrutamiento:** React Router v6
* **Linting:** ESLint

### Arquitectura y Patrones de Diseño
* **Arquitectura Basada en Componentes:** Interfaz dividida en páginas modulares (`Login`, `Dashboard`, `Game`).
* **Patrón de Máquina de Estados:** El motor central del juego utiliza el estado de React para transicionar estrictamente entre fases operativas definidas (`IDLE`, `SHOWING`, `WAITING`, `GAMEOVER`).
* **Componentes Controlados:** Los inputs del formulario en la capa de autenticación están acoplados al estado del componente, asegurando una única fuente de verdad.
* **Enrutamiento del Lado del Cliente:** Transiciones de vista fluidas sin recargar la página, implementando rutas protegidas que verifican la presencia del JWT antes de otorgar acceso.

### Instrucciones de Instalación
1. Asegúrese de que la API backend se esté ejecutando en el puerto 3000.
2. Instalar dependencias: `npm install`
3. Iniciar el servidor de desarrollo: `npm run dev`

---
*Developed by Jane Systems*