# 🧪 Roteiro de Testes - Sistema de Salas de Chat

## 🎯 Objetivo dos Testes

Validar que as duas salas de chat operam de forma **completamente independente** e que o sistema funciona conforme especificado.

---

## ✅ Teste 1: Isolamento Total Entre Salas

**Objetivo:** Verificar que mensagens da Sala A não aparecem na Sala B

### Passo a Passo

1. **Abra 2 abas do navegador** (pode ser Chrome, Firefox, etc.)

2. **Na Aba 1:**
   - Acesse: `http://localhost:8080`
   - Clique em **"📚 Sala de Aula"**
   - Digite nome: **"João"**
   - Clique em **"Entrar no chat"**
   - Envie mensagem: **"Olá da Sala de Aula!"**

3. **Na Aba 2:**
   - Acesse: `http://localhost:8080`
   - Clique em **"💼 Sala de Trabalho"**
   - Digite nome: **"Maria"**
   - Clique em **"Entrar no chat"**
   - Envie mensagem: **"Olá da Sala de Trabalho!"**

### Resultado Esperado

✅ **Aba 1 (Sala de Aula):**
```
Sistema: João entrou no chat
Você: Olá da Sala de Aula!
```

✅ **Aba 2 (Sala de Trabalho):**
```
Sistema: Maria entrou no chat
Você: Olá da Sala de Trabalho!
```

❌ **NÃO DEVE ACONTECER:**
- João ver mensagens de Maria
- Maria ver mensagens de João

---

## ✅ Teste 2: Broadcast na Mesma Sala

**Objetivo:** Verificar que todos na mesma sala recebem as mensagens

### Passo a Passo

1. **Abra 3 abas do navegador**

2. **Em todas as 3 abas:**
   - Acesse: `http://localhost:8080`
   - Clique em **"📚 Sala de Aula"**

3. **Aba 1:** Entre como **"João"**
4. **Aba 2:** Entre como **"Maria"**
5. **Aba 3:** Entre como **"Pedro"**

6. **Envie mensagens de cada aba:**
   - Aba 1 (João): "Oi gente!"
   - Aba 2 (Maria): "Olá João!"
   - Aba 3 (Pedro): "Fala pessoal!"

### Resultado Esperado

✅ **Todas as 3 abas devem mostrar:**
```
Sistema: João entrou no chat
Sistema: Maria entrou no chat
Sistema: Pedro entrou no chat
João: Oi gente!
Maria: Olá João!
Pedro: Fala pessoal!
```

---

## ✅ Teste 3: Trocar de Sala (Isolamento Mantido)

**Objetivo:** Verificar que ao trocar de sala, o histórico é limpo e a nova sala é isolada

### Passo a Passo

1. **Abra 1 aba do navegador**

2. **Entre na Sala de Aula:**
   - Clique em **"📚 Sala de Aula"**
   - Entre como **"João"**
   - Envie mensagens: "Mensagem 1", "Mensagem 2", "Mensagem 3"

3. **Saia da Sala:**
   - Clique em **"Sair da sala"**

4. **Entre na Sala de Trabalho:**
   - Clique em **"💼 Sala de Trabalho"**
   - Entre como **"João"** (mesmo nome)
   - Envie mensagem: "Nova sala!"

### Resultado Esperado

✅ **Após trocar para Sala de Trabalho:**
```
Sistema: João entrou no chat
Você: Nova sala!
```

❌ **NÃO DEVE APARECER:**
- "Mensagem 1"
- "Mensagem 2"
- "Mensagem 3"

**As mensagens antigas ficaram na Sala de Aula.**

---

## ✅ Teste 4: Verificar Exchanges no RabbitMQ

**Objetivo:** Confirmar que os exchanges estão criados e separados

### Passo a Passo

1. **Acesse RabbitMQ Management:**
   ```
   http://localhost:15672
   ```

2. **Faça login** (credenciais do `.env`)

3. **Vá em "Exchanges"**

### Resultado Esperado

✅ **Você deve ver:**
- Exchange: **`sala_aula`** (type: fanout, durable: yes)
- Exchange: **`sala_trabalho`** (type: fanout, durable: yes)

✅ **Cada exchange deve ter:**
- Bindings separados
- Filas exclusivas ligadas

---

## ✅ Teste 5: Logs dos Containers

**Objetivo:** Ver mensagens sendo publicadas nos exchanges corretos

### Passo a Passo

1. **Abra 2 terminais PowerShell**

2. **Terminal 1 - Logs Sala de Aula:**
   ```powershell
   docker-compose logs -f nodewebsocket-sala-aula-container
   ```

3. **Terminal 2 - Logs Sala de Trabalho:**
   ```powershell
   docker-compose logs -f nodewebsocket-sala-trabalho-container
   ```

4. **No navegador:**
   - Aba 1: Entre na **Sala de Aula**, envie mensagem
   - Aba 2: Entre na **Sala de Trabalho**, envie mensagem

### Resultado Esperado

✅ **Terminal 1 (Sala de Aula) deve mostrar:**
```
[sala_aula] Cliente conectado..
[sala_aula] Do client: {"type":"join","name":"João"}
[Rabbit] WebSocket ligado no exchange "sala_aula"
[sala_aula] Do client: {"type":"message","name":"João","text":"Olá!"}
```

✅ **Terminal 2 (Sala de Trabalho) deve mostrar:**
```
[sala_trabalho] Cliente conectado..
[sala_trabalho] Do client: {"type":"join","name":"Maria"}
[Rabbit] WebSocket ligado no exchange "sala_trabalho"
[sala_trabalho] Do client: {"type":"message","name":"Maria","text":"Oi!"}
```

❌ **NÃO DEVE APARECER:**
- Logs de João no Terminal 2
- Logs de Maria no Terminal 1

---

## ✅ Teste 6: Reconexão Automática

**Objetivo:** Verificar que o WebSocket reconecta ao trocar de sala

### Passo a Passo

1. **Abra DevTools do navegador** (F12)
2. **Vá na aba Network → WS (WebSocket)**
3. **Entre na Sala de Aula**
4. **Observe:** Conexão aberta para `ws://localhost:8081`
5. **Saia e entre na Sala de Trabalho**
6. **Observe:** Conexão fechada, nova conexão aberta para `ws://localhost:8082`

### Resultado Esperado

✅ **Network DevTools deve mostrar:**
- Sala de Aula: `ws://localhost:8081` (status: closed)
- Sala de Trabalho: `ws://localhost:8082` (status: open)

---

## ✅ Teste 7: Emojis e Mensagens Especiais

**Objetivo:** Testar envio de emojis rápidos

### Passo a Passo

1. **Entre em qualquer sala**
2. **Clique nos botões de emoji:**
   - 🔥 Fogo
   - 👍 Joinha
   - ❤️ Coração
3. **Verifique que aparecem como mensagens normais**

### Resultado Esperado

✅ **Chat deve mostrar:**
```
Você: 🔥
Você: 👍
Você: ❤️
```

---

## ✅ Teste 8: Múltiplos Usuários, Salas Diferentes

**Objetivo:** Cenário completo com 4 usuários em salas diferentes

### Passo a Passo

1. **Abra 4 abas do navegador:**

   **Aba 1:** João → Sala de Aula  
   **Aba 2:** Maria → Sala de Aula  
   **Aba 3:** Pedro → Sala de Trabalho  
   **Aba 4:** Ana → Sala de Trabalho

2. **Envie mensagens:**
   - João: "Oi Maria!"
   - Maria: "Oi João!"
   - Pedro: "Olá Ana!"
   - Ana: "Oi Pedro!"

### Resultado Esperado

✅ **Aba 1 e 2 (Sala de Aula):**
```
Sistema: João entrou no chat
Sistema: Maria entrou no chat
João: Oi Maria!
Maria: Oi João!
```

✅ **Aba 3 e 4 (Sala de Trabalho):**
```
Sistema: Pedro entrou no chat
Sistema: Ana entrou no chat
Pedro: Olá Ana!
Ana: Oi Pedro!
```

❌ **NÃO DEVE MISTURAR:**
- Mensagens da Sala de Aula na Sala de Trabalho
- Mensagens da Sala de Trabalho na Sala de Aula

---

## ✅ Teste 9: Fechar Aba (Evento Leave)

**Objetivo:** Verificar evento de saída funciona

### Passo a Passo

1. **Abra 2 abas na mesma sala**
2. **Aba 1:** Entre como "João"
3. **Aba 2:** Entre como "Maria"
4. **Feche a Aba 1** (João)
5. **Observe a Aba 2** (Maria)

### Resultado Esperado

✅ **Aba 2 (Maria) deve mostrar:**
```
Sistema: João entrou no chat
Sistema: Maria entrou no chat
Sistema: João saiu do chat  ← Aparece ao fechar aba
```

---

## ✅ Teste 10: Status de Conexão

**Objetivo:** Verificar indicador de status

### Passo a Passo

1. **Pare os containers WebSocket:**
   ```powershell
   docker-compose stop nodewebsocket-sala-aula-container nodewebsocket-sala-trabalho-container
   ```

2. **No navegador:**
   - Tente entrar em qualquer sala
   - **Status deve mostrar:** "Conectando..." ou "Desconectado"

3. **Reinicie os containers:**
   ```powershell
   docker-compose start nodewebsocket-sala-aula-container nodewebsocket-sala-trabalho-container
   ```

4. **Recarregue a página**
   - **Status deve mostrar:** "Conectado"

### Resultado Esperado

✅ **Com containers parados:**
- Status: "Desconectado" ou "Conectando..."
- Botão "Entrar no chat" desabilitado

✅ **Com containers rodando:**
- Status: "Conectado"
- Botão "Entrar no chat" habilitado

---

## 📋 Checklist Final de Testes

Marque cada teste conforme executa:

- [ ] Teste 1: Isolamento Total Entre Salas ✅
- [ ] Teste 2: Broadcast na Mesma Sala ✅
- [ ] Teste 3: Trocar de Sala ✅
- [ ] Teste 4: Verificar Exchanges no RabbitMQ ✅
- [ ] Teste 5: Logs dos Containers ✅
- [ ] Teste 6: Reconexão Automática ✅
- [ ] Teste 7: Emojis e Mensagens Especiais ✅
- [ ] Teste 8: Múltiplos Usuários, Salas Diferentes ✅
- [ ] Teste 9: Fechar Aba (Evento Leave) ✅
- [ ] Teste 10: Status de Conexão ✅

---

## 🐛 Problemas Comuns e Soluções

### Problema: "Status: Desconectado"
**Solução:**
```powershell
docker-compose restart nodewebsocket-sala-aula-container nodewebsocket-sala-trabalho-container
```

### Problema: Mensagens não aparecem
**Solução:**
1. Verifique logs: `docker-compose logs -f nodewebsocket-sala-aula-container`
2. Verifique RabbitMQ: `http://localhost:15672`
3. Recarregue a página

### Problema: Exchanges não aparecem no RabbitMQ
**Solução:**
- Exchanges são criados quando o servidor conecta
- Entre em uma sala para criar o exchange
- Verifique logs: `docker-compose logs rabbitmq-container`

### Problema: Mensagens vazando entre salas
**Solução:**
- **Não deve acontecer!**
- Reconstrua tudo: `docker-compose down -v && docker-compose up -d --build`

---

## 🎓 Avaliação Final

**Se todos os 10 testes passarem:**
✅ Sistema está **100% funcional** e conforme especificado!

**Se algum teste falhar:**
1. Verifique logs dos containers
2. Verifique RabbitMQ Management
3. Consulte `GUIA_COMANDOS.md` para troubleshooting
4. Reconstrua containers se necessário

---

**Bons testes! 🚀**
