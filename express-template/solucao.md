## Solução — Express + SQLite (template)

Resumo rápidoo
- Projeto: `express-template`
- Banco: SQLite (`dev.sqlite3`) criado automaticamente na primeira execução
- Valores monetários: em centavos (inteiro). Ex.: R$100,00 = `10000`

Como rodar (Windows / PowerShell)
1. Abra um PowerShell.
2. Entre na pasta do template:(exemplo)
```powershell 
cd 'C:\Users\breho\OneDrive\Desktop\summer-tech-challenge-2025\express-template'
```
3. Instale dependências (se ainda não instalou):
```powershell
npm install
```
4. Inicie o servidor (deixa a janela aberta para ver logs):
```powershell
npm start
# saída esperada: "Server listening on port 3000"
```

Rotas disponíveis
- `POST /operations` — cria operação (gera `fee` = 3% e `net_value`).
- `GET /operations/:id` — busca operação por id.
- `POST /operations/:id/confirm` — confirma operação e soma `net_value` ao saldo do recebedor.
- `GET /receivers/:id` — retorna recebedor com `balance` e histórico de operações.

Obs: testado rápido no Windows (pode ter pequenos typos nas mensagens do servidor).

Formato e convenções
- `gross_value`, `fee`, `net_value`, `balance` são inteiros em centavos.
- `status` é `pending` ou `confirmed`.
- Tabelas seguem nomes `receivers` e `operations` (compatível com o enunciado). No código as variáveis e comentários estão em português (ex.: `recebedor`, `operacao`).

Exemplos (PowerShell - Invoke-RestMethod)

- Testar rota raiz:
```powershell
Invoke-RestMethod -Method Get -Uri http://127.0.0.1:3000/
```

- Criar operação (R$100,00 = `10000` centavos):
```powershell
$body = @{ receiver_id = 1; gross_value = 10000 } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri http://127.0.0.1:3000/operations -Body $body -ContentType 'application/json'
```

- Buscar operação:
```powershell
Invoke-RestMethod http://127.0.0.1:3000/operations/1
```

- Confirmar operação:
```powershell
Invoke-RestMethod -Method Post http://127.0.0.1:3000/operations/1/confirm
```

- Buscar recebedor com histórico:
```powershell
Invoke-RestMethod http://127.0.0.1:3000/receivers/1
```

Logs e debug
- Os logs do servidor (morgan + console.log) são exibidos no terminal onde o servidor é iniciado. Verifique essa janela para acompanhar requisições, criação e confirmação de operações.

Banco e seed
- Na primeira execução o arquivo `dev.sqlite3` é criado em `express-template/`.
- O banco é populado automaticamente com dois recebedores de exemplo: `João Silva` e `Maria Souza` (saldo inicial 0).
- Para reiniciar os dados: pare o servidor, apague `dev.sqlite3` e inicie novamente com `npm start`.

Notas:
- Valores são representados em centavos (inteiros) para evitar problemas com ponto flutuante.
- Estrutura e nomes seguem o enunciado: tabelas `receivers` e `operations`.
- Validações básicas estão implementadas em `POST /operations` (verifica que `receiver_id` e `gross_value` são inteiros positivos).
- Concorrência / double-confirm: em confirmações simultâneas, existe risco de creditar o mesmo `net_value` mais de uma vez. Recomenda-se proteger a confirmação com `UPDATE operations SET status = 'confirmed' WHERE id = ? AND status = 'pending'` e verificar `this.changes` antes de atualizar o saldo do recebedor, fazendo `ROLLBACK` em caso de falha.
