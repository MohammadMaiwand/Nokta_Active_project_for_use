"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.healthCheck = healthCheck;
exports.readinessCheck = readinessCheck;
exports.getOpenApiSpec = getOpenApiSpec;
exports.getApiDocs = getApiDocs;
exports.getApiOverview = getApiOverview;
const mongoose_1 = __importDefault(require("mongoose"));
const path_1 = __importDefault(require("path"));
const env_1 = require("../config/env");
function databaseStatus() {
    const readyState = mongoose_1.default.connection.readyState;
    return {
        up: readyState === 1,
        readyState
    };
}
function healthCheck(_req, res) {
    const database = databaseStatus();
    const uptimeSeconds = Math.floor(process.uptime());
    res.status(200).json({
        status: 'ok',
        service: 'nokta-academy-backend',
        version: '1.0.0',
        port: env_1.config.port,
        environment: env_1.config.environment,
        uptimeSeconds,
        timestamp: new Date().toISOString(),
        checks: {
            database: database.up ? 'up' : 'unknown'
        }
    });
}
function readinessCheck(_req, res) {
    const database = databaseStatus();
    const ready = database.up;
    const memory = process.memoryUsage();
    res.status(ready ? 200 : 503).json({
        status: ready ? 'ready' : 'not_ready',
        timestamp: new Date().toISOString(),
        memory: {
            rss: memory.rss,
            heapUsed: memory.heapUsed
        },
        checks: {
            database: database.up ? 'up' : 'down'
        }
    });
}
function getOpenApiSpec(_req, res) {
    res.sendFile(path_1.default.join(__dirname, '../../openapi/openapi.json'));
}
function getApiDocs(_req, res) {
    res.type('html').send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Nokta Academy API Docs</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5.11.0/swagger-ui.css" />
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5.11.0/swagger-ui-bundle.js"></script>
  <script>
    window.ui = SwaggerUIBundle({
      url: '/openapi.json',
      dom_id: '#swagger-ui',
      deepLinking: true,
      persistAuthorization: true
    });
  </script>
</body>
</html>`);
}
function getApiOverview(req, res) {
    res.json({
        message: 'Nokta Academy Backend API',
        version: '1.0.0',
        status: 'running',
        endpoints: {
            health: '/health',
            readiness: '/health/ready',
            openApi: '/openapi.json',
            docs: '/api-docs',
            auth: '/api/auth',
            users: '/api/users',
            branches: '/api/branches',
            students: '/api/students',
            teachers: '/api/teachers',
            classes: '/api/classes',
            subjects: '/api/subjects',
            attendance: '/api/attendance',
            exams: '/api/exams',
            results: '/api/results',
            payments: '/api/payments',
            finance: '/api/finance',
            expenses: '/api/expenses',
            families: '/api/families',
            books: '/api/books',
            audit: '/api/audit',
            notifications: '/api/notifications',
            roles: '/api/roles',
            permissions: '/api/permissions',
            dashboard: '/api/dashboard',
            reports: '/api/reports',
            languageSettings: '/api/language-settings',
            admin: '/api/admin'
        }
    });
}
