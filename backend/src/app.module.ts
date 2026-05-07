import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '@auth/auth.module';
import { Task } from '@tasks/entity/task.entity';
import { TasksModule } from '@tasks/tasks.module';
import { JwtModule } from '@nestjs/jwt';
import { configService } from '@config/config.service';
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST', 'localhost'),
        port: configService.get<number>('DB_PORT', 5432),
        username: configService.get<string>('DB_USERNAME', 'postgres'),
        password: configService.get<string>('DB_PASSWORD', 'postgres'),
        database: configService.get<string>('DB_NAME', 'taskmanager'),
        entities: [Task],
        synchronize: configService.get<string>('NODE_ENV') !== 'production',
        migrations: ['dist/database/migrations/*.js'],
        migrationsRun: false,
        logging: configService.get<string>('NODE_ENV') === 'development',
      }),
    }),
    JwtModule.register({
      global: true,
      secret: configService.get<string>('client_secret'),
      signOptions: {
        expiresIn: '48h',
      },
    }),
    AuthModule,
    TasksModule,
  ],
})
export class AppModule {}
