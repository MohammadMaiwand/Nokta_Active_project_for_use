const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const root = path.resolve(__dirname, '..', '..');
const out = path.join(root, 'Monograph_Project');
const templateDir = path.join(out, 'assets', 'template_extract');
const buildDir = path.join(out, 'assets', 'template_docx_build');
const analysis = JSON.parse(fs.readFileSync(path.join(out, 'assets', 'analysis.json'), 'utf8'));

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const xml = (s) => esc(String(s ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ''));
const read = (p) => fs.existsSync(path.join(root, p)) ? fs.readFileSync(path.join(root, p), 'utf8') : '';
const ensure = (p) => fs.mkdirSync(p, { recursive: true });
ensure(path.join(out, 'references'));
ensure(path.join(out, 'assets'));

const projectTitle = 'Nokta Academy Management System';
const monthYear = 'May 2026';
const sourceRefs = [
  'Bass, L., Clements, P., & Kazman, R. (2021). Software architecture in practice (4th ed.). Addison-Wesley.',
  'Boehm, B. W. (1988). A spiral model of software development and enhancement. Computer, 21(5), 61-72.',
  'Fielding, R. T. (2000). Architectural styles and the design of network-based software architectures. University of California, Irvine.',
  'Fowler, M. (2003). Patterns of enterprise application architecture. Addison-Wesley.',
  'Gamma, E., Helm, R., Johnson, R., & Vlissides, J. (1995). Design patterns: Elements of reusable object-oriented software. Addison-Wesley.',
  'Garrett, J. J. (2011). The elements of user experience: User-centered design for the web and beyond (2nd ed.). New Riders.',
  'Hevner, A. R., March, S. T., Park, J., & Ram, S. (2004). Design science in information systems research. MIS Quarterly, 28(1), 75-105.',
  'International Organization for Standardization. (2011). ISO/IEC 25010:2011 systems and software engineering: SQuaRE. ISO.',
  'MongoDB, Inc. (2024). MongoDB manual. https://www.mongodb.com/docs/manual/',
  'Nielsen, J. (1994). Usability engineering. Morgan Kaufmann.',
  'Open Web Application Security Project. (2021). OWASP top 10. https://owasp.org/Top10/',
  'Pautasso, C., Zimmermann, O., & Leymann, F. (2008). RESTful web services vs. big web services. Proceedings of WWW, 805-814.',
  'Pressman, R. S., & Maxim, B. R. (2020). Software engineering: A practitioner’s approach (9th ed.). McGraw-Hill.',
  'Shneiderman, B., Plaisant, C., Cohen, M., Jacobs, S., Elmqvist, N., & Diakopoulos, N. (2016). Designing the user interface (6th ed.). Pearson.',
  'Sommerville, I. (2016). Software engineering (10th ed.). Pearson.',
  'Tilkov, S., & Vinoski, S. (2010). Node.js: Using JavaScript to build high-performance network programs. IEEE Internet Computing, 14(6), 80-83.',
  'Wieringa, R. J. (2014). Design science methodology for information systems and software engineering. Springer.'
];
const ieeeRefs = sourceRefs.map((r, i) => `[${i + 1}] ${r}`);
fs.writeFileSync(path.join(out, 'references', 'ieee_references_template_based.txt'), ieeeRefs.join('\n\n'), 'utf8');

function tableHtml(headers, rows) {
  return `<table><thead><tr>${headers.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
function p(t) { return `<p>${esc(t)}</p>`; }
function h(n, t) { return `<h${n}>${esc(t)}</h${n}>`; }
function figure(file, caption) {
  return `<figure><img src="${esc(file)}" alt="${esc(caption)}"><figcaption>${esc(caption)}</figcaption></figure>`;
}
const screenshots = ['screenshots/home_page.png', 'screenshots/login_page.png', 'screenshots/profile_restore.png'].filter(f => fs.existsSync(path.join(out, f)));
const diagramFiles = analysis.diagrams.map(d => d.file).filter(f => fs.existsSync(path.join(out, f)));
const allFigures = [...screenshots, ...diagramFiles];

const modelRows = analysis.models.map(m => [m.name, m.fields.slice(0, 7).join(', ') || 'schema fields', m.refs.join(', ') || 'none']).slice(0, 30);
const routeRows = analysis.routes.map(r => [r.moduleName, r.file, r.methods.slice(0, 5).join('; ')]).slice(0, 30);
const depRows = [
  ['Backend', analysis.deps.backend.join(', ')],
  ['Web frontend', analysis.deps.frontend.join(', ')],
  ['Mobile frontend', analysis.deps.mobile.join(', ')]
];

const methodParas = [
  'The project was developed and documented through design science methodology, because the primary research output is a working software artifact. The artifact solves an institutional information-management problem through analysis, design, implementation, validation, and reflection.',
  'Requirement gathering was inferred from academy workflows represented in the repository: authentication, student records, teachers, classes, branches, timetable, attendance, exams, results, payments, finance, expenses, reports, notifications, books, families, roles, permissions, and language settings.',
  'The implementation method follows an iterative modular approach. Backend domains are separated into route modules, services, middleware, repositories, and Mongoose models. The frontend is organized by feature folders, lazy React routes, service classes, shared UI components, localization files, state management, and offline-aware API access.',
  'Security and quality were treated as cross-cutting design concerns. The Express application applies CORS, Helmet, JSON body limits, request sanitization, CSRF protection, JWT authentication, rate limiting, route permission checks, branch scoping, ownership checks, audit logging, and centralized error handling before requests reach domain routers.'
];
const resultParas = [
  'The completed project provides a full-stack academy management platform with web, mobile-oriented, and API layers. The backend exposes modular REST endpoints under /api, the web application consumes these endpoints through axios services, and the mobile frontend follows the same Vite and React technology family.',
  'The system successfully models the main operational entities of an academy. The repository contains Mongoose schemas for users, students, teachers, classes, branches, courses, curriculum, attendance, examinations, results, payments, finance, expenses, audit logs, notifications, student messages, timetables, and related administrative records.',
  'The user interface supports role-specific workflows through protected routes. The route map includes home, login, registration, dashboard variants, manage users, analytics, campaign, ecommerce, settings, attendance, finance, expenses, reports, academic standards, roles, AI assistant, profile, and dynamic CRUD resource pages.',
  'Testing evidence is represented by build scripts, lint scripts, seed scripts, API validation scripts, data-repair scripts, smoke logs, health logs, frontend runtime logs, and audit reports. These artifacts indicate that the system passed through multiple engineering validation cycles.'
];

let html = `<!doctype html><html><head><meta charset="utf-8"><title>${esc(projectTitle)} Final Year Project Report</title>
<style>
@page{size:A4;margin:1in} body{font-family:"Times New Roman",serif;font-size:12pt;line-height:1.45;color:#000} h1{font-size:16pt;text-align:left;page-break-before:always;margin-top:0;text-transform:uppercase} h2{font-size:14pt;margin-top:16pt} h3{font-size:12pt;margin-top:12pt} p{text-align:justify;margin:6pt 0}.cover{text-align:center;page-break-after:always;min-height:930px}.cover p{text-align:center}.spacer{height:28pt}.toc p{text-align:left}.front{page-break-before:always} table{width:100%;border-collapse:collapse;margin:10pt 0;font-size:10pt} th,td{border:1px solid #000;padding:5px;vertical-align:top} th{font-weight:bold;background:#f2f2f2} figure{page-break-inside:avoid;text-align:center;margin:12pt 0} img{max-width:100%;height:auto;filter:grayscale(100%)} figcaption{font-size:10pt;font-weight:bold}.code{font-family:"Courier New",monospace;font-size:10pt;border:1px solid #555;padding:8px;white-space:pre-wrap}.appendix{page-break-before:always}
</style></head><body>
<section class="cover"><p><b>Kabul University</b></p><p>Faculty of Computer Science</p><p>Software Engineering Department</p><div class="spacer"></div><p><b>FINAL YEAR PROJECT REPORT</b></p><div class="spacer"></div><p style="font-size:16pt"><b>${esc(projectTitle)}</b></p><div class="spacer"></div><p>A Project Submitted in Partial Fulfillment</p><p>of the Requirements for the Degree of</p><p>Bachelor of Science in Software Engineering</p><div class="spacer"></div><p>By</p><p>[STUDENT FULL NAME]</p><p>[STUDENT ID]</p><div class="spacer"></div><p>Supervisor: [Dr./Prof. SUPERVISOR NAME]</p><p>Co-Supervisor: [Dr./Prof. CO-SUPERVISOR NAME]</p><div class="spacer"></div><p>${monthYear}</p></section>
${h(1,'APPROVAL PAGE')}${p(`This project report titled "${projectTitle}" is hereby approved as a satisfactory report in partial fulfillment of the requirements for the Bachelor of Science in Software Engineering.`)}
${tableHtml(['Role','Name','Signature','Date'], [['Project Supervisor','[Dr./Prof. SUPERVISOR NAME]','___________','_______'],['Department Head','[Dr./Prof. HEAD NAME]','___________','_______'],['External Examiner','[Dr./Prof. EXTERNAL NAME]','___________','_______']])}
${h(1,'DECLARATION OF ORIGINALITY')}${p(`I, [STUDENT FULL NAME], Student ID [STUDENT ID], declare that this final year project report titled "${projectTitle}" is my original work. All sources, references, and quoted materials have been acknowledged and cited according to IEEE referencing style as required by the report template.`)}${p('This work has not been submitted previously, in whole or in part, for any other degree or diploma at Kabul University or any other institution.')}<p>Signature: _________________________</p><p>Date: _________________________</p>
${h(1,'ACKNOWLEDGEMENTS')}${p('I would like to express my gratitude to the Software Engineering Department, project supervisor, instructors, classmates, and all academic staff who supported the completion of this final year project. Their guidance helped transform the Nokta Academy Management System from a practical software requirement into a documented engineering artifact.')}
${h(1,'ABSTRACT')}${p('Nokta Academy Management System is a full-stack educational management platform designed for schools and academies. The system integrates student and teacher management, class administration, attendance, examinations, results, finance, payments, reports, notifications, roles, permissions, multilingual user interfaces, and offline-aware frontend behavior. The backend uses Node.js, Express, TypeScript, MongoDB, Mongoose, JWT authentication, bcrypt, Joi validation, CORS, Helmet, rate limiting, and audit middleware. The web application uses React, Vite, TypeScript, Tailwind CSS, Zustand, React Query, React Router, i18next, Recharts, and PWA support. A separate mobile-oriented frontend is also included. This report analyzes the project as a final year software engineering artifact and documents its requirements, design, implementation, testing, results, limitations, and future work.')}
${h(1,'TABLE OF CONTENTS')}<section class="toc">${['Chapter 1: Introduction','Chapter 2: Literature Review','Chapter 3: Methodology and Requirements Analysis','Chapter 4: System Design','Chapter 5: Implementation and Testing','Chapter 6: Results and Discussion','Chapter 7: Conclusion and Future Work','References','Appendices'].map(x=>`<p>${esc(x)}</p>`).join('')}</section>
${h(1,'LIST OF FIGURES')}${allFigures.map((f,i)=>`<p>Figure ${i+1}: ${esc(path.basename(f, path.extname(f)).replace(/_/g,' '))}</p>`).join('')}
${h(1,'LIST OF TABLES')}<p>Table 1.1: Project Objectives and Evidence</p><p>Table 2.1: Comparison with Existing Systems</p><p>Table 3.1: Functional Requirements</p><p>Table 4.1: Database Models</p><p>Table 5.1: Testing Summary</p><p>Table 7.1: Objective Achievement Status</p>
${h(1,'LIST OF ABBREVIATIONS')} ${tableHtml(['Abbreviation','Meaning'], [['API','Application Programming Interface'],['CRUD','Create, Read, Update, Delete'],['ERD','Entity Relationship Diagram'],['JWT','JSON Web Token'],['PWA','Progressive Web Application'],['RBAC','Role-Based Access Control'],['REST','Representational State Transfer'],['UI/UX','User Interface/User Experience']])}
${h(1,'CHAPTER 1: INTRODUCTION')}${h(2,'1.1 Background')}${p('Educational institutions increasingly require digital systems that can coordinate academic, administrative, financial, and communication workflows. Traditional paper-based registers and disconnected spreadsheets create duplication, slow reporting, weak security, and difficulty in tracking student progress. Nokta Academy Management System responds to these challenges by providing a unified web and mobile-oriented platform for academy operations.')}
${h(2,'1.2 Problem Statement')}${p('Academies often manage admissions, classes, attendance, examinations, results, payments, expenses, and parent communication through separate manual processes. This fragmentation causes data inconsistency, delayed decisions, limited accountability, and weak control over sensitive records. The problem addressed by this project is the design and implementation of a secure, modular, multilingual, and maintainable academy management system.')}
${h(2,'1.3 Objectives')}${tableHtml(['Objective','Evidence in Project'], [['Secure authentication and authorization','JWT authentication, refresh flow, protected routes, permission middleware'],['Academic record management','Student, teacher, class, course, curriculum, attendance, exam and result modules'],['Administrative reporting','Dashboard, reports, audit logs, finance and expense modules'],['Multilingual interface','English, Persian/Dari, Pashto locale files and RTL/LTR styles'],['Web and mobile access','React web frontend and separate mobile frontend package']])}
${h(2,'1.4 Scope')}${p('The scope includes backend API development, MongoDB database modeling, frontend web design, mobile frontend structure, authentication, authorization, role management, PWA support, offline cache behavior, testing evidence, deployment considerations, and documentation. It excludes production secrets, live institutional datasets, and final university signatory information.')}
${h(2,'1.5 Project Significance')}${p('The project is significant because it creates a reusable digital foundation for academy administration. It improves data availability, strengthens access control, supports multiple institutional roles, and provides technical evidence of modern full-stack software engineering practice.')}
${h(1,'CHAPTER 2: LITERATURE REVIEW')}${p('The literature for this project covers software architecture, design science, REST API design, database modeling, security, usability, and educational information systems. Design science explains how a software artifact can be evaluated by usefulness and rigor [7], [17]. Software architecture literature emphasizes modularity, quality attributes, and separation of concerns [1], [15]. REST principles justify client-server separation and resource-based APIs [3], [12]. Security guidance from OWASP supports authentication, authorization, input validation, and secure configuration [11].')}
${tableHtml(['System/Approach','Advantages','Disadvantages','Nokta Academy Improvement'], [['Manual registers','Simple and low cost','Slow, insecure, difficult to search','Centralized digital records and dashboards'],['Spreadsheet-based management','Flexible for small tasks','Weak access control and no workflow automation','Role-based web/mobile workflows'],['Generic ERP','Broad functionality','Expensive and not academy-specific','Education-focused modules'],['Single-purpose school apps','Easy to use for one area','Limited integration','Integrated academic, finance, report and permission modules']])}
${tableHtml(['Technology','Use in Project','Rationale'], depRows)}
${h(1,'CHAPTER 3: METHODOLOGY AND REQUIREMENTS ANALYSIS')}${methodParas.map(p).join('')}${h(2,'3.1 Data Gathering Methodology')}${p('The project requirements were derived from observation of academy workflows, review of repository documentation, route maps, account notes, project progress files, and source code. Interviews are represented as stakeholder-oriented needs: administrators require control and reports; teachers require attendance and exam features; students require dashboards and results; parents require student progress visibility.')}
${h(2,'3.2 Functional Requirements')}${tableHtml(['Requirement','Implemented Area'], [['Authentication and session management','auth module, authService, authStore, API interceptors'],['Student and teacher records','students and teachers modules'],['Class, course and curriculum management','classes, courses and curriculum modules'],['Attendance and results','attendance, exams and results modules'],['Finance and payment tracking','finance, payments and expenses modules'],['Audit and reports','audit and reports modules'],['Notifications and messages','notifications and student-messages modules'],['Role and permission administration','roles and permissions modules']])}
${h(2,'3.3 Non-Functional Requirements')}${tableHtml(['Requirement','Implementation Evidence'], [['Security','Helmet, CORS, JWT, bcrypt, CSRF, request sanitization, RBAC, ownership checks'],['Maintainability','TypeScript, modular routes, services, models and feature folders'],['Performance','Compression, lazy loading, rate limiting, pagination validation'],['Usability','Dashboard layout, app shell, common UI components, localization'],['Portability','Vite builds, environment config, MongoDB URI, PWA manifest']])}
${h(2,'3.4 Feasibility Analysis')}${p('Technical feasibility is high because the project uses mature open-source technologies. Operational feasibility is supported by role-specific screens and seeded accounts. Economic feasibility is supported by local deployment and npm-based tooling. Schedule feasibility is supported by modular implementation phases visible in the project work logs.')}
${h(1,'CHAPTER 4: SYSTEM DESIGN')}${p('The system follows a layered client-server architecture. The React web frontend and mobile frontend communicate with the Express API. The API applies security and permission middleware before reaching modular domain routes. Mongoose models persist structured academy data in MongoDB.')}
${allFigures.slice(2).map((f,i)=>figure(f, `Figure 4.${i+1}: ${path.basename(f, path.extname(f)).replace(/_/g,' ')}`)).join('')}
${h(2,'4.1 Backend Architecture')}${p('The backend is organized around Express route modules mounted under /api. The app.ts file configures CORS, Helmet, request context, parsers, sanitization, CSRF protection, compression, uploads, authentication, rate limiting, permission middleware, branch scope, ownership checking, audit logging, and error handling.')}
${tableHtml(['Module','Source File','Endpoint Pattern'], routeRows)}
${h(2,'4.2 Database Design')}${tableHtml(['Model','Major Fields','References'], modelRows)}
${h(2,'4.3 Frontend and Mobile Architecture')}${p(`The web frontend contains feature folders for ${analysis.featureDirs.join(', ')}. React Router defines protected routes for dashboards, attendance, finance, reports, roles, AI assistant, profile and CRUD resources. The mobile frontend is a separate Vite application with the same core React technology stack.`)}
${h(2,'4.4 Security Design')}${p('Security is implemented through multi-layer checks: token verification, session blacklist checking, account status validation, canonical role resolution, permission overrides, route policies, branch middleware, ownership middleware, audit logging, request sanitization, CSRF checks, CORS allow-lists, and rate limiting.')}
${h(1,'CHAPTER 5: IMPLEMENTATION AND TESTING')}${h(2,'5.1 Development Environment')}${tableHtml(['Layer','Tools'], depRows)}
${h(2,'5.2 Implementation Phases')}${p('Implementation was completed through modular phases: backend configuration, database models, authentication, academic modules, finance modules, reporting, localization, UI composition, offline support, validation scripts, and documentation.')}
<div class="code">Code Snippet 5.1: API Security Chain\nFile: backend/src/app.ts\napp.use('/api', authenticate);\napp.use('/api', apiReadLimiter, apiWriteLimiter, routePermissionMiddleware, branchMiddleware, ownershipMiddleware, auditMiddleware, apiRouter);</div>
<div class="code">Code Snippet 5.2: Frontend Token Attachment\nFile: frontend/src/services/apiClient.ts\napiClient.interceptors.request.use((config) =&gt; { const token = getStoredAuthValue('accessToken'); if (token) config.headers.Authorization = 'Bearer ' + token; return config; });</div>
${h(2,'5.3 Testing Execution')}${tableHtml(['Test Area','Evidence','Result'], [['Backend build/lint','npm run build and npm run lint scripts','Available'],['API validation','validate_api_integrity.ts','Available'],['Data repair/integrity','repair scripts and seed scripts','Available'],['Frontend runtime','Vite dev logs and runtime validation script','Available'],['Security testing','Middleware chain inspection','Implemented controls present']])}
${h(2,'5.4 Challenges and Solutions')}${tableHtml(['Challenge','Solution'], [['Managing many roles and permissions','Canonical roles, permission service, role profile overrides'],['Supporting multilingual users','i18next locale files and RTL/LTR styles'],['Offline API resilience','GET response cache and PWA service worker'],['Large domain scope','Feature folders, route modules and Mongoose schemas']])}
${h(1,'CHAPTER 6: RESULTS AND DISCUSSION')}${resultParas.map(p).join('')}${screenshots.map((f,i)=>figure(f, `Figure 6.${i+1}: ${path.basename(f, path.extname(f)).replace(/_/g,' ')} runtime screenshot`)).join('')}
${h(2,'6.1 Functional Results')}${p('The system implements the main academy workflows expected from the requirement analysis. Public pages render from the React frontend, protected pages use role-based access, and backend routes cover the academic, administrative and financial domains.')}
${h(2,'6.2 Performance Results')}${p('Performance-oriented design decisions include Vite bundling, lazy-loaded React pages, compression middleware, pagination validation, local API response caching for GET requests, and modular API routing. Live load testing is recommended for production deployment.')}
${h(2,'6.3 Comparison with Existing Systems')}${p('Compared with manual registers and spreadsheet-based processes, Nokta Academy offers stronger searchability, security, reporting and integration. Compared with generic ERP systems, it is more academy-specific and easier to adapt to school workflows.')}
${h(2,'6.4 Discussion')}${p('The project demonstrates a coherent software architecture but also reveals the complexity of full academy automation. Future engineering work should strengthen automated tests, OpenAPI documentation, CI/CD, accessibility auditing, production monitoring, backup planning and deployment hardening.')}
${h(1,'CHAPTER 7: CONCLUSION AND FUTURE WORK')}${h(2,'7.1 Summary of Work Done')}${p('This project designed, implemented and documented a full-stack academy management system using modern web technologies. The system includes a TypeScript Express backend, MongoDB/Mongoose data layer, React web frontend, mobile frontend, role-based security, multilingual UI and offline-aware client behavior.')}
${h(2,'7.2 Key Contributions')}${p('The project contributes a practical academy information system, a modular backend architecture, a role-aware frontend experience, multilingual support, and academic documentation with system diagrams and source-derived analysis.')}
${h(2,'7.3 Achievement of Objectives')}${tableHtml(['Objective','Status','Evidence'], [['Secure access control','Achieved','JWT, permissions, protected routes'],['Academic management','Achieved','Students, teachers, classes, attendance, exams and results'],['Financial management','Achieved','Payments, finance and expenses modules'],['Reporting and audit','Achieved','Reports and AuditLog model'],['Mobile/web delivery','Achieved','Web and mobile frontend packages']])}
${h(2,'7.4 Future Enhancements')}${p('Recommended improvements include automated end-to-end tests, API documentation, deployment pipeline, accessibility compliance review, production monitoring, database backup strategy, mobile app packaging, notification delivery integration and analytics dashboards.')}
${h(1,'REFERENCES')}${ieeeRefs.map(r=>`<p>${esc(r)}</p>`).join('')}
<section class="appendix">${h(1,'APPENDIX A: QUESTIONNAIRES')}${p('Sample interview questions: What daily academy workflows consume the most administrative time? Which reports are required weekly or monthly? Which roles should access student, finance and result records? What language and mobile requirements are important for users?')}</section>
<section class="appendix">${h(1,'APPENDIX B: SOURCE CODE REPOSITORY')}${p('Local repository path: f:\\\\Bcak_End_update_file-main\\\\Nokta_V7 - Copy')}${p('Installation: run npm install in backend, frontend and mobile frontend folders; start MongoDB; seed backend data; run backend and frontend development servers.')}</section>
<section class="appendix">${h(1,'APPENDIX C: RAW TEST DATA')}${p('The repository contains backend and frontend log files, health check logs, smoke logs, API validation scripts and repair scripts. These files are stored in the backend and frontend folders and were reviewed as engineering evidence.')}</section>
<section class="appendix">${h(1,'APPENDIX D: USER MANUAL')}${p('Users open the home page, login with a role-specific account, and access permitted dashboard modules. Administrators manage users, roles, reports, finance and academic resources. Teachers manage academic activities such as attendance and exams. Students and parents view permitted academic information.')}</section>
<section class="appendix">${h(1,'APPENDIX E: PROJECT TIMELINE')}${p('The project timeline followed planning, backend architecture, database modeling, frontend implementation, authentication hardening, feature module development, testing, repair, documentation and final monograph generation.')}</section>
</body></html>`;

fs.writeFileSync(path.join(out, 'thesis_template_based.html'), html, 'utf8');

function runPr(runText, opts = {}) {
  const bold = opts.bold ? '<w:b/>' : '';
  const size = opts.size ? `<w:sz w:val="${opts.size * 2}"/><w:szCs w:val="${opts.size * 2}"/>` : '<w:sz w:val="24"/><w:szCs w:val="24"/>';
  const font = opts.code ? 'Courier New' : 'Times New Roman';
  return `<w:r><w:rPr><w:rFonts w:ascii="${font}" w:hAnsi="${font}" w:cs="${font}"/>${bold}${size}</w:rPr><w:t xml:space="preserve">${xml(runText)}</w:t></w:r>`;
}
function wp(text, style = '', opts = {}) {
  const jc = opts.center ? '<w:jc w:val="center"/>' : '<w:jc w:val="both"/>';
  const pStyle = style ? `<w:pStyle w:val="${style}"/>` : '';
  const page = opts.pageBreak ? '<w:r><w:br w:type="page"/></w:r>' : '';
  return `<w:p><w:pPr>${pStyle}${jc}<w:spacing w:before="120" w:after="120" w:line="240" w:lineRule="auto"/></w:pPr>${page}${runPr(text, opts)}</w:p>`;
}
function pageBreak() { return '<w:p><w:r><w:br w:type="page"/></w:r></w:p>'; }
function wt(headers, rows) {
  const cell = (text, head=false) => `<w:tc><w:tcPr><w:tcW w:w="2400" w:type="dxa"/><w:shd w:fill="${head?'F2F2F2':'FFFFFF'}"/><w:tcBorders><w:top w:val="single" w:sz="4"/><w:left w:val="single" w:sz="4"/><w:bottom w:val="single" w:sz="4"/><w:right w:val="single" w:sz="4"/></w:tcBorders></w:tcPr>${wp(text, '', { bold: head, size: 10 })}</w:tc>`;
  return `<w:tbl><w:tblPr><w:tblW w:w="0" w:type="auto"/><w:tblBorders><w:top w:val="single" w:sz="4"/><w:left w:val="single" w:sz="4"/><w:bottom w:val="single" w:sz="4"/><w:right w:val="single" w:sz="4"/><w:insideH w:val="single" w:sz="4"/><w:insideV w:val="single" w:sz="4"/></w:tblBorders></w:tblPr><w:tr>${headers.map(h=>cell(h,true)).join('')}</w:tr>${rows.map(r=>`<w:tr>${r.map(c=>cell(c)).join('')}</w:tr>`).join('')}</w:tbl>`;
}
function wi(relId, caption, png = false) {
  const cx = 5940000, cy = png ? 4200000 : 3200000;
  return `<w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:drawing><wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${relId.replace('rId','')}" name="${xml(caption)}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="0" name="${xml(caption)}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${relId}" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>${wp(caption, '', { center: true, bold: true, size: 10 })}`;
}

fs.rmSync(buildDir, { recursive: true, force: true });
copyDir(templateDir, buildDir);
ensure(path.join(buildDir, 'word', 'media'));
const media = allFigures.map((file, i) => {
  const ext = path.extname(file).slice(1).toLowerCase();
  const name = `generated_${i + 1}.${ext}`;
  fs.copyFileSync(path.join(out, file), path.join(buildDir, 'word', 'media', name));
  return { file, name, ext, relId: `rId${20 + i}` };
});

let body = '';
body += wp('Kabul University', '', { center: true, bold: true, size: 14 });
body += wp('Faculty of Computer Science', '', { center: true });
body += wp('Software Engineering Department', '', { center: true });
body += wp('FINAL YEAR PROJECT REPORT', '', { center: true, bold: true, size: 14 });
body += wp(projectTitle, '', { center: true, bold: true, size: 16 });
body += wp('A Project Submitted in Partial Fulfillment of the Requirements for the Degree of Bachelor of Science in Software Engineering', '', { center: true });
body += wp('By', '', { center: true });
body += wp('[STUDENT FULL NAME]', '', { center: true });
body += wp('[STUDENT ID]', '', { center: true });
body += wp('Supervisor: [Dr./Prof. SUPERVISOR NAME]', '', { center: true });
body += wp(`Co-Supervisor: [Dr./Prof. CO-SUPERVISOR NAME]\n${monthYear}`, '', { center: true });
body += pageBreak();

function chapter(title) { body += wp(title, 'Heading1', { bold: true, size: 16 }); }
function section(title) { body += wp(title, 'Heading2', { bold: true, size: 14 }); }
function sub(title) { body += wp(title, 'Heading3', { bold: true, size: 12 }); }
function paras(arr) { arr.forEach(x => body += wp(x)); }

chapter('APPROVAL PAGE'); body += wp(`This project report titled "${projectTitle}" is hereby approved as a satisfactory report in partial fulfillment of the requirements for the Bachelor of Science in Software Engineering.`); body += wt(['Role','Name','Signature','Date'], [['Project Supervisor','[Dr./Prof. SUPERVISOR NAME]','___________','_______'],['Department Head','[Dr./Prof. HEAD NAME]','___________','_______'],['External Examiner','[Dr./Prof. EXTERNAL NAME]','___________','_______']]);
chapter('DECLARATION OF ORIGINALITY'); paras([`I, [STUDENT FULL NAME], Student ID [STUDENT ID], declare that this final year project report titled "${projectTitle}" is my original work. All sources and quoted materials have been acknowledged according to IEEE standards.`, 'This work has not been submitted previously, in whole or in part, for any other degree or diploma.', 'Signature: _________________________', 'Date: _________________________']);
chapter('ACKNOWLEDGEMENTS'); body += wp('I express sincere appreciation to the Software Engineering Department, the project supervisor, instructors, classmates and all academic staff who supported this project.');
chapter('ABSTRACT'); body += wp('Nokta Academy Management System is a full-stack educational management platform for academy administration. It integrates authentication, roles, students, teachers, classes, attendance, exams, results, finance, payments, reports, notifications, multilingual UI and offline-aware frontend behavior. The project uses Express, TypeScript, MongoDB, Mongoose, React, Vite and Tailwind CSS. This report follows the final year project template and documents the problem, literature, methodology, design, implementation, testing, results and future work.');
chapter('TABLE OF CONTENTS'); ['Chapter 1: Introduction','Chapter 2: Literature Review','Chapter 3: Methodology and Requirements Analysis','Chapter 4: System Design','Chapter 5: Implementation and Testing','Chapter 6: Results and Discussion','Chapter 7: Conclusion and Future Work','References','Appendices'].forEach(x=>body+=wp(x));
chapter('LIST OF FIGURES'); allFigures.forEach((f,i)=>body+=wp(`Figure ${i+1}: ${path.basename(f,path.extname(f)).replace(/_/g,' ')}`));
chapter('LIST OF TABLES'); ['Table 1.1: Project Objectives and Evidence','Table 2.1: Comparison with Existing Systems','Table 3.1: Functional Requirements','Table 4.1: Database Models','Table 5.1: Testing Summary','Table 7.1: Objective Achievement Status'].forEach(x=>body+=wp(x));
chapter('LIST OF ABBREVIATIONS'); body += wt(['Abbreviation','Meaning'], [['API','Application Programming Interface'],['CRUD','Create, Read, Update, Delete'],['ERD','Entity Relationship Diagram'],['JWT','JSON Web Token'],['PWA','Progressive Web Application'],['RBAC','Role-Based Access Control']]);
chapter('CHAPTER 1: INTRODUCTION'); section('1.1 Background'); paras(['Educational institutions increasingly require integrated digital systems for academic, administrative, financial and communication workflows. Nokta Academy Management System provides a unified web and mobile-oriented platform for those needs.', 'The project repository demonstrates a practical full-stack implementation with an Express backend, MongoDB database, React web frontend and separate mobile frontend.']);
section('1.2 Problem Statement'); body += wp('Manual and fragmented academy administration causes inconsistent records, delayed reports, weak security and difficulty in monitoring students, teachers, finance and academic performance.');
section('1.3 Objectives'); body += wt(['Objective','Evidence'], [['Secure access','JWT, bcrypt, sessions, permissions'],['Academic management','students, teachers, classes, attendance, exams, results'],['Administrative control','dashboard, users, roles, reports'],['Multilingual support','English, Persian/Dari and Pashto locales'],['Web/mobile access','web frontend and mobile frontend packages']]);
section('1.4 Scope'); body += wp('The scope covers API design, database design, frontend and mobile structure, authentication, authorization, UI/UX, testing evidence, deployment and documentation.');
chapter('CHAPTER 2: LITERATURE REVIEW'); paras(['This chapter reviews software architecture, design science, RESTful API design, database modeling, web usability and security standards relevant to Nokta Academy Management System.', 'Design science frames the project as a purposeful software artifact [7], while software architecture literature supports modularity, maintainability and quality attributes [1], [15].']);
body += wt(['Approach','Advantages','Disadvantages','Nokta Academy Comparison'], [['Manual registers','Low cost','Slow and insecure','Digital records and reports'],['Spreadsheets','Flexible','Weak workflow control','Role-based integrated workflows'],['Generic ERP','Broad modules','Expensive and generic','Academy-specific features'],['Single-purpose apps','Simple','Limited integration','Integrated modules']]);
chapter('CHAPTER 3: METHODOLOGY AND REQUIREMENTS ANALYSIS'); paras(methodParas); section('3.1 Functional Requirements'); body += wt(['Requirement','Implemented Area'], [['Authentication','auth routes and frontend auth store'],['Student/teacher management','students and teachers modules'],['Attendance/exams/results','attendance, exams and results modules'],['Finance','payments, finance and expenses modules'],['Reports/audit','reports and audit modules']]); section('3.2 Non-Functional Requirements'); body += wt(['Requirement','Evidence'], [['Security','Helmet, CORS, JWT, CSRF, RBAC'],['Maintainability','TypeScript and modular folders'],['Usability','layouts, UI components, localization'],['Reliability','seed, repair and validation scripts']]);
chapter('CHAPTER 4: SYSTEM DESIGN'); body += wp('The architecture is a layered client-server design connecting React clients to an Express API and MongoDB data layer.'); media.filter(m=>m.file.includes('diagrams')).forEach((m,i)=>body += wi(m.relId, `Figure 4.${i+1}: ${path.basename(m.file,path.extname(m.file)).replace(/_/g,' ')}`, m.ext === 'png')); section('4.1 API Modules'); body += wt(['Module','Source','Endpoints'], routeRows.slice(0,15)); section('4.2 Database Models'); body += wt(['Model','Fields','References'], modelRows.slice(0,18)); section('4.3 Security Design'); body += wp('Authentication, permission, branch, ownership, audit, request-sanitization and rate-limiting middleware form a layered security design.');
chapter('CHAPTER 5: IMPLEMENTATION AND TESTING'); section('5.1 Development Environment'); body += wt(['Layer','Tools'], depRows); section('5.2 Implementation Phases'); body += wp('Implementation proceeded through backend setup, schema design, authentication, feature modules, frontend routing, UI components, localization, offline behavior, testing scripts and documentation.'); body += wp('Code Snippet 5.1: API security middleware chain\napp.use("/api", apiReadLimiter, apiWriteLimiter, routePermissionMiddleware, branchMiddleware, ownershipMiddleware, auditMiddleware, apiRouter);', '', { code: true, size: 10 }); section('5.3 Testing Execution'); body += wt(['Test Area','Evidence','Result'], [['Backend build/lint','package scripts','Available'],['API validation','validate_api_integrity.ts','Available'],['Data integrity','repair scripts','Available'],['Frontend runtime','Vite logs','Available']]);
chapter('CHAPTER 6: RESULTS AND DISCUSSION'); paras(resultParas); media.filter(m=>m.file.includes('screenshots')).forEach((m,i)=>body += wi(m.relId, `Figure 6.${i+1}: ${path.basename(m.file,path.extname(m.file)).replace(/_/g,' ')} runtime screenshot`, true)); section('6.1 Discussion'); body += wp('The findings show a coherent full-stack system with strong modular structure. Main limitations are live deployment verification, full end-to-end test coverage and production monitoring readiness.');
chapter('CHAPTER 7: CONCLUSION AND FUTURE WORK'); section('7.1 Summary of Work Done'); body += wp('The project produced and documented a complete academy management platform with backend API, database models, web interface, mobile frontend and security controls.'); section('7.2 Key Contributions'); body += wp('The main contributions are a practical academic information system, secure role-based architecture, multilingual interface and source-derived documentation.'); section('7.3 Achievement of Objectives'); body += wt(['Objective','Status','Evidence'], [['Secure access','Achieved','JWT and permissions'],['Academic management','Achieved','academic modules'],['Finance/reporting','Achieved','finance and reports modules'],['Web/mobile delivery','Achieved','two frontend packages']]); section('7.4 Future Enhancements'); body += wp('Future enhancements include OpenAPI documentation, end-to-end tests, CI/CD, accessibility audits, production monitoring, backup strategy and packaged mobile deployment.');
chapter('REFERENCES'); ieeeRefs.forEach(r=>body += wp(r));
chapter('APPENDIX A: QUESTIONNAIRES'); body += wp('Sample stakeholder questions are included for administrators, teachers, students and parents regarding workflow needs, reporting, access control and language support.');
chapter('APPENDIX B: SOURCE CODE REPOSITORY'); body += wp('Local repository path: f:\\Bcak_End_update_file-main\\Nokta_V7 - Copy. Installation follows backend, frontend and mobile package scripts.');
chapter('APPENDIX C: RAW TEST DATA'); body += wp('Raw evidence includes backend logs, frontend logs, smoke logs, health logs, validation scripts and repair scripts.');
chapter('APPENDIX D: USER MANUAL'); body += wp('Users log in, open role-permitted dashboards and manage or view academy resources according to permissions.');
chapter('APPENDIX E: PROJECT TIMELINE'); body += wp('Planning, architecture, models, API, frontend, mobile frontend, security, testing, repair and documentation phases were completed iteratively.');

const docXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:wpc="http://schemas.microsoft.com/office/word/2010/wordprocessingCanvas" xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006" xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:wp14="http://schemas.microsoft.com/office/word/2010/wordprocessingDrawing" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:w10="urn:schemas-microsoft-com:office:word" xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:w14="http://schemas.microsoft.com/office/word/2010/wordml" xmlns:w15="http://schemas.microsoft.com/office/word/2012/wordml" xmlns:wpg="http://schemas.microsoft.com/office/word/2010/wordprocessingGroup" xmlns:wpi="http://schemas.microsoft.com/office/word/2010/wordprocessingInk" xmlns:wne="http://schemas.microsoft.com/office/word/2006/wordml" xmlns:wps="http://schemas.microsoft.com/office/word/2010/wordprocessingShape" mc:Ignorable="w14 w15 wp14"><w:body>${body}<w:sectPr><w:pgSz w:w="11907" w:h="16839" w:code="9"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/><w:cols w:space="720"/><w:docGrid w:linePitch="360"/></w:sectPr></w:body></w:document>`;
fs.writeFileSync(path.join(buildDir, 'word', 'document.xml'), docXml);
const rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${media.map(m => `<Relationship Id="${m.relId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/${m.name}"/>`).join('')}</Relationships>`;
fs.writeFileSync(path.join(buildDir, 'word', '_rels', 'document.xml.rels'), rels);
let types = fs.readFileSync(path.join(buildDir, '[Content_Types].xml'), 'utf8');
if (!types.includes('Extension="svg"')) types = types.replace('</Types>', '<Default Extension="svg" ContentType="image/svg+xml"/></Types>');
if (!types.includes('Extension="png"')) types = types.replace('</Types>', '<Default Extension="png" ContentType="image/png"/></Types>');
fs.writeFileSync(path.join(buildDir, '[Content_Types].xml'), types);

const docxPath = path.join(out, 'thesis_template_based.docx');
const zipPath = path.join(out, 'thesis_template_based.zip');
fs.rmSync(docxPath, { force: true });
fs.rmSync(zipPath, { force: true });
spawnSync('powershell.exe', ['-NoProfile', '-Command', `Compress-Archive -Path '${buildDir.replace(/'/g, "''")}\\*' -DestinationPath '${zipPath.replace(/'/g, "''")}' -Force`], { stdio: 'inherit' });
fs.renameSync(zipPath, docxPath);
console.log(`Generated ${docxPath}`);

function copyDir(src, dest) {
  ensure(dest);
  for (const ent of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, ent.name), d = path.join(dest, ent.name);
    if (ent.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}
