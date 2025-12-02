# Sistema de Chat com Múltiplas Salas WebSocket

## 🎯 Objetivo Implementado

Este sistema implementa duas salas de chat independentes, cada uma operando sobre seu próprio exchange fanout no RabbitMQ. Os clientes podem escolher qual sala entrar e receberão apenas as mensagens daquela sala específica.

## 🏗️ Arquitetura

### 1. **Servidores WebSocket Separados**

Foram criados dois servidores WebSocket independentes:

#### `_websocket_sala_aula.js`
- **Porta:** 8081
- **Exchange RabbitMQ:** `sala_aula`
- **Tipo:** Fanout

#### `_websocket_sala_trabalho.js`
- **Porta:** 8082
- **Exchange RabbitMQ:** `sala_trabalho`
- **Tipo:** Fanout

Cada servidor:
- Mantém sua própria instância WebSocket
- Conecta-se ao RabbitMQ com exchange exclusivo
- Cria fila exclusiva e temporária para consumir mensagens
- Publica mensagens apenas no seu exchange específico
- **Isolamento total:** mensagens da Sala A não chegam na Sala B

### 2. **Docker Compose**

Dois containers foram configurados no `docker-compose.yml`:

```yaml
# Sala de Aula - Porta 8081
nodewebsocket-sala-aula-container:
  command: node _websocket_sala_aula.js
  ports:
    - "8081:8081"

# Sala de Trabalho - Porta 8082
nodewebsocket-sala-trabalho-container:
  command: node _websocket_sala_trabalho.js
  ports:
    - "8082:8082"
```

### 3. **Hook useWebSocket**

O hook foi modificado para suportar múltiplas salas:

```typescript
// websocket.types.ts
export type ChatRoom = "sala_aula" | "sala_trabalho";

// useWebSocket.ts
const ROOM_PORTS: Record<ChatRoom, string> = {
    sala_aula: "8081",
    sala_trabalho: "8082",
};

export function useWebSocket({ room = "sala_aula", ...options }: UseWebSocketOptions)
```

**Características:**
- Aceita parâmetro `room` para definir qual sala conectar
- Conecta automaticamente na porta correta baseada na sala
- Retorna `currentRoom` para identificação da sala ativa
- Reconecta automaticamente quando a sala muda

### 4. **Componente Chat**

Interface React completamente funcional com:

#### **Seleção de Sala**
- Tela inicial com dois botões grandes:
  - 📚 Sala de Aula
  - 💼 Sala de Trabalho
- Usuário escolhe antes de entrar

#### **Indicador Visual da Sala**
- Card destacado mostrando:
  - Nome da sala atual
  - Status da conexão (Conectado/Desconectado/Conectando)
  - URL do WebSocket com porta
- Botão "Sair da sala" para voltar à seleção

#### **Isolamento de Mensagens**
- Cada sala mantém seu próprio histórico
- Mensagens são limpas ao trocar de sala
- Usuário vê apenas mensagens da sala em que está

## 📋 Fluxo de Uso

1. **Abrir Chat** → Interface de seleção de sala
2. **Escolher Sala** → Conecta no WebSocket da sala (8081 ou 8082)
3. **Digitar Nome** → Identificação do usuário
4. **Entrar no Chat** → Envia evento `join` pro exchange específico
5. **Conversar** → Mensagens vão apenas para aquela sala
6. **Sair da Sala** → Retorna à seleção, pode escolher outra sala

## 🔐 Garantias de Isolamento

### RabbitMQ
- ✅ Dois exchanges fanout completamente separados
- ✅ Cada servidor cria sua própria fila exclusiva
- ✅ Bind da fila apenas no exchange correspondente
- ✅ Impossível mensagem vazar entre salas

### WebSocket
- ✅ Processos Node.js independentes
- ✅ Portas diferentes (8081 e 8082)
- ✅ Sem compartilhamento de estado
- ✅ Broadcast apenas para clientes da mesma instância

### Frontend
- ✅ Conexão apenas com um WebSocket por vez
- ✅ Histórico de mensagens separado por sala
- ✅ Reconexão automática ao mudar de sala
- ✅ Estado limpo ao trocar de sala

## 🚀 Como Executar

### Iniciar os containers:
```bash
docker-compose up -d
```

### Verificar logs das salas:
```bash
# Sala de Aula
docker-compose logs -f nodewebsocket-sala-aula-container

# Sala de Trabalho
docker-compose logs -f nodewebsocket-sala-trabalho-container
```

### Acessar o chat:
```
http://localhost:8080
```

## 🧪 Como Testar o Isolamento

1. Abra duas abas do navegador
2. Na **Aba 1**: Entre na **Sala de Aula**
3. Na **Aba 2**: Entre na **Sala de Trabalho**
4. Envie mensagens em cada aba
5. **Resultado:** Cada aba verá apenas mensagens da sua sala

## 📦 Estrutura de Mensagens

Todos os tipos de mensagens seguem o padrão JSON:

### Join
```json
{
  "type": "join",
  "name": "João"
}
```

### Message
```json
{
  "type": "message",
  "name": "João",
  "text": "Olá!"
}
```

### Leave
```json
{
  "type": "leave",
  "name": "João"
}
```

### System (broadcast)
```json
{
  "type": "system",
  "text": "João entrou no chat"
}
```

## 🎨 Recursos da Interface

- ✅ Seleção visual de salas
- ✅ Indicador da sala atual
- ✅ Status da conexão em tempo real
- ✅ Mensagens com identificação de remetente
- ✅ Emojis rápidos
- ✅ Scroll automático
- ✅ Botão para sair da sala
- ✅ Design responsivo (Bootstrap)

## 🔧 Tecnologias Utilizadas

- **Backend:** Node.js, WebSocket (ws)
- **Message Broker:** RabbitMQ (fanout exchange)
- **Frontend:** React, TypeScript
- **Containerização:** Docker, Docker Compose
- **UI:** Bootstrap 5

## ✅ Checklist de Requisitos

- ✅ Duas salas diferentes usando dois exchanges distintos
- ✅ Cada sala possui seu próprio exchange fanout
- ✅ WebSocket conectado na Sala A não recebe mensagens da Sala B
- ✅ Seleção de sala pelo usuário
- ✅ Mensagens enviadas vão apenas para exchange correspondente
- ✅ Mensagens recebidas vêm apenas do exchange da sala escolhida
- ✅ Padrões já implementados mantidos (JSON, types, hook useWebSocket)
- ✅ Chat React recebe mensagens pelo mesmo lastMessage
- ✅ Registro visual da sala na interface
- ✅ Usuário pode sair e entrar em outra sala
