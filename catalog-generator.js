import {faker} from '@faker-js/faker';
import {writeFileSync} from 'fs';

const skills = [
  "aws",
  "azure",
  "gcp",
  "terraform",
  "ansible",
  "kubernetes",
  "docker",
  "helm",
  "linux",
  "bash",
  "zsh",
  "python",
  "typescript",
  "javascript",
  "nodejs",
  "express",
  "nestjs",
  "java",
  "spring-boot",
  "go",
  "golang",
  "csharp",
  "dotnet-core",
  "php",
  "laravel",
  "ruby",
  "rails",
  "graphql",
  "rest-api",
  "grpc",
  "sql",
  "postgresql",
  "mysql",
  "mariadb",
  "mongodb",
  "redis",
  "elasticsearch",
  "rabbitmq",
  "kafka",
  "nats",
  "prometheus",
  "grafana",
  "datadog",
  "newrelic",
  "sentry",
  "opentelemetry",
  "cicd",
  "jenkins",
  "github-actions",
  "gitlab-ci",
  "argo-cd",
  "fluxcd",
  "pulumi",
  "cloudformation",
  "nginx",
  "haproxy",
  "load-balancing",
  "cdn",
  "api-gateway",
  "oauth2",
  "oidc",
  "saml",
  "jwt",
  "sso",
  "encryption",
  "tls",
  "iam",
  "zero-trust",
  "network-security",
  "vpc",
  "firewalls",
  "monitoring",
  "alerting",
  "incident-management",
  "oncall",
  "postmortems",
  "root-cause-analysis",
  "observability",
  "tracing",
  "feature-flags",
  "blue-green-deployments",
  "canary-releases",
  "testing",
  "unit-testing",
  "integration-testing",
  "load-testing",
  "chaos-engineering",
  "aiops",
  "mlops",
  "data-pipelines",
  "etl",
  "airflow",
  "pandas",
  "numpy",
  "pytorch",
  "tensorflow",
  "huggingface",
  "langchain",
  "rag",
  "vector-databases",
  "weaviate",
  "pinecone",
  "chromadb"
];

function capitalizeFirstLetter(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function capitalizeAllWords(str) {
  return str.split(' ').map(word => capitalizeFirstLetter(word)).join(' ');
}

function generatePerson() {
  const seniority = faker.helpers.arrayElement(['junior', 'middle', 'senior', 'lead', 'principal']);
  const role = faker.helpers.arrayElement(['frontend', 'fullstack', 'backend', 'ios', 'android', 'devops', 'qa', 'product manager', 'project manager', 'scrum master', 'lead']);
  const hireYear = faker.date.past({years: 15}).getFullYear();
  const experienceYears = new Date().getFullYear() - hireYear + faker.number.int({min: 0, max: 15});
  const department = faker.helpers.arrayElement(['ai development', 'research and development', 'applications', 'customer support']);

  const title = `${capitalizeFirstLetter(seniority)} ${capitalizeFirstLetter(role)} (exp ${experienceYears}+) at ${capitalizeAllWords(department)}`;

  return {
    id: faker.string.uuid(),
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    email: faker.internet.email(),
    phone: faker.phone.number({style: 'international'}),
    title,
    department,
    role,
    seniority,
    hireYear,
    salary: faker.number.int({
      min: 30000,
      max: 240000,
      dec: 0,
    }),
    skills: faker.helpers.arrayElements(skills, faker.number.int({min: 3, max: 15})),
  }
}

function generateCatalog(catalogSize) {
  const catalog = [];
  for (let i = 0; i < catalogSize; i++) {
    catalog.push(generatePerson());
  }

  return catalog;
}

const catalog = generateCatalog(100000);
writeFileSync('data/catalog.json', JSON.stringify(catalog, null, 2));

