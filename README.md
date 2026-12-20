# DecoraCerto

Frontend React Native com Expo SDK 58, em modo retrato para Android e iOS.

## Abrir no celular

Use Node 22.13 ou mais recente da série 22. Após extrair o ZIP, execute `npm ci` uma vez e depois `npm start`. Na pasta original, as dependências já estão instaladas. Na primeira execução após a atualização, use `npm start -- --clear`. Abra o QR pelo Expo Go compatível com SDK 58 na mesma rede. O ZIP contém o código-fonte, sem instalador APK ou IPA.

Toque em **Pular**. Para entrar, use **teste@exemplo.com** e **123456**. A recuperação aceita seis dígitos fictícios. Use apenas dados de exemplo.

- Toque no cabeçalho roxo ou em Mais → Meu perfil para editar o perfil.
- Em Nova venda, escolha um cliente, selecione a bandeja, ajuste a quantidade, avance, escolha Pix e confirme. Toque no total da venda concluída para abrir o comprovante.
- Mais reúne estoque, produção, contatos, financeiro e configurações.

## Estrutura

- App.js contém navegação, estado em memória, contatos, financeiro, relatórios, ajuda e perfil.
- screens.js contém acesso, painel, catálogo, estoque, produção e vendas.
- ui.js reúne os estilos, marca vetorial e componentes.
- telas.txt registra os textos extraídos do PowerPoint. A numeração das rotas segue os slides quando aplicável. Alguns estados são abas, mensagens, modais ou menus nativos. As rotas a partir de 91 complementam a referência visual.

## Limites da demonstração

Sem servidor ou banco. Recarregar o aplicativo restaura os exemplos. Sair da conta volta ao login e mantém as listas na mesma sessão. Autenticação, recuperação, impressão, exportação de arquivos, sincronização, notificações, atendimento e exclusão de conta são simulações. Relatórios usam valores ilustrativos e não conciliam os lançamentos. Compartilhar usa texto e o menu do aparelho. A marca foi redesenhada e itens sem foto receberam ícones.

## Verificação

Execute `node smoke.cjs` para testar as rotas com dependências nativas simuladas e `npx expo export --platform all` para gerar os pacotes JavaScript/Hermes. Os testes não verificam o layout em dispositivos.

