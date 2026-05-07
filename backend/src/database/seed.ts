import * as dotenv from 'dotenv';
import { DataSource } from 'typeorm';
import { Task, TaskStatus } from '@tasks/entity/task.entity';

dotenv.config();

const dataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'taskmanager',
  entities: [Task],
  synchronize: false,
});

const seedTasks = [
  {
    titulo: 'Configurar ambiente de desenvolvimento',
    descricao: 'Instalar Node.js, Docker e configurar variáveis de ambiente',
    status: TaskStatus.CONCLUIDA,
  },
  {
    titulo: 'Implementar autenticação JWT',
    descricao: 'Criar sistema de login com client-id e client-secret',
    status: TaskStatus.CONCLUIDA,
  },
  {
    titulo: 'Criar CRUD de tarefas',
    descricao: 'Implementar endpoints POST, GET, PUT e DELETE para tarefas',
    status: TaskStatus.EM_ANDAMENTO,
  },
  {
    titulo: 'Configurar Swagger',
    descricao: 'Documentar a API com Swagger e configurar autorização Bearer',
    status: TaskStatus.EM_ANDAMENTO,
  },
  {
    titulo: 'Escrever testes unitários',
    descricao: 'Cobrir services, controllers e guards com Jest',
    status: TaskStatus.PENDENTE,
  },
  {
    titulo: 'Configurar Docker',
    descricao: 'Criar Dockerfiles e docker-compose para todos os serviços',
    status: TaskStatus.PENDENTE,
  },
  {
    titulo: 'Implementar frontend React',
    descricao: 'Criar interface para consumir a API com TypeScript',
    status: TaskStatus.PENDENTE,
  },
];

async function seed() {
  try {
    await dataSource.initialize();
    console.log('✅ Conexão com banco estabelecida');

    const taskRepository = dataSource.getRepository(Task);

    await taskRepository.clear();
    console.log('🗑️  Dados existentes removidos');

    for (const taskData of seedTasks) {
      const task = taskRepository.create(taskData);
      await taskRepository.save(task);
    }

    console.log(`✅ ${seedTasks.length} tarefas inseridas com sucesso!`);
    await dataSource.destroy();
  } catch (error) {
    console.error('❌ Erro ao executar seed:', error);
    process.exit(1);
  }
}

seed();
