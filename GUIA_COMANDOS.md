# 🚀 Guia Rápido - Sistema de Salas de Chat

## Comandos Docker

### Iniciar todo o sistema
```powershell
docker-compose up -d
```

### Reconstruir e iniciar (após mudanças nos arquivos WebSocket)
```powershell
docker-compose up -d --build nodewebsocket-sala-aula-container nodewebsocket-sala-trabalho-container
```

### Ver logs de ambas as salas
```powershell
# Sala de Aula
docker-compose logs -f nodewebsocket-sala-aula-container

# Sala de Trabalho
docker-compose logs -f nodewebsocket-sala-trabalho-container

# Ambas juntas
docker-compose logs -f nodewebsocket-sala-aula-container nodewebsocket-sala-trabalho-container
```

### Parar os servidores WebSocket
```powershell
docker-compose stop nodewebsocket-sala-aula-container nodewebsocket-sala-trabalho-container
```

### Reiniciar os servidores WebSocket
```powershell
docker-compose restart nodewebsocket-sala-aula-container nodewebsocket-sala-trabalho-container
```

### Parar todo o sistema
```powershell
docker-compose down
```

## Verificar Funcionamento

### 1. Verificar se os containers estão rodando
```powershell
docker-compose ps
```

Você deve ver:
- `nodewebsocket-sala-aula-container` - Up - `0.0.0.0:8081->8081/tcp`
- `nodewebsocket-sala-trabalho-container` - Up - `0.0.0.0:8082->8082/tcp`

### 2. Verificar RabbitMQ Management
```
http://localhost:15672
```
- Usuário/Senha: conforme `.env`
- Vá em **Exchanges** e verifique:
  - `sala_aula` (type: fanout)
  - `sala_trabalho` (type: fanout)

### 3. Acessar o Chat
```
http://localhost:8080
```

## Testes Recomendados

### Teste 1: Isolamento entre Salas
1. Abra duas abas do navegador
2. **Aba 1:** Escolha "Sala de Aula", entre como "João"
3. **Aba 2:** Escolha "Sala de Trabalho", entre como "Maria"
4. Envie mensagens em ambas as abas
5. **Resultado:** Cada aba deve ver apenas suas mensagens

### Teste 2: Múltiplos Usuários na Mesma Sala
1. Abra três abas do navegador
2. Todas escolhem "Sala de Aula"
3. Entre como "João", "Maria" e "Pedro"
4. Envie mensagens de qualquer aba
5. **Resultado:** Todas as três abas devem receber todas as mensagens

### Teste 3: Trocar de Sala
1. Entre na "Sala de Aula"
2. Envie algumas mensagens
3. Clique em "Sair da sala"
4. Entre na "Sala de Trabalho"
5. **Resultado:** Histórico limpo, nova sala isolada

### Teste 4: Join/Leave com RabbitMQ
1. Mantenha os logs dos containers abertos
2. Entre no chat
3. Observe nos logs: evento `join` publicado no exchange
4. Saia do chat (feche aba ou clique em sair)
5. Observe nos logs: evento `leave` publicado no exchange

## Estrutura de Portas

| Serviço | Porta | Descrição |
|---------|-------|-----------|
| Nginx | 8080 | Aplicação web principal |
| WebSocket Sala Aula | 8081 | WebSocket para Sala de Aula |
| WebSocket Sala Trabalho | 8082 | WebSocket para Sala de Trabalho |
| RabbitMQ AMQP | 5672 | Protocolo AMQP |
| RabbitMQ Management | 15672 | Interface web RabbitMQ |
| PostgreSQL | 6789 | Banco de dados |
| Vite HMR | 5173 | Hot Module Replacement |

## Troubleshooting

### WebSocket não conecta
```powershell
# Verificar se os containers estão rodando
docker-compose ps

# Verificar logs
docker-compose logs nodewebsocket-sala-aula-container
docker-compose logs nodewebsocket-sala-trabalho-container

# Reiniciar containers
docker-compose restart nodewebsocket-sala-aula-container nodewebsocket-sala-trabalho-container
```

### Exchanges não aparecem no RabbitMQ
```powershell
# Os exchanges são criados quando o servidor WebSocket conecta
# Reconstruir e reiniciar os containers
docker-compose up -d --build nodewebsocket-sala-aula-container nodewebsocket-sala-trabalho-container
```

### Mensagens vazando entre salas
- **Não deve acontecer!** Se acontecer:
  1. Verifique os logs dos containers
  2. Verifique no RabbitMQ se há bindings incorretos
  3. Reconstrua os containers do zero: `docker-compose down && docker-compose up -d --build`

### Erro de porta em uso
```powershell
# Verificar o que está usando a porta
netstat -ano | findstr :8081
netstat -ano | findstr :8082

# Parar o processo ou mudar a porta no docker-compose.yml
```

## Variáveis de Ambiente Importantes

No arquivo `.env`:
```env
RABBITMQ_USER=guest
RABBITMQ_PASSWORD=guest
RABBITMQ_HOST=rabbitmq_host
RABBITMQ_PORT=5672
```

## Desenvolvimento

### Modificar lógica do WebSocket
1. Edite `_websocket_sala_aula.js` ou `_websocket_sala_trabalho.js`
2. Nodemon reinicia automaticamente (containers com volumes montados)
3. Recarregue a página do chat

### Modificar frontend (React)
1. Edite componentes em `resources/js/React/`
2. Vite HMR atualiza automaticamente
3. Não precisa recarregar

### Ver mensagens RabbitMQ em tempo real
1. Acesse `http://localhost:15672`
2. Vá em **Exchanges** → `sala_aula` ou `sala_trabalho`
3. Clique em **Publish message** para testar manualmente

## Comandos Úteis

### Limpar tudo e recomeçar
```powershell
docker-compose down -v
docker-compose up -d --build
```

### Ver uso de recursos
```powershell
docker stats
```

### Acessar shell de um container
```powershell
docker-compose exec nodewebsocket-sala-aula-container sh
```

### Verificar conexões WebSocket ativas
```powershell
# Dentro do container
docker-compose exec nodewebsocket-sala-aula-container sh
netstat -an | grep 8081
```
