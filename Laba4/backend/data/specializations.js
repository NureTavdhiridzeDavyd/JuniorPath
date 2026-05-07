// Reference required skills + canonical roadmap per specialization (MVP-static).
// In production these come from job-board parsing — here we hardcode for the MVP.

const SPECIALIZATIONS = {
  Frontend: {
    requiredSkills: [
      'HTML', 'CSS', 'JavaScript', 'TypeScript', 'React',
      'Git', 'REST API', 'Webpack', 'Jest', 'Tailwind CSS',
    ],
    roadmap: [
      { title: 'HTML & CSS fundamentals', priority: 'high', resources: [
        { title: 'MDN HTML', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML', type: 'article' },
        { title: 'CSS Tricks - Flexbox guide', url: 'https://css-tricks.com/snippets/css/a-guide-to-flexbox/', type: 'article' },
      ]},
      { title: 'JavaScript ES6+', priority: 'high', resources: [
        { title: 'javascript.info', url: 'https://javascript.info/', type: 'course' },
        { title: 'Eloquent JavaScript', url: 'https://eloquentjavascript.net/', type: 'article' },
      ]},
      { title: 'Git & GitHub basics', priority: 'high', resources: [
        { title: 'Pro Git Book', url: 'https://git-scm.com/book/en/v2', type: 'article' },
      ]},
      { title: 'React fundamentals', priority: 'high', resources: [
        { title: 'React docs', url: 'https://react.dev/learn', type: 'course' },
        { title: 'Build a Todo App with React', url: 'https://react.dev/learn/tutorial-tic-tac-toe', type: 'project' },
      ]},
      { title: 'TypeScript essentials', priority: 'medium', resources: [
        { title: 'TS Handbook', url: 'https://www.typescriptlang.org/docs/handbook/intro.html', type: 'article' },
      ]},
      { title: 'REST API consumption', priority: 'medium', resources: [
        { title: 'Fetch API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API', type: 'article' },
      ]},
      { title: 'Tailwind CSS', priority: 'medium', resources: [
        { title: 'Tailwind docs', url: 'https://tailwindcss.com/docs', type: 'article' },
      ]},
      { title: 'Testing with Jest', priority: 'medium', resources: [
        { title: 'Jest docs', url: 'https://jestjs.io/docs/getting-started', type: 'article' },
      ]},
      { title: 'Build & deploy SPA (Vite + Vercel)', priority: 'low', resources: [
        { title: 'Vite docs', url: 'https://vitejs.dev/guide/', type: 'article' },
      ]},
      { title: 'Capstone project (Pet portfolio)', priority: 'low', resources: [
        { title: 'Frontend Mentor challenges', url: 'https://www.frontendmentor.io/challenges', type: 'project' },
      ]},
    ],
  },
  Backend: {
    requiredSkills: [
      'JavaScript', 'Node.js', 'Express', 'PostgreSQL', 'SQL',
      'Git', 'REST API', 'Docker', 'Redis', 'JWT',
    ],
    roadmap: [
      { title: 'Node.js fundamentals', priority: 'high', resources: [
        { title: 'Node.js docs', url: 'https://nodejs.org/en/learn/getting-started/introduction-to-nodejs', type: 'article' },
      ]},
      { title: 'Express + REST APIs', priority: 'high', resources: [
        { title: 'Express guide', url: 'https://expressjs.com/en/starter/hello-world.html', type: 'article' },
      ]},
      { title: 'PostgreSQL & SQL basics', priority: 'high', resources: [
        { title: 'PostgreSQL Tutorial', url: 'https://www.postgresqltutorial.com/', type: 'course' },
      ]},
      { title: 'Authentication: JWT + bcrypt', priority: 'high', resources: [
        { title: 'JWT.io', url: 'https://jwt.io/introduction', type: 'article' },
      ]},
      { title: 'Git workflow', priority: 'high', resources: [
        { title: 'Pro Git', url: 'https://git-scm.com/book/en/v2', type: 'article' },
      ]},
      { title: 'Docker containers', priority: 'medium', resources: [
        { title: 'Docker getting started', url: 'https://docs.docker.com/get-started/', type: 'course' },
      ]},
      { title: 'Caching with Redis', priority: 'medium', resources: [
        { title: 'Redis intro', url: 'https://redis.io/docs/getting-started/', type: 'article' },
      ]},
      { title: 'Testing APIs (Jest + supertest)', priority: 'medium', resources: [
        { title: 'supertest', url: 'https://github.com/ladjs/supertest', type: 'article' },
      ]},
      { title: 'Deploy to a VPS / Render', priority: 'low', resources: [
        { title: 'Render docs', url: 'https://render.com/docs', type: 'article' },
      ]},
      { title: 'Capstone: Build a JuniorPath-like API', priority: 'low', resources: [
        { title: 'Roadmap.sh backend', url: 'https://roadmap.sh/backend', type: 'project' },
      ]},
    ],
  },
  Fullstack: {
    requiredSkills: [
      'HTML', 'CSS', 'JavaScript', 'React', 'Node.js',
      'Express', 'PostgreSQL', 'Git', 'REST API', 'Docker',
    ],
    roadmap: [
      { title: 'HTML/CSS/JS basics', priority: 'high', resources: [
        { title: 'MDN', url: 'https://developer.mozilla.org/', type: 'article' },
      ]},
      { title: 'React fundamentals', priority: 'high', resources: [
        { title: 'React docs', url: 'https://react.dev/learn', type: 'course' },
      ]},
      { title: 'Node + Express APIs', priority: 'high', resources: [
        { title: 'Express guide', url: 'https://expressjs.com/', type: 'article' },
      ]},
      { title: 'PostgreSQL basics', priority: 'high', resources: [
        { title: 'PostgreSQL Tutorial', url: 'https://www.postgresqltutorial.com/', type: 'course' },
      ]},
      { title: 'Git workflow', priority: 'high', resources: [
        { title: 'Pro Git', url: 'https://git-scm.com/book/en/v2', type: 'article' },
      ]},
      { title: 'JWT auth', priority: 'medium', resources: [
        { title: 'JWT.io', url: 'https://jwt.io/introduction', type: 'article' },
      ]},
      { title: 'Docker', priority: 'medium', resources: [
        { title: 'Docker docs', url: 'https://docs.docker.com/', type: 'article' },
      ]},
      { title: 'TypeScript', priority: 'medium', resources: [
        { title: 'TS Handbook', url: 'https://www.typescriptlang.org/docs/handbook/intro.html', type: 'article' },
      ]},
      { title: 'Deploy fullstack app', priority: 'low', resources: [
        { title: 'Vercel + Render', url: 'https://render.com/docs', type: 'article' },
      ]},
      { title: 'Capstone fullstack project', priority: 'low', resources: [
        { title: 'Build a SaaS clone', url: 'https://github.com/florinpop17/app-ideas', type: 'project' },
      ]},
    ],
  },
  QA: {
    requiredSkills: [
      'Manual testing', 'Test design', 'SQL', 'Git', 'JavaScript',
      'Selenium', 'Playwright', 'Postman', 'JIRA', 'CI/CD',
    ],
    roadmap: [
      { title: 'QA fundamentals & test design', priority: 'high', resources: [
        { title: 'ISTQB Foundation', url: 'https://www.istqb.org/', type: 'course' },
      ]},
      { title: 'Manual testing & bug reports', priority: 'high', resources: [
        { title: 'Software Testing Help', url: 'https://www.softwaretestinghelp.com/', type: 'article' },
      ]},
      { title: 'SQL for testers', priority: 'high', resources: [
        { title: 'SQLBolt', url: 'https://sqlbolt.com/', type: 'course' },
      ]},
      { title: 'API testing with Postman', priority: 'high', resources: [
        { title: 'Postman Learning', url: 'https://learning.postman.com/', type: 'course' },
      ]},
      { title: 'JS basics for automation', priority: 'medium', resources: [
        { title: 'javascript.info', url: 'https://javascript.info/', type: 'course' },
      ]},
      { title: 'Playwright automation', priority: 'medium', resources: [
        { title: 'Playwright docs', url: 'https://playwright.dev/docs/intro', type: 'article' },
      ]},
      { title: 'Selenium + WebDriver', priority: 'medium', resources: [
        { title: 'Selenium docs', url: 'https://www.selenium.dev/documentation/', type: 'article' },
      ]},
      { title: 'CI/CD with GitHub Actions', priority: 'low', resources: [
        { title: 'Actions docs', url: 'https://docs.github.com/en/actions', type: 'article' },
      ]},
    ],
  },
  DevOps: {
    requiredSkills: [
      'Linux', 'Bash', 'Docker', 'Kubernetes', 'CI/CD',
      'Terraform', 'AWS', 'Nginx', 'Monitoring', 'Git',
    ],
    roadmap: [
      { title: 'Linux & Bash basics', priority: 'high', resources: [
        { title: 'Linux Journey', url: 'https://linuxjourney.com/', type: 'course' },
      ]},
      { title: 'Git for ops', priority: 'high', resources: [
        { title: 'Pro Git', url: 'https://git-scm.com/book/en/v2', type: 'article' },
      ]},
      { title: 'Docker', priority: 'high', resources: [
        { title: 'Docker docs', url: 'https://docs.docker.com/', type: 'course' },
      ]},
      { title: 'CI/CD pipelines', priority: 'high', resources: [
        { title: 'GitHub Actions', url: 'https://docs.github.com/en/actions', type: 'article' },
      ]},
      { title: 'Nginx as reverse proxy', priority: 'medium', resources: [
        { title: 'Nginx beginner guide', url: 'https://nginx.org/en/docs/beginners_guide.html', type: 'article' },
      ]},
      { title: 'Kubernetes basics', priority: 'medium', resources: [
        { title: 'Kubernetes docs', url: 'https://kubernetes.io/docs/tutorials/', type: 'course' },
      ]},
      { title: 'AWS fundamentals', priority: 'medium', resources: [
        { title: 'AWS Cloud Practitioner', url: 'https://aws.amazon.com/certification/certified-cloud-practitioner/', type: 'course' },
      ]},
      { title: 'Terraform IaC', priority: 'low', resources: [
        { title: 'Terraform tutorials', url: 'https://developer.hashicorp.com/terraform/tutorials', type: 'course' },
      ]},
      { title: 'Monitoring (Prometheus + Grafana)', priority: 'low', resources: [
        { title: 'Prometheus docs', url: 'https://prometheus.io/docs/introduction/overview/', type: 'article' },
      ]},
    ],
  },
  'Data Science': {
    requiredSkills: [
      'Python', 'Pandas', 'NumPy', 'SQL', 'Statistics',
      'Scikit-learn', 'Matplotlib', 'Git', 'Jupyter', 'Machine Learning',
    ],
    roadmap: [
      { title: 'Python basics', priority: 'high', resources: [
        { title: 'Python docs tutorial', url: 'https://docs.python.org/3/tutorial/', type: 'course' },
      ]},
      { title: 'Pandas + NumPy', priority: 'high', resources: [
        { title: 'Pandas getting started', url: 'https://pandas.pydata.org/docs/getting_started/index.html', type: 'course' },
      ]},
      { title: 'SQL for analytics', priority: 'high', resources: [
        { title: 'Mode SQL Tutorial', url: 'https://mode.com/sql-tutorial/', type: 'course' },
      ]},
      { title: 'Statistics & probability', priority: 'high', resources: [
        { title: 'Khan Academy Statistics', url: 'https://www.khanacademy.org/math/statistics-probability', type: 'course' },
      ]},
      { title: 'Data visualization', priority: 'medium', resources: [
        { title: 'Matplotlib gallery', url: 'https://matplotlib.org/stable/gallery/index.html', type: 'article' },
      ]},
      { title: 'Scikit-learn basics', priority: 'medium', resources: [
        { title: 'sklearn user guide', url: 'https://scikit-learn.org/stable/user_guide.html', type: 'course' },
      ]},
      { title: 'Jupyter workflows', priority: 'medium', resources: [
        { title: 'Jupyter docs', url: 'https://jupyter.org/documentation', type: 'article' },
      ]},
      { title: 'Capstone: Kaggle competition', priority: 'low', resources: [
        { title: 'Kaggle Learn', url: 'https://www.kaggle.com/learn', type: 'project' },
      ]},
    ],
  },
};

module.exports = SPECIALIZATIONS;
