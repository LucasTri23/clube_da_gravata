# Validação da Big Promo Black Friday 2026

## Site

- Campanha de 27/11/2026, das 00h até a virada para 28/11, no horário de Brasília.
- Oito modelos na seção de gravatas, com preço original, preço promocional e percentual. Lisa por R$ 17,90 e Com Lenço por R$ 29,90.
- Desconto de 30% calculado por unidade sobre o preço original. A Tradicional 7,5 cm fica fora do progressivo e participa da oferta do prendedor com duas unidades aos preços normais.
- Ofertas individuais no catálogo vinculadas a 386 IDs de produtos ativos de sete famílias. A rota confere o ID, a categoria e o status ativo do cadastro antes do encaminhamento.
- O relâmpago das 09h anuncia três Lisas por R$ 39,90. Cada relâmpago tem janela própria e o servidor bloqueia novos redirecionamentos fora dela, mesmo com o endereço salvo. Mensagens já abertas no WhatsApp exigem conferência de horário no atendimento.
- As ofertas de quantidade encaminham uma condição por pedido ao WhatsApp. O carrinho regular continua precificado pelo catálogo. Para compras acima de R$ 200,00 pelos preços normais, o carrinho oferece a opção de solicitar o brinde, separadamente das promoções.
- Encomendas indicam consulta de prazo no atendimento. Nenhum prazo foi presumido.

## Conferência do catálogo público

| Modelo | Base do briefing | Valor ativo encontrado |
| --- | ---: | ---: |
| Indiano | R$ 489,90 | R$ 469,90 |
| Microfibra | R$ 500,00 | R$ 500,00 |
| Poliviscose | R$ 590,00 | R$ 589,90; R$ 679,90 na variante com regulagem |
| Heritage Intreccio | R$ 669,90 | R$ 649,99 |

Os valores da campanha seguem o briefing. Nenhum valor permanente foi gravado no banco. Os preços base das sete famílias de gravatas confirmadas coincidiram com o briefing. O kit Com Abotoadura não retornou na consulta pública. Ele permanece na seção de ofertas da campanha com atendimento pelo WhatsApp e imagem do acervo da loja. Não foi atribuído SKU a esse kit.

## Arquivos

- 20 PNGs sRGB, 1080 × 1920, com imagens reais e os retratos selecionados.
- 7 MP4 H.264 de 7 segundos, 1080 × 1920, 30 fps e sem áudio.
- 20 prévias individuais, folha de contato, cronograma, configuração comercial em JSON e fontes editáveis.

## Testes e publicação

- Build de produção, lint dos arquivos alterados e teste existente de retorno do catálogo e checkout.
- Testes das preços dos oito modelos, arredondamento unitário, combinações, exclusão do modelo Tradicional no progressivo, brinde e limites das três janelas.
- Chromium em desktop e celular com relógio simulado, além de pedido individual com SKU real, bloqueio fora da janela pelo servidor e carrinho ao preço normal.
- Conferência da contagem e especificações dos arquivos, margens, acentuação e revisão visual da folha de contato.
- O lint global mantém erros preexistentes no ThemeToggle e CartContext.
- A versão pública da Vercel respondeu HTTP 200 na conferência, porém ainda não exibia a oferta de três Lisas. Esta revisão não foi publicada na Vercel nem no Instagram.

