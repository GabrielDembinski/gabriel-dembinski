# Portfólio de Gabriel Dembinski dos Santos

Currículo digital desenvolvido em HTML5, CSS3 e JavaScript puro. O site é estático e funciona sem instalação, compilação, servidor ou cadastro.

## Abrir no computador

1. Se recebeu o arquivo ZIP, extraia todo o conteúdo para uma pasta.
2. Abra `index.html` no navegador. Mantenha as pastas ao lado dele.
3. Após uma alteração, salve o arquivo e recarregue a página.

O conteúdo, as fontes, os ícones, o retrato e a demonstração escolar funcionam offline. Os botões do WhatsApp abrem uma conversa com o texto pronto para revisão. O envio depende da sua ação no aplicativo. O link de e-mail abre o cliente de correio configurado no dispositivo. Se não houver um, use o botão de copiar.

### Animações

Na abertura, o site respeita a preferência de redução de movimento do dispositivo. Para ver os pontos azuis se deslocando pelas linhas, selecione **Ativar animações** no canto inferior direito da apresentação ou logo abaixo do retrato no celular. Use **Pausar animações** para deixar o desenho estático. A escolha fica salva neste navegador quando o armazenamento local está disponível. A rede também pausa automaticamente quando a apresentação sai da tela.

## Organização

```text
index.html                   Conteúdo, navegação, símbolos SVG e metadados
css/style.css                Temas, tipografia, layout, animações e responsividade
js/script.js                 Menu, tema, orçamento, cópia, filtros e ano do rodapé
assets/images/perfil.jpg     Retrato profissional
assets/favicon.svg           Monograma GD da aba do navegador
assets/icons/                Ícones das tecnologias e do WhatsApp
assets/fonts/                Fontes locais e licenças
README.md                    Instruções de edição e publicação
```

## Personalizar

Use um editor de texto e salve os arquivos em UTF-8. Procure o identificador da seção em `index.html` com **Ctrl + F**. Mantenha cada `id` único para preservar a navegação.

| Conteúdo | Onde editar |
| --- | --- |
| Nome, apresentação e modalidade | `id="inicio"` |
| Perfil e competências pessoais | `id="sobre"` |
| Curso, datas e atividades | `id="formacao"` |
| Tecnologias e habilidades | `id="habilidades"` |
| Atuação prática | `id="experiencias"` |
| Projetos | `id="projetos"` |
| Serviços e pedidos de orçamento | `id="servicos"` |
| Áreas de interesse e disponibilidade | `id="oportunidades"` |
| WhatsApp, e-mail e redes sociais | `id="contato"` |

- **Formação.** Na lista `linha-do-tempo`, atualize a data visível e o atributo `datetime` no formato `AAAA-MM-DD`. Mova `aria-current="step"` para a etapa atual quando ela mudar.
- **Foto.** Substitua `assets/images/perfil.jpg` por outro JPEG quadrado, de preferência com pelo menos 900 px de lado. Se mudar as dimensões ou a descrição, ajuste `width`, `height` e `alt` no elemento `img` da classe `foto`. A moldura circular é aplicada pelo CSS.
- **Cores.** Altere as variáveis do bloco `:root` e da versão `:root[data-theme="dark"]` no início de `css/style.css`. Confira a legibilidade nos dois temas. A chave `gd-tema` do armazenamento local registra a preferência quando o navegador permite.
- **WhatsApp.** Edite o `href` do link `id="whatsapp"` usando o formato `https://wa.me/PAISDDDNUMERO`, só com dígitos depois da barra. O número fica no destino do link e pode ser consultado no código da página pública.
- **Orçamentos.** Para incluir outro serviço, duplique um `li` de `lista-servicos`. Ajuste título, descrição e `data-pedido`. O texto desse atributo completa a frase “gostaria de solicitar um orçamento para...”. A numeração é automática. A frase comum fica em `prepararOrcamentos`, no JavaScript.
- **E-mail.** Altere o endereço no `href="mailto:..."` e no texto de `.endereco`. O botão copia o texto visível. Quando a cópia automática é bloqueada, o site seleciona o endereço para cópia manual.
- **Redes sociais.** Dentro de `<div class="redes"></div>`, adicione um link `a` para cada perfil disponível. Use o endereço completo no `href` e “GitHub” ou “LinkedIn” como texto. A área permanece oculta enquanto estiver vazia.
- **Identidade.** Ao trocar o nome ou a localização, revise também o rodapé, o contato, as mensagens do WhatsApp e os metadados em `head`. O monograma da página fica no símbolo `id="gd"` e o da aba fica em `assets/favicon.svg`.

## Adicionar um projeto

Dentro de `#projetos`, cole um novo artigo após o fechamento `</article>` do projeto anterior. Substitua os valores do exemplo por informações reais. Remova a imagem, tecnologias ou links que ainda não estiverem disponíveis.

```html
<article class="projeto" data-entrada>
  <div class="projeto__texto">
    <p class="categoria">Categoria do projeto</p>
    <h3>Título do projeto</h3>
    <p>Qual problema você resolveu, como contribuiu e o que aprendeu.</p>
    <ul class="tecnologias">
      <li>Tecnologia utilizada</li>
    </ul>
    <div class="projeto__links">
      <a href="URL_DA_DEMONSTRACAO">Ver demonstração</a>
      <a href="URL_DO_REPOSITORIO">Código-fonte</a>
    </div>
  </div>
  <img class="projeto__imagem" src="assets/images/nome-do-arquivo.jpg"
       alt="Descrição da imagem do projeto" loading="lazy">
</article>
```

A demonstração escolar lê as linhas de `.escola__lista` no HTML. A busca por nome ou matrícula e a seleção de turma acontecem no navegador. Preserve o aviso de demonstração e use apenas registros fictícios. Os filtros não enviam dados.

## Publicar no GitHub Pages

1. Entre no GitHub e crie ou escolha um repositório público para usar o plano gratuito.
2. Envie **o conteúdo extraído**. Na raiz devem ficar `index.html`, `README.md` e as pastas `assets`, `css` e `js`. Não envie o ZIP nem coloque o conjunto dentro de uma pasta extra.
3. Confirme o envio na branch principal, normalmente `main`.
4. No repositório, abra **Settings → Pages**. Em **Build and deployment**, escolha **Deploy from a branch**.
5. Selecione a branch que recebeu os arquivos e a pasta **/(root)**. Clique em **Save**.
6. Quando o GitHub indicar que o site foi publicado, use **Visit site**. Confira as imagens, o menu, o tema, os orçamentos e os dados de contato.

Consulte os guias oficiais do GitHub para [criar o site](https://docs.github.com/pt/pages/getting-started-with-github-pages/creating-a-github-pages-site) e [configurar a origem da publicação](https://docs.github.com/pt/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

Os caminhos locais são relativos para o site funcionar também em uma URL de projeto. Mantenha a grafia e as letras maiúsculas e minúsculas dos arquivos. As imagens de compartilhamento em `og:image` e `twitter:image` usam o caminho relativo do retrato. Caso uma plataforma exija uma URL absoluta na prévia, use o endereço público completo do retrato nesses dois metadados depois da publicação.

## Atualizar o site publicado

Edite os arquivos locais, faça uma revisão abrindo `index.html` e envie as alterações para a mesma branch e pasta configuradas no Pages. O GitHub republica o site a partir da nova versão. Verifique a publicação em **Settings → Pages**. Se vir conteúdo antigo, recarregue com **Ctrl + F5**.

## Recursos gráficos

As fontes [Inter](assets/fonts/inter-LICENSE.txt) e [Manrope](assets/fonts/manrope-LICENSE.txt) estão incluídas com suas licenças. Parte dos ícones de marcas vem de [Simple Icons](https://simpleicons.org/), com [licença CC0](assets/icons/LICENSE.md). As marcas pertencem aos respectivos titulares.
