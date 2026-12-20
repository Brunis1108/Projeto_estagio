# DecoraCerto

Aplicativo Expo para Android e iOS. Cada empresa começa sem produtos, contatos, vendas ou lançamentos de exemplo.

## Escolha o modo de uso

- **Usar somente neste celular** cria uma empresa local com seu nome e o nome do negócio. Funciona desde a primeira abertura sem servidor e sem cadastro online. Há uma empresa local por instalação, acessível sem senha a quem desbloquear o aparelho. Proteja o celular. Não há cópia remota ou migração automática para uma conta conectada. Limpar os dados, perder o aparelho ou desinstalar o aplicativo pode apagar a única cópia.
- **Criar conta** e **Entrar** usam a API no primeiro acesso. Depois, abra o app sem internet para continuar na última conta. Fechar o app mantém o acesso. Usar **Sair da conta** remove a sessão e exige internet para entrar novamente. Pendências continuam no banco local e voltam ao entrar na mesma conta. Cadastro, alteração do perfil remoto e operações de senha e exclusão de conta remota exigem conexão.

Os dois modos gravam no SQLite do aparelho os produtos, fotos, clientes, fornecedores, matérias-primas, estoque, produção, vendas, recebimentos, lançamentos, tarefas e preferências. Relatórios são calculados no celular. O SecureStore guarda a sessão ativa. O SQLite usa o armazenamento privado do app sem criptografia adicional do banco.

## Desenvolvimento

Para testar apenas a empresa local, use Node 22.18 ou superior em Projeto_estagio e rode `npm ci` e `npm start`. Para teste sem computador, instale um build nativo com o JavaScript e os recursos incorporados. Os módulos nativos novos exigem recompilar builds anteriores. O servidor Metro do desenvolvimento pode exigir conexão para carregar o aplicativo.

Para testar uma conta conectada, siga os passos abaixo.

1. Use Node 22.18 ou superior e MySQL 8. Em gestao-producao/backend, copie .env.example para .env e ajuste o acesso ao banco. Use um banco novo. Execute `npm ci`, `npm run migrate` e `npm start`. O servidor correto é backend/server.js. O esquema antigo em gestao-producao/database usa outros identificadores e não deve ser aplicado.
2. Em Projeto_estagio, copie .env.example para .env. O endereço padrão aponta para o computador anfitrião no emulador Android. No celular use o IP da máquina na rede de desenvolvimento com porta 3333 e sufixo /api. No simulador iOS use localhost. Use HTTP apenas para teste local com dados fictícios.
3. Execute `npm ci` e `npm start`. Reinicie o Expo após mudar a URL. Crie uma conta, cadastre um produto, faça uma venda e confira o estoque depois de sair e entrar.

## Testes

Execute `npm test` para renderização simulada, fluxos comerciais e testes de persistência em SQLite real via Node com adaptadores de sessão e rede. Confira o teste de reconexão com a API e MySQL usando `npm run test:integration`. Com API local e banco de teste isolado, defina EXPO_PUBLIC_API_URL no ambiente do terminal como http://127.0.0.1:3333/api e rode `npm run test:integration`. Os testes criam e excluem as próprias contas. Não aponte para dados reais.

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
