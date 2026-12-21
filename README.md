# DecoraCerto — Frontend em desenvolvimento

Guia para desenvolvimento no **Windows com PowerShell**. Use o aplicativo `Projeto_estagio` com a API `gestao-producao/backend`. O diretório `gestao-producao/mobile` contém outro cliente.

**Para testar só o celular**, pule para [Frontend no terminal 2](#frontend-no-terminal-2) e escolha **Usar somente neste celular**. Para testar login e sincronização, siga todas as etapas na ordem.

## Escolha o modo de uso

- **Usar somente neste celular** cria uma empresa local com seu nome e o nome do negócio. Funciona desde a primeira abertura sem servidor e sem cadastro online. Há uma empresa local por instalação, acessível sem senha a quem desbloquear o aparelho. Proteja o celular. Não há cópia remota ou migração automática para uma conta conectada. Limpar os dados, perder o aparelho ou desinstalar o aplicativo pode apagar a única cópia.
- **Criar conta** e **Entrar** usam a API no primeiro acesso. Depois, abra o app sem internet para continuar na última conta. Fechar o app mantém o acesso. Usar **Sair da conta** remove a sessão e exige internet para entrar novamente. Pendências continuam no banco local e voltam ao entrar na mesma conta. Cadastro, alteração do perfil remoto e operações de senha e exclusão de conta remota exigem conexão.

Os dois modos gravam no SQLite do aparelho os produtos, fotos, clientes, fornecedores, matérias-primas, estoque, produção, vendas, recebimentos, lançamentos, tarefas e preferências. Relatórios são calculados no celular. O SecureStore guarda a sessão ativa. O SQLite usa o armazenamento privado do app sem criptografia adicional do banco.

## Requisitos

- Node.js **22.18.0** e npm **11.13.0** são as versões usadas no desenvolvimento. Os testes locais usam `node:sqlite`. Não é preciso instalar SQLite separadamente.
- MySQL Server **8.0** e MySQL Workbench para o modo conectado. O Workbench é o cliente gráfico. O serviço do MySQL precisa estar rodando mesmo com o Workbench fechado.
- API em Node.js com Express, mysql2 e JWT. Aplicativo com Expo SDK **58**, React Native **0.88.2** e React **19.3.0**.
- Celular com Expo Go compatível com o SDK 58 ou build de desenvolvimento compatível. Para emular Android, use um dispositivo virtual no Android Studio. O simulador de iOS exige macOS.
- Internet para instalar as dependências. Para o teste em celular físico, conecte o aparelho e o computador à mesma rede local. Docker é opcional. Evite dois servidores MySQL na porta 3306.

Os exemplos usam os dois repositórios lado a lado. Ajuste o caminho inicial se os projetos estiverem em outro local.

```text
C:\Users\Marcos\Music\Estágio\
├── gestao-producao\backend\   API, package.json, server.js e .env do servidor
└── Projeto_estagio\           app, package.json, App.js e .env do Expo
```

Confira as ferramentas no PowerShell.

```powershell
node --version
npm.cmd --version
Get-Service -Name MySQL80
```

Se o serviço estiver parado, execute `Start-Service -Name MySQL80` em um PowerShell como administrador. Se o nome for diferente, encontre-o com `Get-Service -Name '*mysql*'`. Se não houver serviço, instale ou configure o MySQL Server antes de continuar.

## MySQL no Workbench

### 1. Criar a conexão

Abra uma nova conexão no Workbench e preencha os campos. Se você já tem uma conexão local funcionando, pode usá-la.

| Campo | Valor para esta instalação |
|---|---|
| Caption / Connection Name | DecoraCerto local |
| Connection Method | mysql ou Standard (TCP/IP), conforme a interface |
| Host Name or IP Address | `127.0.0.1` |
| Port | `3306` |
| User Name | `root` ou um usuário com permissão de criar o banco e as tabelas |
| Default Schema | Deixe vazio até criar o banco |
| Factor 1 | password |
| Factor 2 e Factor 3 | None |

Clique em **Store Password** e informe a senha definida na instalação do MySQL ou digite-a quando solicitada. Selecione **Test Connection → OK** e abra a conexão. Salvar a senha no Workbench não configura o backend.

### 2. Criar o banco de desenvolvimento

Abra uma aba SQL, cole o bloco e execute com o raio ou `Ctrl + Shift + Enter`.

```sql
CREATE DATABASE IF NOT EXISTS decora_certo
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE decora_certo;
SELECT DATABASE() AS banco, VERSION() AS versao, @@port AS porta;
```

O resultado esperado é `decora_certo`, MySQL 8 e porta `3306`. Atualize **Schemas**. O banco pode estar vazio até a migração. O comando de migração também cria o banco se o usuário tiver permissão. Ele precisa executar `CREATE DATABASE IF NOT EXISTS` mesmo quando o banco já existe.

**Use o migrador do backend.** O arquivo `gestao-producao/database/schema.sql` pertence a outra estrutura, com IDs incompatíveis. Se já houver tabelas de outro projeto, escolha um banco novo e ajuste `DB_NAME`. Não apague tabelas para resolver conflitos de esquema.

## Backend no terminal 1

### 1. Instalar e configurar

```powershell
Set-Location 'C:\Users\Marcos\Music\Estágio\gestao-producao\backend'
npm.cmd ci
if (!(Test-Path .env)) { New-Item -ItemType File -Path .env }
node -p "require('node:crypto').randomBytes(48).toString('hex')"
notepad.exe .env
```

O último comando do Node gera um segredo. Copie o resultado para `JWT_SECRET`. Se o arquivo já existir, confira os valores e mantenha suas credenciais. Este é o modelo completo de **gestao-producao/backend/.env**.

```dotenv
NODE_ENV=development
PORT=3333
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD="SUBSTITUA_PELA_SENHA_DO_MYSQL"
DB_NAME=decora_certo
JWT_SECRET=SUBSTITUA_PELO_VALOR_GERADO
JWT_EXPIRES_IN=12h
AUTO_MIGRATE=true
RESET_CODE_DEBUG=false
RESET_WEBHOOK_URL=
RESET_WEBHOOK_TOKEN=
```

- Use o mesmo usuário e senha da conexão no Workbench. As aspas preservam caracteres como `#` na senha. O usuário `root` é um exemplo para desenvolvimento local.
- O arquivo `gestao-producao/.env` da raiz é para o Compose de produção. A API iniciada nesta pasta lê `backend/.env`.
- `AUTO_MIGRATE=true` verifica as tabelas em cada início. A migração explícita abaixo facilita identificar erros na primeira execução.
- O webhook é opcional para cadastro e login. Sem provedor e com debug desativado, a recuperação de senha fica indisponível. Para teste local isolado, `RESET_CODE_DEBUG=true` inclui o código na resposta de `POST /api/auth/forgot`. Não use essa opção em produção.
- Nunca publique os arquivos `.env`. Reinicie o processo após alterar a configuração.

### 2. Migrar e iniciar

```powershell
npm.cmd run migrate
npm.cmd run dev
```

Aguarde **Banco de dados pronto.** e **API rodando na porta 3333**. Mantenha o terminal aberto. O script `dev` executa `node --watch server.js`. Para iniciar sem reinício automático, use `npm.cmd start` no lugar de `npm.cmd run dev`.

### 3. Conferir as tabelas

No Workbench, atualize **Schemas** e execute o SQL abaixo.

```sql
USE decora_certo;
SHOW TABLES;
SHOW COLUMNS FROM users LIKE 'id';
SELECT COUNT(*) AS contas FROM users;
SELECT COUNT(*) AS empresas_com_dados FROM company_state;
```

Confira se existem `users`, `password_resets` e `company_state`. O ID de usuário é `CHAR(36)`. As demais tabelas de sincronização também são criadas. O app atual grava cadastros em `users` e os registros comerciais em `company_state.payload` por empresa, com o controle de versão em `revision`. Uma empresa recém-cadastrada pode ficar sem linha em `company_state` até a primeira gravação sincronizada. Empresas exclusivamente locais não aparecem no MySQL.

## Frontend no terminal 2

### 1. Instalar o aplicativo

Abra **outro terminal** no VS Code.

```powershell
Set-Location 'C:\Users\Marcos\Music\Estágio\Projeto_estagio'
npm.cmd ci
```

Para usar apenas o modo local, vá direto à etapa 3. Para o modo conectado, valide primeiro a API no computador.

```powershell
Invoke-RestMethod 'http://127.0.0.1:3333/api/health'
Invoke-RestMethod 'http://127.0.0.1:3333/api/ready'
ipconfig
```

Ambas as rotas devem retornar `ok = True`. A primeira verifica a API e a segunda consulta a estrutura do MySQL. No resultado de `ipconfig`, localize o **Endereço IPv4** do adaptador conectado à rede do celular.

### 2. Configurar o endereço da API

```powershell
if (!(Test-Path .env)) { New-Item -ItemType File -Path .env }
notepad.exe .env
```

Em **Projeto_estagio/.env**, defina uma única URL com o sufixo `/api`. Exemplo para um celular físico, caso o IPv4 do computador seja `10.20.20.24`.

```dotenv
EXPO_PUBLIC_API_URL=http://10.20.20.24:3333/api
```

| Onde o aplicativo roda | Valor de EXPO_PUBLIC_API_URL |
|---|---|
| Celular Android ou iPhone | `http://IPV4_DO_COMPUTADOR:3333/api` |
| Emulador padrão do Android Studio | `http://10.0.2.2:3333/api` |
| Simulador iOS com API no mesmo Mac | `http://127.0.0.1:3333/api` |

No celular físico, `localhost` aponta para o próprio celular. Antes de abrir o app, visite `http://10.20.20.24:3333/api/ready` no navegador do celular substituindo o IP pelo seu. Espere `{"ok":true}`. O celular acessa a API na porta 3333. A conexão com o MySQL na porta 3306 é exclusiva do backend. Nunca coloque senha do MySQL ou segredo JWT no frontend. Use HTTP apenas em desenvolvimento local com dados de teste.

### 3. Iniciar o Expo

```powershell
npx.cmd expo start --clear
```

Mantenha o terminal aberto. No Android, escaneie o QR Code pelo Expo Go. No iPhone, use a câmera. Com o emulador Android aberto, pressione `a` no terminal do Expo. Aceite permissões de rede local se forem solicitadas. Reinicie com `--clear` após mudar a URL.

O Metro serve o aplicativo durante o desenvolvimento, normalmente na porta 8081. Para abrir o aplicativo com o computador desligado desde a primeira tela, use uma instalação autônoma com os recursos incorporados. Um build antigo precisa ser recompilado para incluir os módulos SQLite, SecureStore e Network.

## Próximas execuções

Com o MySQL ativo e as dependências já instaladas, use dois terminais. Repita `npm.cmd ci` na pasta correspondente quando mudar o arquivo de dependências travadas. Encerre cada processo com `Ctrl + C`.

**Terminal 1**

```powershell
Set-Location 'C:\Users\Marcos\Music\Estágio\gestao-producao\backend'
npm.cmd run dev
```

**Terminal 2**

```powershell
Set-Location 'C:\Users\Marcos\Music\Estágio\Projeto_estagio'
npm.cmd start
```

## Testes e diagnóstico

Para testar a integração manualmente, crie uma conta conectada, cadastre um produto com três unidades e aguarde **Sincronizado**. Desconecte o celular, venda uma unidade e confira o saldo de duas. Reconecte com o app aberto. Em **Mais → Sincronização**, confira o status. No Workbench, consulte as revisões.

```sql
SELECT revision, JSON_LENGTH(payload, '$.items') AS produtos,
       JSON_LENGTH(payload, '$.sales') AS vendas
FROM decora_certo.company_state;
```

Para testes automatizados, execute `npm.cmd test` em `Projeto_estagio`. Os testes de integração criam e excluem contas próprias. Use dois terminais novos e um banco isolado. O exemplo supõe que os dois projetos já têm dependências instaladas e que o usuário do backend pode criar o banco de teste.

**Terminal de teste da API**

```powershell
Set-Location 'C:\Users\Marcos\Music\Estágio\gestao-producao\backend'
$env:DB_NAME = 'decora_certo_test'
$env:PORT = '34193'
npm.cmd run migrate
npm.cmd start
```

**Terminal de teste do aplicativo**

```powershell
Set-Location 'C:\Users\Marcos\Music\Estágio\Projeto_estagio'
$env:EXPO_PUBLIC_API_URL = 'http://127.0.0.1:34193/api'
npm.cmd run test:integration
```

Feche esses terminais ao terminar para descartar as variáveis temporárias. O teste de integração usa o endereço definido no PowerShell, sem depender do carregamento do `.env` pelo Expo.

| Sintoma | Como corrigir |
|---|---|
| `Access denied for user` | Teste usuário e senha no Workbench, confira o arquivo do backend e as permissões sobre o banco. |
| `ECONNREFUSED` na porta 3306 | Confira o serviço MySQL, o host e a porta. Só abrir o Workbench não inicia o servidor. |
| `/health` funciona, mas `/ready` falha | Verifique `DB_NAME`, a tabela `company_state` e o resultado de `npm.cmd run migrate`. |
| `EADDRINUSE` na porta 3333 | Verifique se a API já está rodando. Se mudar `PORT`, atualize a URL do aplicativo e os testes manuais. |
| Funciona no PC e falha no celular | Confira o IPv4 atual, a mesma rede Wi-Fi, o isolamento da rede de convidados e a permissão do Node no Firewall do Windows para rede privada. Não abra a porta do MySQL para o celular. |
| QR Code não carrega | Confira a versão do Expo Go, a rede e a porta exibida pelo Metro. Reinicie o Expo com `--clear`. |
| Empresa não aparece no Workbench | Confira se usou **Criar conta** e se houve sincronização. **Usar somente neste celular** mantém os dados apenas no SQLite. |

## Operação

Em contas conectadas, o indicador abre **Mais → Sincronização**. O app tenta sincronizar após alterações, ao detectar rede, ao voltar ao primeiro plano e periodicamente enquanto aberto. A versão enviada e as alterações posteriores são preservadas até a confirmação do servidor. A expiração do token não bloqueia o trabalho local. Renove o acesso na tela de sincronização usando a mesma conta.

Atualizações remotas sem pendências são aplicadas no início ou manualmente pela tela de sincronização. Em caso de conflito, o app mantém os dados locais e interrompe o envio automático. Confira as duas versões antes de escolher qual manter. A escolha substitui integralmente a outra cópia, sem mesclar operações. Evite trabalhar simultaneamente em dois celulares desconectados na mesma conta.

As vendas à vista entram automaticamente no caixa. Vendas fiadas entram no recebimento. Lucro bruto considera o custo cadastrado na venda. O saldo de caixa inclui os lançamentos manuais.

O aplicativo usa /auth e /company. Uma revisão inclui os registros comerciais e preferências, com limite de 10 MiB por empresa incluindo fotos. O envio é integral por versão sincronizada. O limite é do servidor. Acima dele, os registros continuam no aparelho e o envio fica pendente até reduzir os dados. Planeje armazenamento separado de fotos e persistência por registro antes de ampliar o volume. O cliente antigo gestao-producao/mobile usa /sync e não compartilha esses registros. Não há migração automática de seu histórico.

## Conferência em aparelho físico

1. Instale um build autônomo limpo. Ative o modo avião antes da primeira abertura. Crie uma empresa local, registre foto, produto, cliente, produção e venda. Feche totalmente e reabra ainda offline. Confira o estoque, o caixa e o relatório.
2. Em uma conta de teste conectada, entre online e coloque o telefone em modo avião. Registre uma venda. Feche e reabra sem sair da conta. Confirme que a venda continua visível.
3. Reconecte com o app aberto. Aguarde **Sincronizado** e confira em outro aparelho se a venda chegou uma única vez. Confira também o fluxo de conflito antes da publicação.

## Distribuição

Siga PRODUCAO.md em gestao-producao. Configure EXPO_PUBLIC_API_URL com HTTPS e sufixo /api antes de gerar o aplicativo. Nenhum segredo deve usar o prefixo EXPO_PUBLIC_. Valide com `npx expo export --platform all`. A exportação gera bundles. Para as lojas, configure os identificadores Android e iOS da empresa, credenciais de assinatura e builds nativos no ambiente de distribuição.
