package com.botecodohudson.api;

import io.zonky.test.db.postgres.embedded.EmbeddedPostgres;
import org.springframework.boot.SpringApplication;

import java.nio.file.Files;
import java.nio.file.Path;

/**
 * MODO LOCAL — roda a API com um PostgreSQL embutido, sem precisar do banco na nuvem.
 * Útil quando o banco na nuvem está fora do ar ou para desenvolver offline.
 *
 *   cd backend/api && ./mvnw spring-boot:test-run -Dspring-boot.run.main-class=com.botecodohudson.api.ApiLocal
 *
 * Os dados ficam em backend/api/.banco-local/ (ignorado pelo git) e sobrevivem entre execuções.
 * Demais configurações (JWT_SECRET, ADMIN_*, SYMPLA_TOKEN, MAIL_*) continuam vindo do .env.
 */
public class ApiLocal {

    public static void main(String[] args) throws Exception {
        // O devtools reinicia a aplicação e abriria o banco embutido duas vezes.
        System.setProperty("spring.devtools.restart.enabled", "false");
        Path pasta = Path.of(".banco-local").toAbsolutePath();
        Files.createDirectories(pasta);
        EmbeddedPostgres pg = EmbeddedPostgres.builder()
                .setDataDirectory(pasta)
                .setCleanDataDirectory(false)
                .setPort(54329)
                .start();
        Runtime.getRuntime().addShutdownHook(new Thread(() -> {
            try { pg.close(); } catch (Exception ignored) { }
        }));
        // Propriedades de sistema têm prioridade sobre o .env: só o banco muda.
        System.setProperty("spring.datasource.url", pg.getJdbcUrl("postgres", "postgres"));
        System.setProperty("spring.datasource.username", "postgres");
        System.setProperty("spring.datasource.password", "postgres");
        System.out.println("\n>>> MODO LOCAL: banco embutido em " + pasta + " (porta 54329)\n");
        SpringApplication.from(ApiApplication::main).run(args);
    }
}
